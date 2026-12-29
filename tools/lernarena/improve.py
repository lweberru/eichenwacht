"""One CUDA update from frozen, on-policy game rollouts plus rehearsal."""
import json
import sys
from pathlib import Path

import torch
from torch import nn
from torch.nn import functional as F

root = Path(sys.argv[1])
parts = int(sys.argv[2])
plan = json.loads((root / "plan.json").read_text())
torch.manual_seed(plan["series"])
torch.set_num_threads(2)
device = "cuda"


def matrix(name, width):
    files = [root / f"{name}-{i}" for i in range(parts)]
    rows = torch.cat([torch.from_file(str(f), size=f.stat().st_size // 4).view(-1, width) for f in files])
    if not len(rows) or not torch.isfinite(rows).all():
        raise ValueError(name)
    if not (rows[:, 140] == 1).all() or not (rows[:, 140:184].gather(1, rows[:, 185:186].long()) == 1).all():
        raise ValueError("invalid action")
    return rows.to(device)


steps = matrix("trajectory", 188)
replay = matrix("batch", 186)
parent = torch.tensor(json.loads((root / "parent.json").read_text()))
actor = nn.Sequential(nn.Linear(140, 24), nn.Tanh(), nn.Linear(24, 49))
with torch.no_grad():
    for layer, block in [(actor[0], parent[:3384]), (actor[2], parent[3384:])]:
        rows = block.view(layer.out_features, layer.in_features + 1)
        layer.weight.copy_(rows[:, :-1])
        layer.bias.copy_(rows[:, -1])
actor.to(device)
critic = nn.Sequential(nn.Linear(140, 32), nn.Tanh(), nn.Linear(32, 1)).to(device)
opt = torch.optim.Adam(actor.parameters(), lr=0.00018)
value_opt = torch.optim.Adam(critic.parameters(), lr=0.003)


def logp(data):
    logits = actor(data[:, :140])
    moves = logits[:, :5]
    actions = logits[:, 5:].masked_fill(data[:, 140:184] == 0, -torch.inf)
    return -(F.cross_entropy(moves, data[:, 184].long(), reduction="none")
             + F.cross_entropy(actions, data[:, 185].long(), reduction="none"))


def batches():
    return torch.randperm(len(steps), device=device).split(1024)


# Test JS tensor layout, stochastic policy and masks against the loaded parent.
with torch.no_grad():
    mismatch = (logp(steps) - steps[:, 186]).abs().max().item()
    if not mismatch < 0.001:
        raise ValueError(f"policy mismatch {mismatch}")
for _ in range(5):
    for ids in batches():
        data = steps[ids]
        value_loss = F.mse_loss(critic(data[:, :140]).squeeze(1), data[:, 187])
        value_opt.zero_grad(set_to_none=True)
        value_loss.backward()
        value_opt.step()
with torch.no_grad():
    adv = steps[:, 187] - critic(steps[:, :140]).squeeze(1)
    adv = (adv - adv.mean()) / (adv.std() + 1e-6)

# PPO-Clip with terminal Monte Carlo returns and a separate value baseline.
for epoch in range(4):
    for ids in batches():
        data = steps[ids]
        ratio = (logp(data) - data[:, 186]).exp()
        surrogate = torch.minimum(ratio * adv[ids], ratio.clamp(0.85, 1.15) * adv[ids])
        demo = replay[torch.randint(len(replay), (512,), device=device)]
        loss = -surrogate.mean() - 0.04 * logp(demo).mean()
        opt.zero_grad(set_to_none=True)
        loss.backward()
        nn.utils.clip_grad_norm_(actor.parameters(), 0.5, error_if_nonfinite=True)
        opt.step()
    with torch.no_grad():
        drift = logp(steps) - steps[:, 186]
        kl = (drift.exp() - 1 - drift).mean().item()
        if kl > 0.012:
            break

weights = torch.cat([torch.cat([m.weight, m.bias[:, None]], 1).flatten() for m in (actor[0], actor[2])])
metrics = dict(steps=len(steps), replay=len(replay), epochs=epoch + 1, mismatch=mismatch, kl=kl,
               meanReturn=steps[:, 187].mean().item())
(root / "update.json").write_text(json.dumps(metrics, allow_nan=False))
(root / "weights.json").write_text(json.dumps(weights.tolist(), allow_nan=False))
print(metrics)
