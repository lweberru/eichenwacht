#!/usr/bin/env python3
"""GPU Worker script (synced to gpu:~/studio/run_mv3d.py):
Splits a 3-view orthographic turnaround sheet, removes background, runs Hunyuan3D-2mv shape
generation, decimates to 40k faces via FaceReducer (for fast, crisp xatlas UV unwrapping!),
and paints high-resolution textures via Hunyuan3DPaintPipeline.
"""
import argparse
import os
import time
import torch
from PIL import Image
from hy3dgen.rembg import BackgroundRemover
from hy3dgen.shapegen import Hunyuan3DDiTFlowMatchingPipeline, FaceReducer, FloaterRemover, DegenerateFaceRemover
from hy3dgen.texgen import Hunyuan3DPaintPipeline


def split_three_views(sheet_path, side_key='left'):
    img = Image.open(sheet_path).convert('RGB')
    w, h = img.size
    third = w // 3
    panels = {
        'front': img.crop((0, 0, third, h)),
        side_key: img.crop((third, 0, third * 2, h)),
        'back': img.crop((third * 2, 0, w, h)),
    }
    rembg = BackgroundRemover()
    out = {}
    for k, p in panels.items():
        rgba = rembg(p)
        bbox = rgba.getbbox()
        if bbox:
            cropped = rgba.crop(bbox)
            cw, ch = cropped.size
            side = int(max(cw, ch) * 1.16)
            sq = Image.new('RGBA', (side, side), (0, 0, 0, 0))
            sq.paste(cropped, ((side - cw) // 2, (side - ch) // 2), cropped)
            rgba = sq
        out[k] = rgba
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--sheet', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--mode', choices=['multiview', 'single'], default='multiview')
    ap.add_argument('--side', choices=['left', 'right'], default='left')
    ap.add_argument('--octree', type=int, default=384)
    ap.add_argument('--steps', type=int, default=50)
    ap.add_argument('--faces', type=int, default=40000)
    ap.add_argument('--seed', type=int, default=42)
    args = ap.parse_args()

    work_dir = os.path.dirname(os.path.abspath(args.out))
    os.makedirs(work_dir, exist_ok=True)

    t0 = time.time()
    stem = os.path.splitext(os.path.basename(args.out))[0]
    views = split_three_views(args.sheet, side_key=args.side)
    for k, im in views.items():
        im.save(os.path.join(work_dir, f'{stem}_{k}.png'))
    print(f'Split & rembg done in {time.time() - t0:.1f}s', flush=True)

    t1 = time.time()
    if args.mode == 'multiview':
        pipe_shape = Hunyuan3DDiTFlowMatchingPipeline.from_pretrained(
            'tencent/Hunyuan3D-2mv',
            subfolder='hunyuan3d-dit-v2-mv',
            variant='fp16',
        )
        shape_input = views
    else:
        pipe_shape = Hunyuan3DDiTFlowMatchingPipeline.from_pretrained(
            'tencent/Hunyuan3D-2',
            subfolder='hunyuan3d-dit-v2-0',
            variant='fp16',
        )
        shape_input = views['front']

    mesh = pipe_shape(
        image=shape_input,
        num_inference_steps=args.steps,
        octree_resolution=args.octree,
        num_chunks=20000,
        generator=torch.manual_seed(args.seed),
        output_type='trimesh',
    )[0]
    mesh = FloaterRemover()(mesh)
    mesh = DegenerateFaceRemover()(mesh)
    mesh = FaceReducer()(mesh, max_facenum=args.faces)
    mesh.export(args.out.replace('.glb', '_untextured.glb'))
    print(f'Shape + FaceReducer({args.faces}) done in {time.time() - t1:.1f}s ({len(mesh.faces)} faces)', flush=True)
    del pipe_shape
    torch.cuda.empty_cache()

    t2 = time.time()
    pipe_tex = Hunyuan3DPaintPipeline.from_pretrained('tencent/Hunyuan3D-2')
    mesh_tex = pipe_tex(mesh, image=views['front'])
    mesh_tex.export(args.out)
    print(f'Textured mesh saved to {args.out} in {time.time() - t2:.1f}s ({os.path.getsize(args.out) // 1024} KB)', flush=True)


if __name__ == '__main__':
    main()
