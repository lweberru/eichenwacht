"""H02. Assemble the review reel without changing any source recordings."""
import argparse
import json
import runpy
import tempfile
from pathlib import Path

preview = runpy.run_path(str(Path(__file__).parents[1]/"audio-preview.py"))
ff, measure, report = (preview[k] for k in ("ff", "measure", "report"))
cli = argparse.ArgumentParser()
cli.add_argument("scores",type=Path)
cli.add_argument("cuda",type=Path)
cli.add_argument("external",type=Path)
cli.add_argument("output",type=Path)
args = cli.parse_args()
args.output.mkdir(exist_ok=True, parents=True)
sources = [args.scores/"ref1.wav",args.scores/"eid.studio/master.wav",
           args.scores/"sieg.studio/master.wav",args.cuda,args.external]
logs = []
with tempfile.TemporaryDirectory() as tmp:
    files = []
    for i, src in enumerate(sources):
        path = Path(tmp)/f"{i}.wav"
        length = [20,20,16,2,2][i]
        raw = Path(tmp)/f"in{i}.wav"
        ff("-v","error","-i",src,"-af",f"apad,atrim=end={length},afade=t=out:st={length-.2}:d=0.2",
           "-ar",48000,"-ac",2,raw)
        level, peak = measure(raw)
        delta = (-20 if i<3 else -25)-level
        if peak+delta > -1:
            raise ValueError(f"Übersteuerung bei {src.name}")
        ff("-v","error","-i",raw,"-af",f"volume={delta}dB",path)
        logs.append(dict(source=report(src), excerpt=report(path)))
        files.extend(["-i",path])
    for a,b in [(0,1),(3,4)]:
        if abs(logs[a]["excerpt"]["lufs"]-logs[b]["excerpt"]["lufs"]) > .15:
            raise ValueError("Lautheit prüfen")
    out = args.output/"H02.wav"
    ff("-v","error",*files,"-filter_complex","concat=n=5:v=0:a=1",out)
    preview["encode"](out,out.with_suffix(".mp3"))
    logs.extend([report(out),report(out.with_suffix(".mp3"))])
    (args.output/"H02.json").write_text(json.dumps(logs, indent=2))
