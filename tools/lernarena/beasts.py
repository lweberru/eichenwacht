"""Train only on generated simulation data, keeping the final 10 percent separate."""
import sys
import json
from pathlib import Path
import numpy as np
import torch
from torch import nn

torch.manual_seed(741)
if not torch.cuda.is_available():
    raise SystemExit("CUDA required")
device = "cuda"
data = torch.from_numpy(np.fromfile(sys.argv[1], dtype="<f4").reshape(-1, 42)).to(device)
train, test = data.split([108000, 12000])
if len(sys.argv) > 3:
    extra = torch.from_numpy(np.fromfile(sys.argv[3], dtype="<f4").reshape(-1,42)).to(device)
    train = torch.cat((train, extra))
net = nn.Sequential(nn.Linear(24,32), nn.Tanh(), nn.Linear(32,9)).to(device)
opt = torch.optim.AdamW(net.parameters(), lr=.008, weight_decay=.001)
for epoch in range(50):
    if epoch in (30, 43):
        opt.param_groups[0]['lr'] *= .25
    for b in train[torch.randperm(len(train), device=device)].split(2048):
        x, y, mask = b.split((24,9,9), dim=1)
        loss = ((net(x) - y).square() * (1 + 3*mask)).mean()
        opt.zero_grad(set_to_none=True)
        loss.backward()
        opt.step()
with torch.no_grad():
    x,y,mask = test.split((24,9,9), dim=1)
    choose = lambda v: v.masked_fill(mask==0, -torch.inf).argmax(1)
    ref, pred = choose(y), choose(net(x))
    print(torch.cuda.get_device_name(), len(train), len(test), 'agreement', (ref==pred).float().mean().item())
    print('teacher', torch.bincount(ref,minlength=9).tolist(), 'net', torch.bincount(pred,minlength=9).tolist())
    if not torch.isfinite(net(x)).all() or (ref==pred).float().mean() < .95:
        raise SystemExit('Check action regression')
    Path(sys.argv[2]).write_text(json.dumps([p.tolist() for p in net.parameters()],allow_nan=False))
