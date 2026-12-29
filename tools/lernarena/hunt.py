"""Learn a short lookahead from two past movements. Synthetic trajectories only."""
from pathlib import Path
import sys
import json
import torch
from torch import nn

root = Path(sys.argv[1])
path = root / "paths"
torch.manual_seed(74)
rows = torch.from_file(str(path), size=path.stat().st_size // 4).view(-1, 6).to("cuda")
model = nn.Sequential(nn.Linear(4, 16), nn.Tanh(), nn.Linear(16, 2)).to("cuda")
optimizer = torch.optim.Adam(model.parameters(), lr=0.005)
for _ in range(24):
    for ids in torch.randperm(len(rows), device="cuda").split(512):
        batch = rows[ids]
        loss = nn.functional.smooth_l1_loss(model(batch[:, :4]), batch[:, 4:])
        optimizer.zero_grad(set_to_none=True)
        loss.backward()
        optimizer.step()
weights = [p.detach().cpu().tolist() for p in model.parameters()]
(root / "hunt.json").write_text(json.dumps(weights, allow_nan=False))
print("CUDA", len(rows), "positions, 24 epochs")
