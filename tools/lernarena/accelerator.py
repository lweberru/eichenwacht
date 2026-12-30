"""CUDA training. Optional CPU comparison uses the same synthetic batches."""
import argparse
import os
import json
from pathlib import Path
from time import perf_counter
import torch
from torch import nn
from torch.nn.functional import cross_entropy

cli = argparse.ArgumentParser()
cli.add_argument("folder", type=Path)
cli.add_argument("--parts", type=int, default=4)
cli.add_argument("--epochs", type=int, default=24)
mode = cli.add_mutually_exclusive_group()
mode.add_argument("--cpu-only", action="store_true")
mode.add_argument("--compare-cpu", action="store_true")
args = cli.parse_args()
if args.epochs < 1:
    cli.error("Mindestens eine Epoche erforderlich")
if not args.cpu_only:
    if not torch.cuda.is_available():
        cli.error("CUDA ist nicht verfügbar. GPU-Training abgebrochen.")
    print("GPU", torch.cuda.get_device_name(), "PyTorch", torch.__version__, "CUDA", torch.version.cuda, flush=True)
torch.set_num_threads(4)
inputs, hidden, moves, actions = 132, 24, 5, 43
if os.getenv('BATTLE_PLAN') == 'mana':
    inputs, actions = 134, 44
elif os.getenv('BATTLE_PLAN') == 'field':
    inputs, actions = 140, 44
elif os.getenv('BATTLE_PLAN') == 'mastery':
    inputs, actions, hidden = 177, 52, 48
width = inputs + actions + 2
data = torch.cat([torch.from_file(str(f), size=f.stat().st_size // 4).view(-1, width)
                  for f in (args.folder / f"batch-{i}" for i in range(args.parts))])
if not len(data) or not torch.isfinite(data).all():
    raise ValueError("Invalid batch")
mask = data[:, inputs:-2]
if not (mask[:, 0] == 1).all():
    raise ValueError("Wait must always be possible")
if not torch.equal(mask[:, 1:], data[:, inputs-actions+1:inputs]):
    raise ValueError("Mask mismatch")
if not (mask.gather(1, data[:, -1:].long()) == 1).all():
    raise ValueError("Unavailable action")
rng = torch.Generator().manual_seed(74)
orders = [torch.randperm(len(data), generator=rng) for _ in range(args.epochs)]


def train(device):
    gpu = device == "cuda"
    torch.manual_seed(74)
    model = nn.Sequential(nn.Linear(inputs, hidden), nn.Tanh(), nn.Linear(hidden, moves+actions)).to(device)
    parent = os.getenv("MASTERY_PARENT") if os.getenv("BATTLE_PLAN") == "mastery" else None
    if parent:
        weights = torch.tensor(json.loads(Path(parent).read_text()), device=device)
        expected = sum(layer.weight.numel() + layer.bias.numel() for layer in (model[0], model[2]))
        if weights.shape != (expected,) or not torch.isfinite(weights).all():
            raise ValueError("Invalid mastery parent")
        with torch.no_grad():
            offset = 0
            for layer in (model[0], model[2]):
                size = layer.out_features * (layer.in_features + 1)
                block = weights[offset:offset+size].view(layer.out_features, -1)
                layer.weight.copy_(block[:, :-1])
                layer.bias.copy_(block[:, -1])
                offset += size
    optimizer = torch.optim.Adam(model.parameters(), lr=0.001 if parent else 0.006, foreach=False)
    batch = data.to(device)
    permutations = [order.to(device) for order in orders]
    if gpu:
        torch.cuda.synchronize()
    start = perf_counter()
    for order in permutations:
        for indices in order.split(1024):
            rows = batch.index_select(0, indices)
            logits = model(rows[:, :inputs])
            action = logits[:, moves:].masked_fill(rows[:, inputs:-2] == 0, -torch.inf)
            loss = cross_entropy(logits[:, :moves], rows[:, -2].long()) + cross_entropy(action, rows[:, -1].long())
            optimizer.zero_grad(set_to_none=True)
            loss.backward()
            optimizer.step()
    if gpu:
        torch.cuda.synchronize()
    elapsed = perf_counter() - start
    with torch.no_grad():
        raw = model(batch[:, :inputs])
        pred = raw[:, moves:].masked_fill(batch[:, inputs:-2] == 0, -torch.inf).argmax(1)
        packed = torch.cat([torch.cat([m.weight, m.bias[:, None]], 1).flatten() for m in (model[0],model[2])])
    print(device, "rows", len(batch), "epochs", args.epochs, "seconds", round(elapsed, 3), flush=True)
    return packed.cpu().tolist(), pred.cpu()


if args.cpu_only or args.compare_cpu:
    weights, ref = train("cpu")
if not args.cpu_only:
    weights, pred = train("cuda")
    if args.compare_cpu:
        print("action_agreement", round(float((pred == ref).float().mean()), 5))
(args.folder / "weights.json").write_text(json.dumps(weights, allow_nan=False))
