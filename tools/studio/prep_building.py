"""Normalize, decimate, ground-align (y=0), and WebP-compress a Hunyuan3D-2mv building or streetlamp GLB.

Usage:
  blender --background --python tools/studio/prep_building.py -- <input_raw.glb> <output.glb> <target_height_m> [target_tris] [--mirror-left]
"""
import os
import sys
import bpy

argv = sys.argv[sys.argv.index('--') + 1 :] if '--' in sys.argv else []
if len(argv) < 3:
    raise SystemExit('Usage: prep_building.py -- <input_raw.glb> <output.glb> <target_height_m> [target_tris]')

IN_GLB = os.path.abspath(argv[0])
OUT_GLB = os.path.abspath(argv[1])
TARGET_H = float(argv[2])
TARGET_TRIS = int(argv[3]) if len(argv) > 3 else 18000

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=IN_GLB)
meshes = [o for o in bpy.data.objects if o.type == 'MESH']
if not meshes:
    raise SystemExit(f'No meshes found in {IN_GLB}')

bpy.ops.object.select_all(action='DESELECT')
for m in meshes:
    m.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
if len(meshes) > 1:
    bpy.ops.object.join()
obj = bpy.context.view_layer.objects.active
obj.name = 'Building'
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

for o in list(bpy.data.objects):
    if o != obj:
        bpy.data.objects.remove(o, do_unlink=True)

xs = [v.co.x for v in obj.data.vertices]
ys = [v.co.y for v in obj.data.vertices]
zs = [v.co.z for v in obj.data.vertices]
cur_h = max(0.001, max(zs) - min(zs))
sf = TARGET_H / cur_h
cx = 0.5 * (min(xs) + max(xs))
cy = 0.5 * (min(ys) + max(ys))
z0 = min(zs)

for v in obj.data.vertices:
    v.co.x = (v.co.x - cx) * sf
    v.co.y = (v.co.y - cy) * sf
    v.co.z = (v.co.z - z0) * sf
obj.data.update()

cur_tris = sum(len(p.vertices) - 2 for p in obj.data.polygons)
if cur_tris > int(TARGET_TRIS * 1.25):
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.remove_doubles(threshold=0.001)
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    dec = obj.modifiers.new('Dec', 'DECIMATE')
    dec.ratio = max(0.1, TARGET_TRIS / cur_tris)
    bpy.ops.object.modifier_apply(modifier='Dec')

if '--mirror-left' in argv:
    # The oak bridge's right end has incomplete end posts. Preserve the intact
    # half, including its painted UVs, and weld at the middle of the deck.
    mirror = obj.modifiers.new('RebuildEnd', 'MIRROR')
    mirror.use_bisect_axis[0] = True
    mirror.use_bisect_flip_axis[0] = True
    mirror.merge_threshold = 0.0001
    bpy.ops.object.modifier_apply(modifier='RebuildEnd')

for p in obj.data.polygons:
    p.use_smooth = True

for mat in bpy.data.materials:
    if mat.use_nodes:
        bsdf = mat.node_tree.nodes.get('Principled BSDF')
        if bsdf:
            if not bsdf.inputs['Metallic'].is_linked:
                bsdf.inputs['Metallic'].default_value = 0.04
            if not bsdf.inputs['Roughness'].is_linked:
                bsdf.inputs['Roughness'].default_value = 0.78
        mat.use_backface_culling = False

for img in bpy.data.images:
    if img.size[0] > 1024 or img.size[1] > 1024:
        s = 1024 / max(img.size[0], img.size[1])
        img.scale(max(64, int(img.size[0] * s)), max(64, int(img.size[1] * s)))
        img.pack()

os.makedirs(os.path.dirname(OUT_GLB), exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=OUT_GLB,
    export_format='GLB',
    export_yup=True,
    export_apply=True,
    export_normals=True,
    export_texcoords=True,
    export_materials='EXPORT',
    export_image_format='WEBP',
    export_image_quality=85,
)
final_tris = sum(len(p.vertices) - 2 for p in obj.data.polygons)
print(f'Prepped building {OUT_GLB} ({os.path.getsize(OUT_GLB) // 1024} KB, {final_tris} tris)')
