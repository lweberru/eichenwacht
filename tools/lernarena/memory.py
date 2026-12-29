"""One sequence per synthetic escape. Learn 600 ms lookahead without future inputs."""
import json
import sys
from pathlib import Path
import torch
from torch import nn

root = Path(sys.argv[1])
torch.manual_seed(int(sys.argv[2]))
# The CPU inference check compares float32 outputs, including recurrent state.
torch.backends.cudnn.allow_tf32 = False
torch.backends.cuda.matmul.allow_tf32 = False
seq = torch.from_file(str(root / "paths"), size=1000 * 23 * 6).view(-1, 23, 6).cuda()
gru = nn.GRU(4, 12, batch_first=True).cuda()
head = nn.Linear(12, 2).cuda()
params = [*gru.parameters(), *head.parameters()]
previous = root / "inherited.json"
if previous.exists():
    with torch.no_grad():
        for param, value in zip(params, json.loads(previous.read_text()), strict=True):
            param.copy_(torch.tensor(value, device="cuda"))
motion = root / "opponents"
observations = None
if motion.exists():
    observations = torch.from_file(str(motion), size=motion.stat().st_size // 4).view(-1, 1, 6).cuda()
opt = torch.optim.Adam(params, lr=0.001 if previous.exists() else 0.006)
for _ in range(6 if previous.exists() else 30):
    for ids in torch.randperm(len(seq), device="cuda").split(80):
        batch = seq[ids]
        output, _ = gru(batch[:, :, :4])
        loss = nn.functional.smooth_l1_loss(head(output), batch[:, :, 4:])
        if observations is not None:
            # One-step replay from the last generation. Never join separate opponents.
            example = observations[torch.randint(len(observations), (64,), device="cuda")]
            prior, _ = gru(example[:, :, :4])
            loss = loss + 0.15 * nn.functional.smooth_l1_loss(head(prior), example[:, :, 4:])
        opt.zero_grad(set_to_none=True)
        loss.backward()
        opt.step()
with torch.no_grad():
    check = seq[:1, :, :4]
    expected = head(gru(check)[0])[0, -1]
    packet = dict(inputs=check[0].tolist(), output=expected.tolist())
(root / "check.json").write_text(json.dumps(packet, allow_nan=False))
(root / "memory.json").write_text(json.dumps([p.tolist() for p in params], allow_nan=False))
