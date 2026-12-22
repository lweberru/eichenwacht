"""Normalize, decimate, and center a Hunyuan3D-2mv weapon/prop GLB for bone mounting in Eichenwacht.

Usage:
  blender --background --python tools/studio/prep_weapon.py -- <input_raw.glb> <output_prop.glb> <length_m> [grip_fraction] [target_tris] [--center-grip]

Example:
  Sword (1.12m, grip at 18% from bottom): prep_weapon.py -- raw_sword.glb sword.glb 1.12 0.18 4500
  Bow   (1.28m, grip at 50% center):      prep_weapon.py -- raw_bow.glb   bow.glb   1.28 0.50 4500
"""
import os
import sys
import bpy

argv = sys.argv[sys.argv.index('--') + 1 :] if '--' in sys.argv else []
if len(argv) < 3:
    raise SystemExit('Usage: prep_weapon.py -- <input_raw.glb> <output_prop.glb> <length_m> [grip_fraction] [target_tris]')

IN_GLB = os.path.abspath(argv[0])
OUT_GLB = os.path.abspath(argv[1])
TARGET_LEN = float(argv[2])
GRIP_FRAC = float(argv[3]) if len(argv) > 3 else 0.5
TARGET_TRIS = int(argv[4]) if len(argv) > 4 else 4500
FLIP_Z = '--flip' in argv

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
obj.name = 'Prop'
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

for o in list(bpy.data.objects):
    if o != obj:
        bpy.data.objects.remove(o, do_unlink=True)

if FLIP_Z:
    for v in obj.data.vertices:
        v.co.z = -v.co.z
        v.co.y = -v.co.y
    obj.data.update()

xs = [v.co.x for v in obj.data.vertices]
ys = [v.co.y for v in obj.data.vertices]
zs = [v.co.z for v in obj.data.vertices]
cur_h = max(0.001, max(zs) - min(zs))
sf = TARGET_LEN / cur_h
cx = 0.5 * (min(xs) + max(xs))
cy = 0.5 * (min(ys) + max(ys))
z_grip = min(zs) + cur_h * GRIP_FRAC
if '--center-grip' in argv:
    # A blade, guard or reel can sit far off the axis of the shaft.
    # Intersect the actual triangles so a lightly tessellated grip still works.
    section = []
    for edge in obj.data.edges:
        a, b = (obj.data.vertices[i].co for i in edge.vertices)
        if min(a.z, b.z) <= z_grip < max(a.z, b.z):
            section.append(a.lerp(b, (z_grip - a.z) / (b.z - a.z)))
    if not section:
        raise ValueError('No geometry at the requested grip height')
    cx = (min(p.x for p in section) + max(p.x for p in section)) / 2
    cy = (min(p.y for p in section) + max(p.y for p in section)) / 2

for v in obj.data.vertices:
    v.co.x = (v.co.x - cx) * sf
    v.co.y = (v.co.y - cy) * sf
    v.co.z = (v.co.z - z_grip) * sf
obj.data.update()

cur_tris = sum(len(p.vertices) - 2 for p in obj.data.polygons)
if cur_tris > TARGET_TRIS:
    dec = obj.modifiers.new('Dec', 'DECIMATE')
    dec.ratio = max(0.05, TARGET_TRIS / cur_tris)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier='Dec')

for p in obj.data.polygons:
    p.use_smooth = True

for mat in bpy.data.materials:
    if mat.use_nodes:
        bsdf = mat.node_tree.nodes.get('Principled BSDF')
        if bsdf:
            if not bsdf.inputs['Metallic'].is_linked:
                bsdf.inputs['Metallic'].default_value = 0.25
            if not bsdf.inputs['Roughness'].is_linked:
                bsdf.inputs['Roughness'].default_value = 0.55
        mat.use_backface_culling = False

for img in bpy.data.images:
    if img.size[0] > 512 or img.size[1] > 512:
        s = 512 / max(img.size[0], img.size[1])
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
print(f'Prepped {OUT_GLB} ({os.path.getsize(OUT_GLB) // 1024} KB, {final_tris} tris)')
