#!/usr/bin/env python3
"""High-throughput VRAM-resident GPU batch runner for NVIDIA L40S (48 GB).
Loads rembg + Hunyuan3D-2mv (multiview) + Hunyuan3D-2 (single) + Hunyuan3DPaint ONCE,
and processes an entire JSON manifest of characters, weapons, and buildings back-to-back
with zero model-reload overhead!

Usage:
  python3 ~/studio/batch_gpu.py /path/to/manifest.json
"""
import json
import os
import sys
import time
import torch
from PIL import Image
from hy3dgen.rembg import BackgroundRemover
from hy3dgen.shapegen import Hunyuan3DDiTFlowMatchingPipeline, FaceReducer, FloaterRemover, DegenerateFaceRemover
from hy3dgen.texgen import Hunyuan3DPaintPipeline


def split_three_views(rembg, sheet_path, side_key='left', cuts=(1 / 3, 2 / 3)):
    img = Image.open(sheet_path).convert('RGB')
    w, h = img.size
    # Four-legged animals need more width in profile than in the other views.
    a, b = [int(x * w) for x in cuts]
    if not 0 < a < b < w:
        raise ValueError(f'Invalid panel boundaries for {sheet_path}')
    panels = {
        'front': img.crop((0, 0, a, h)),
        side_key: img.crop((a, 0, b, h)),
        'back': img.crop((b, 0, w, h)),
    }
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
    if len(sys.argv) < 2:
        raise SystemExit('Usage: batch_gpu.py <manifest.json>')
    jobs = json.load(open(sys.argv[1], 'r', encoding='utf-8'))
    rembg = None
    floater = FloaterRemover()
    degen = DegenerateFaceRemover()
    reducer = FaceReducer()

    # Step 1: Split & rembg all jobs first
    prepared = []
    for job in jobs:
        out_path = os.path.expanduser(job['out'])
        if os.path.exists(out_path) and not job.get('force'):
            print(f'[SKIP] Already exists: {out_path}', flush=True)
            continue
        os.makedirs(os.path.dirname(out_path), exist_ok=True)
        stem = os.path.splitext(os.path.basename(out_path))[0]
        t0 = time.time()
        side = job.get('side', 'left')
        cached = {k: os.path.join(os.path.dirname(out_path), f'{stem}_{k}.png') for k in ('front', side, 'back')}
        if job.get('resume') and all(os.path.isfile(path) for path in cached.values()):
            views = {k: Image.open(path).convert('RGBA') for k, path in cached.items()}
        else:
            if rembg is None:
                rembg = BackgroundRemover()
            views = split_three_views(rembg, os.path.expanduser(job['sheet']), side_key=side,
                                      cuts=job.get('cuts', (1 / 3, 2 / 3)))
            for k, im in views.items():
                im.save(cached[k])
        print(f'[REMBG] {stem} done in {time.time() - t0:.1f}s', flush=True)
        prepared.append((job, out_path, stem, views))

    if not prepared:
        return
    del rembg

    # Step 2: Run all multiview shapes with Hunyuan3D-2mv resident in VRAM
    mv_jobs = [p for p in prepared if p[0].get('mode', 'multiview') == 'multiview']
    meshes = {}
    for job, out_path, stem, views in prepared:
        if job.get('resume') and os.path.isfile(out_path + '.ply'):
            import trimesh
            meshes[out_path] = trimesh.load(out_path + '.ply', process=False)
    if any(p[1] not in meshes for p in mv_jobs):
        pipe_mv = Hunyuan3DDiTFlowMatchingPipeline.from_pretrained(
            'tencent/Hunyuan3D-2mv',
            subfolder='hunyuan3d-dit-v2-mv',
            variant='fp16',
        )
        for job, out_path, stem, views in mv_jobs:
            if out_path in meshes:
                continue
            t1 = time.time()
            m = pipe_mv(
                image=views,
                num_inference_steps=job.get('steps', 50),
                octree_resolution=job.get('octree', 384),
                num_chunks=20000,
                generator=torch.manual_seed(job.get('seed', 42)),
                output_type='trimesh',
            )[0]
            m = floater(m)
            m = degen(m)
            m = reducer(m, max_facenum=job.get('faces', 28000))
            meshes[out_path] = m
            if job.get('resume'):
                m.export(out_path + '.partial.ply')
                os.replace(out_path + '.partial.ply', out_path + '.ply')
            print(f'[SHAPE-MV] {stem} ({len(m.faces)} faces) in {time.time() - t1:.1f}s', flush=True)
        del pipe_mv
        torch.cuda.empty_cache()

    # Step 3: Run all single-view shapes (weapons/thin props) with Hunyuan3D-2 resident in VRAM
    sv_jobs = [p for p in prepared if p[0].get('mode', 'multiview') == 'single']
    if any(p[1] not in meshes for p in sv_jobs):
        pipe_sv = Hunyuan3DDiTFlowMatchingPipeline.from_pretrained(
            'tencent/Hunyuan3D-2',
            subfolder='hunyuan3d-dit-v2-0',
            variant='fp16',
        )
        for job, out_path, stem, views in sv_jobs:
            if out_path in meshes:
                continue
            t1 = time.time()
            m = pipe_sv(
                image=views['front'],
                num_inference_steps=job.get('steps', 40),
                octree_resolution=job.get('octree', 320),
                num_chunks=20000,
                generator=torch.manual_seed(job.get('seed', 42)),
                output_type='trimesh',
            )[0]
            m = floater(m)
            m = degen(m)
            m = reducer(m, max_facenum=job.get('faces', 16000))
            meshes[out_path] = m
            if job.get('resume'):
                m.export(out_path + '.partial.ply')
                os.replace(out_path + '.partial.ply', out_path + '.ply')
            print(f'[SHAPE-SV] {stem} ({len(m.faces)} faces) in {time.time() - t1:.1f}s', flush=True)
        del pipe_sv
        torch.cuda.empty_cache()

    # Step 4: Paint ALL meshes back-to-back with Hunyuan3DPaintPipeline resident in VRAM!
    pipe_tex = Hunyuan3DPaintPipeline.from_pretrained('tencent/Hunyuan3D-2')
    for job, out_path, stem, views in prepared:
        t2 = time.time()
        m_tex = pipe_tex(meshes[out_path], image=views[job.get('paint', 'front')])
        m_tex.export(out_path + '.partial.glb')
        os.replace(out_path + '.partial.glb', out_path)
        print(f'[PAINT] {stem} -> {out_path} ({os.path.getsize(out_path) // 1024} KB) in {time.time() - t2:.1f}s', flush=True)


if __name__ == '__main__':
    main()
