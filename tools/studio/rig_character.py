"""Auto-rig a Hunyuan3D-2mv textured A-Pose character GLB onto Eichenwacht's shared 53-bone `game_engine` skeleton.

Usage:
  blender --background --python tools/studio/rig_character.py -- <input_raw.glb> <output_rigged.glb> [female|male] [target_tris]
"""
import math
import os
import sys
import bpy
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1 :] if '--' in sys.argv else []
if len(argv) < 2:
    raise SystemExit('Usage: rig_character.py -- <input_raw.glb> <output_rigged.glb> [female|male] [target_tris]')

IN_GLB = os.path.abspath(argv[0])
OUT_GLB = os.path.abspath(argv[1])
KIND = argv[2] if len(argv) > 2 else 'male'
TARGET_TRIS = int(argv[3]) if len(argv) > 3 else 24000
FEMALE = KIND == 'female'

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.preferences.addon_enable(module='bl_ext.blender_org.mpfb')
from bl_ext.blender_org.mpfb.services.humanservice import HumanService
from bl_ext.blender_org.mpfb.services.targetservice import TargetService

# 1. Create matching MPFB2 donor human + 53-bone game_engine skeleton in exact A-Pose!
macro = TargetService.get_default_macro_info_dict()
macro['gender'] = 0.0 if FEMALE else 1.0
macro['age'] = 0.42 if FEMALE else 0.50
macro['muscle'] = 0.30 if FEMALE else 0.65
macro['weight'] = 0.38 if FEMALE else 0.48
macro['height'] = 0.50 if FEMALE else 0.56

donor = HumanService.create_human(macro_detail_dict=macro)
donor.name = 'DonorBody'
rig = HumanService.add_builtin_rig(donor, 'game_engine', import_weights=True)
rig.name = 'HeroRig'

# Strip MPFB2 helper geometry from donor so weight transfer only samples true body surfaces
for mod in list(donor.modifiers):
    if mod.type == 'MASK':
        donor.modifiers.remove(mod)
if donor.data.shape_keys:
    bpy.context.view_layer.objects.active = donor
    bpy.ops.object.shape_key_remove(all=True, apply_mix=True)

bpy.context.view_layer.update()
donor_zs = [(donor.matrix_world @ v.co).z for v in donor.data.vertices]
donor_xs = [(donor.matrix_world @ v.co).x for v in donor.data.vertices]
donor_h = max(donor_zs) - min(donor_zs)
donor_z_min = min(donor_zs)

# 2. Import raw Hunyuan3D textured GLB & join all imported mesh parts into one clean Character mesh
before = set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=IN_GLB)
imported = [o for o in bpy.data.objects if o not in before]
meshes = [o for o in imported if o.type == 'MESH']
if not meshes:
    raise SystemExit(f'No meshes found in {IN_GLB}')

bpy.ops.object.select_all(action='DESELECT')
for m in meshes:
    m.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
if len(meshes) > 1:
    bpy.ops.object.join()
char_obj = bpy.context.view_layer.objects.active
char_obj.name = 'Character'
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

# Delete any empty parent nodes left over from glTF import
for o in imported:
    if o != char_obj and o.name in bpy.data.objects:
        bpy.data.objects.remove(o, do_unlink=True)

# 3. Align Hunyuan3D mesh cleanly to donor A-Pose space:
#    MPFB2 faces -Y in Blender (which glTF export_yup=True maps to +Z in Three.js!).
#    Hunyuan3D exports facing +Z (Three.js) -> in Blender import that maps to -Y automatically!
#    Center X/Y, place soles at donor_z_min, and match exact height to donor_h!
verts_w = [char_obj.matrix_world @ v.co for v in char_obj.data.vertices]
min_z = min(v.z for v in verts_w)
max_z = max(v.z for v in verts_w)
min_x = min(v.x for v in verts_w)
max_x = max(v.x for v in verts_w)
min_y = min(v.y for v in verts_w)
max_y = max(v.y for v in verts_w)
raw_h = max(0.001, max_z - min_z)
scale_to_donor = donor_h / raw_h

cx = 0.5 * (min_x + max_x)
cy = 0.5 * (min_y + max_y)
for v in char_obj.data.vertices:
    v.co.x = (v.co.x - cx) * scale_to_donor
    v.co.y = (v.co.y - cy) * scale_to_donor
    v.co.z = (v.co.z - min_z) * scale_to_donor + donor_z_min
char_obj.data.update()

# 4. Decimate cleanly to target web/iPad triangle budget while preserving UV & material seams
cur_tris = sum(len(p.vertices) - 2 for p in char_obj.data.polygons)
if cur_tris > TARGET_TRIS:
    ratio = max(0.05, TARGET_TRIS / cur_tris)
    dec = char_obj.modifiers.new('Dec', 'DECIMATE')
    dec.ratio = ratio
    bpy.context.view_layer.objects.active = char_obj
    bpy.ops.object.modifier_apply(modifier='Dec')

for p in char_obj.data.polygons:
    p.use_smooth = True

# 5. Transfer all 53 bone vertex groups cleanly from MPFB2 donor -> Character mesh!
char_obj.vertex_groups.clear()
dt = char_obj.modifiers.new('TransferWeights', 'DATA_TRANSFER')
dt.object = donor
dt.use_vert_data = True
dt.data_types_verts = {'VGROUP_WEIGHTS'}
dt.vert_mapping = 'POLYINTERP_NEAREST'
bpy.context.view_layer.objects.active = char_obj
bpy.ops.object.datalayout_transfer(modifier='TransferWeights')
bpy.ops.object.modifier_apply(modifier='TransferWeights')

# Smooth & normalize weights so joints bend organically with zero sharp pinching
bpy.ops.object.mode_set(mode='WEIGHT_PAINT')
bpy.ops.object.vertex_group_smooth(group_select_mode='ALL', factor=0.5, repeat=3)
bpy.ops.object.vertex_group_limit_total(group_select_mode='ALL', limit=4)
bpy.ops.object.vertex_group_normalize_all(group_select_mode='ALL', lock_active=False)
bpy.ops.object.mode_set(mode='OBJECT')

# Parent Character to HeroRig and attach Armature modifier
char_obj.parent = rig
arm = char_obj.modifiers.new('Armature', 'ARMATURE')
arm.object = rig

# Remove donor & stray widget objects
for o in list(bpy.data.objects):
    if o not in (rig, char_obj):
        bpy.data.objects.remove(o, do_unlink=True)

# 6. Scale cleanly to Eichenwacht world height (~2.30 m female, ~2.40 m male), soles at z=0
zs_final = [v.co.z for v in char_obj.data.vertices]
z0, z1 = min(zs_final), max(zs_final)
target_h = 2.30 if FEMALE else 2.40
sf = target_h / max(0.5, z1 - z0)
rig.scale = (sf, sf, sf)
rig.location = (0.0, 0.0, -z0 * sf)
rig.rotation_euler = (0.0, 0.0, 0.0)
bpy.context.view_layer.update()

# Downscale packed textures cleanly to max 1024px so web/iPad GLBs stay fast (< 2.5 MB)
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
    export_apply=False,
    export_skins=True,
    export_all_influences=False,
    export_normals=True,
    export_texcoords=True,
    export_materials='EXPORT',
    export_image_format='WEBP',
    export_image_quality=85,
)
final_tris = sum(len(p.vertices) - 2 for p in char_obj.data.polygons)
print(f'Rigged {OUT_GLB} ({os.path.getsize(OUT_GLB) // 1024} KB, {final_tris} tris, {len(rig.data.bones)} bones)')
