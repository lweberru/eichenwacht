"""Auto-rig a Hunyuan3D-2mv textured A-Pose character GLB onto Eichenwacht's shared 53-bone `game_engine` skeleton.

Usage:
  blender --background --python tools/studio/rig_character.py -- <input_raw.glb> <output_rigged.glb> [female|male] [target_tris]
"""
import math
import os
import sys
import bpy
import bmesh
from mathutils import Vector, Euler

argv = sys.argv[sys.argv.index('--') + 1 :] if '--' in sys.argv else []
if len(argv) < 2:
    raise SystemExit('Usage: rig_character.py -- <input_raw.glb> <output_rigged.glb> [female|male] [target_tris]')

IN_GLB = os.path.abspath(argv[0])
OUT_GLB = os.path.abspath(argv[1])
KIND = argv[2] if len(argv) > 2 else 'male'
TARGET_TRIS = int(argv[3]) if len(argv) > 3 else 32000
FRONT_IMG = os.path.abspath(argv[4]) if len(argv) > 4 else None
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

# Keep ONLY body vertices on donor (strip internal eyes/tongue/helper cages)
vg_body = donor.vertex_groups.get('body')
if vg_body is not None:
    idx = vg_body.index
    keep = {v.index for v in donor.data.vertices if any(g.group == idx and g.weight > 0.5 for g in v.groups)}
    bm_d = bmesh.new()
    bm_d.from_mesh(donor.data)
    bm_d.verts.ensure_lookup_table()
    bmesh.ops.delete(bm_d, geom=[v for v in bm_d.verts if v.index not in keep], context='VERTS')
    bm_d.to_mesh(donor.data)
    bm_d.free()

# Align donor arms cleanly to our 35-deg straight A-Pose turnaround (straight elbows, hands inside actual palms!)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='POSE')
for side, sign in [('l', -1.0), ('r', 1.0)]:
    pb_u = rig.pose.bones.get('upperarm_' + side)
    if pb_u:
        pb_u.rotation_mode = 'XYZ'
        pb_u.rotation_euler = Euler((0.0, 0.0, sign * 0.42), 'XYZ')
    pb_l = rig.pose.bones.get('lowerarm_' + side)
    if pb_l:
        pb_l.rotation_mode = 'XYZ'
        pb_l.rotation_euler = Euler((-0.65, 0.0, sign * -0.10), 'XYZ')
bpy.context.view_layer.update()
bpy.ops.object.mode_set(mode='OBJECT')

# Bake the slightly lowered A-Pose into the donor mesh & rig rest pose so Data Transfer aligns arm-to-arm!
bpy.context.view_layer.objects.active = donor
for m in list(donor.modifiers):
    if m.type == 'ARMATURE':
        bpy.ops.object.modifier_apply(modifier=m.name)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='POSE')
bpy.ops.pose.armature_apply(selected=False)
bpy.ops.object.mode_set(mode='OBJECT')

bpy.context.view_layer.update()
donor_zs = [(donor.matrix_world @ v.co).z for v in donor.data.vertices]
donor_h = max(donor_zs) - min(donor_zs)
donor_z_min = min(donor_zs)

# 2. Import raw Hunyuan3D textured GLB & join all mesh parts cleanly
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

for o in imported:
    if o != char_obj and o.name in bpy.data.objects:
        bpy.data.objects.remove(o, do_unlink=True)

# 3. Align Hunyuan3D mesh cleanly to donor A-Pose space (feet at donor_z_min, centered X/Y, exact height!)
verts_w = [char_obj.matrix_world @ v.co for v in char_obj.data.vertices]
min_z, max_z = min(v.z for v in verts_w), max(v.z for v in verts_w)
min_x, max_x = min(v.x for v in verts_w), max(v.x for v in verts_w)
min_y, max_y = min(v.y for v in verts_w), max(v.y for v in verts_w)
scale_to_donor = donor_h / max(0.001, max_z - min_z)
cx = 0.5 * (min_x + max_x)
cy = 0.5 * (min_y + max_y)
for v in char_obj.data.vertices:
    v.co.x = (v.co.x - cx) * scale_to_donor
    v.co.y = (v.co.y - cy) * scale_to_donor
    v.co.z = (v.co.z - min_z) * scale_to_donor + donor_z_min
char_obj.data.update()

# Weld seam-duplicate vertices ONLY if decimating; for pre-reduced meshes (< TARGET_TRIS * 1.3),
# skip decimation completely so UV islands & manifold triangles remain 100% intact with ZERO holes!
cur_tris = sum(len(p.vertices) - 2 for p in char_obj.data.polygons)
if cur_tris > int(TARGET_TRIS * 1.3):
    # Weld by distance while preserving UV loops via clean decimate
    bpy.context.view_layer.objects.active = char_obj
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.remove_doubles(threshold=0.0002)
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    ratio = max(0.08, TARGET_TRIS / cur_tris)
    dec = char_obj.modifiers.new('Dec', 'DECIMATE')
    dec.ratio = ratio
    bpy.ops.object.modifier_apply(modifier='Dec')
else:
    # Ensure consistent outward normals without breaking UV islands
    bpy.context.view_layer.objects.active = char_obj
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')

for p in char_obj.data.polygons:
    p.use_smooth = True

# 4. Transfer all 53 bone vertex groups cleanly from MPFB2 donor -> Character mesh!
char_obj.vertex_groups.clear()
dt = char_obj.modifiers.new('TransferWeights', 'DATA_TRANSFER')
dt.object = donor
dt.use_vert_data = True
dt.data_types_verts = {'VGROUP_WEIGHTS'}
dt.vert_mapping = 'NEAREST'
bpy.context.view_layer.objects.active = char_obj
bpy.ops.object.datalayout_transfer(modifier='TransferWeights')
bpy.ops.object.modifier_apply(modifier='TransferWeights')

# Guardrail: strictly separate hip/belt pouches from arms/hands so running arm swings NEVER stretch a pouch vertex!
pelvis_z = rig.data.bones['pelvis'].head_local.z
clav_z = rig.data.bones['clavicle_l'].head_local.z
el_x = abs(rig.data.bones['lowerarm_l'].head_local.x)
wr_x = abs(rig.data.bones['hand_l'].head_local.x)
arm_bone_names = {
    b.name for b in rig.data.bones
    if any(k in b.name for k in ['upperarm', 'lowerarm', 'hand', 'thumb', 'index', 'middle', 'ring', 'pinky'])
}
torso_leg_bones = {'pelvis', 'thigh_l', 'thigh_r', 'calf_l', 'calf_r', 'spine_01', 'spine_02', 'spine_03'}
vg_map = {vg.index: vg.name for vg in char_obj.vertex_groups}
pelvis_vg = char_obj.vertex_groups.get('pelvis')
spine1_vg = char_obj.vertex_groups.get('spine_01')
for v in char_obj.data.vertices:
    ax = abs(v.co.x)
    # 1. Hip/waist pouch zone: NEVER allow arm/hand weights!
    if ax < 0.275 and v.co.z < pelvis_z + 0.16:
        if any(vg_map.get(g.group) in arm_bone_names and g.weight > 0.005 for g in v.groups):
            for g in list(v.groups):
                if vg_map.get(g.group) in arm_bone_names:
                    char_obj.vertex_groups[g.group].remove([v.index])
            if not any(vg_map.get(g.group) in torso_leg_bones and g.weight > 0.1 for g in v.groups):
                (spine1_vg or pelvis_vg).add([v.index], 1.0, 'REPLACE')
    # 2. Outer arm/forearm/hand zone: NEVER allow pelvis/spine/thigh weights!
    elif ax >= 0.275 and pelvis_z - 0.30 < v.co.z < clav_z + 0.08:
        if any(vg_map.get(g.group) in torso_leg_bones and g.weight > 0.005 for g in v.groups):
            for g in list(v.groups):
                if vg_map.get(g.group) in torso_leg_bones:
                    char_obj.vertex_groups[g.group].remove([v.index])
            side = 'l' if v.co.x > 0 else 'r'
            bname = 'hand_' + side if ax >= wr_x - 0.025 else ('lowerarm_' + side if ax >= el_x - 0.03 else 'upperarm_' + side)
            vg = char_obj.vertex_groups.get(bname)
            if vg:
                vg.add([v.index], 1.0, 'REPLACE')

# Optional ultra-sharp front-face detail projection from Nano Banana 3's 2K orthographic front view!
if FRONT_IMG and os.path.exists(FRONT_IMG) and char_obj.data.uv_layers:
    import numpy as np
    src_img = bpy.data.images.load(FRONT_IMG, check_existing=False)
    sw, sh = src_img.size
    src_arr = np.array(src_img.pixels[:], dtype=np.float32).reshape(sh, sw, 4)
    # Find tight alpha bounding box of the character inside the square front RGBA image
    alpha_mask = src_arr[:, :, 3] > 0.5
    ys_a, xs_a = np.where(alpha_mask)
    if len(xs_a) > 100:
        x0_i, x1_i = int(xs_a.min()), int(xs_a.max())
        y0_i, y1_i = int(ys_a.min()), int(ys_a.max())
        # Mesh bounds in donor space (aligned to front view!)
        m_xs = [v.co.x for v in char_obj.data.vertices]
        m_zs = [v.co.z for v in char_obj.data.vertices]
        mx0, mx1 = min(m_xs), max(m_xs)
        mz0, mz1 = min(m_zs), max(m_zs)
        neck_z = rig.data.bones['neck_01'].head_local.z
        # Locate baseColor image on character material
        tex_img = None
        for mat in char_obj.data.materials:
            if mat and mat.use_nodes:
                for n in mat.node_tree.nodes:
                    if n.type == 'TEX_IMAGE' and n.image:
                        tex_img = n.image
                        break
        if tex_img is not None:
            tw, th = tex_img.size
            if tw < 2048 or th < 2048:
                tex_img.scale(2048, 2048)
                tw, th = 2048, 2048
            dst_arr = np.array(tex_img.pixels[:], dtype=np.float32).reshape(th, tw, 4)
            uv_layer = char_obj.data.uv_layers.active.data
            # Project razor-sharp 2K front image onto front-facing head/face triangles (z >= neck_z - 0.02)!
            for poly in char_obj.data.polygons:
                if poly.normal.y > -0.45:
                    continue
                v_ids = list(poly.vertices)
                if len(v_ids) < 3:
                    continue
                cos = [char_obj.data.vertices[vi].co for vi in v_ids[:3]]
                if max(c.z for c in cos) < neck_z - 0.02:
                    continue
                uvs = [uv_layer[li].uv for li in list(poly.loop_indices)[:3]]
                pu = [u.x * (tw - 1) for u in uvs]
                pv = [u.y * (th - 1) for u in uvs]
                u_min = max(0, int(math.floor(min(pu))))
                u_max = min(tw - 1, int(math.ceil(max(pu))))
                v_min = max(0, int(math.floor(min(pv))))
                v_max = min(th - 1, int(math.ceil(max(pv))))
                denom = (pv[1] - pv[2]) * (pu[0] - pu[2]) + (pu[2] - pu[1]) * (pv[0] - pv[2])
                if abs(denom) < 1e-6:
                    continue
                blend = min(1.0, max(0.0, (-poly.normal.y - 0.45) / 0.35))
                for py in range(v_min, v_max + 1):
                    for px in range(u_min, u_max + 1):
                        w0 = ((pv[1] - pv[2]) * (px - pu[2]) + (pu[2] - pu[1]) * (py - pv[2])) / denom
                        w1 = ((pv[2] - pv[0]) * (px - pu[2]) + (pu[0] - pu[2]) * (py - pv[2])) / denom
                        w2 = 1.0 - w0 - w1
                        if w0 >= -0.05 and w1 >= -0.05 and w2 >= -0.05:
                            wx = w0 * cos[0].x + w1 * cos[1].x + w2 * cos[2].x
                            wz = w0 * cos[0].z + w1 * cos[1].z + w2 * cos[2].z
                            # In Blender front view (-Y facing camera), +X is viewer's LEFT -> sx = x1 - frac*(x1-x0)
                            fx = (wx - mx0) / max(1e-4, mx1 - mx0)
                            fz = (wz - mz0) / max(1e-4, mz1 - mz0)
                            sx = int(np.clip(x1_i - fx * (x1_i - x0_i), 0, sw - 1))
                            sy = int(np.clip(y0_i + fz * (y1_i - y0_i), 0, sh - 1))
                            if src_arr[sy, sx, 3] > 0.7:
                                dst_arr[py, px, :3] = dst_arr[py, px, :3] * (1.0 - blend) + src_arr[sy, sx, :3] * blend
            tex_img.pixels[:] = dst_arr.ravel()
            tex_img.pack()
            print('Projected crisp 2K front face detail onto UV texture!', flush=True)
    bpy.data.images.remove(src_img)

# Smooth & normalize weights so joints bend organically
bpy.ops.object.mode_set(mode='WEIGHT_PAINT')
bpy.ops.object.vertex_group_smooth(group_select_mode='ALL', factor=0.5, repeat=3)
bpy.ops.object.vertex_group_limit_total(group_select_mode='ALL', limit=4)
bpy.ops.object.vertex_group_normalize_all(group_select_mode='ALL', lock_active=False)
bpy.ops.object.mode_set(mode='OBJECT')

# Parent Character to HeroRig and attach Armature modifier
char_obj.parent = rig
arm = char_obj.modifiers.new('Armature', 'ARMATURE')
arm.object = rig

for o in list(bpy.data.objects):
    if o not in (rig, char_obj):
        bpy.data.objects.remove(o, do_unlink=True)

# 5. Scale cleanly to Eichenwacht world height (~2.30 m female, ~2.40 m male), soles at z=0
zs_final = [v.co.z for v in char_obj.data.vertices]
z0, z1 = min(zs_final), max(zs_final)
target_h = 2.30 if FEMALE else 2.40
sf = target_h / max(0.5, z1 - z0)
rig.scale = (sf, sf, sf)
rig.location = (0.0, 0.0, -z0 * sf)
rig.rotation_euler = (0.0, 0.0, 0.0)
bpy.context.view_layer.update()

# Ensure material is crisp matte-PBR (not mirror-black metallic!) and keep 1024px WebP texture compact
for mat in bpy.data.materials:
    if mat.use_nodes:
        bsdf = mat.node_tree.nodes.get('Principled BSDF')
        if bsdf:
            if not bsdf.inputs['Metallic'].is_linked:
                bsdf.inputs['Metallic'].default_value = 0.05
            if not bsdf.inputs['Roughness'].is_linked:
                bsdf.inputs['Roughness'].default_value = 0.72
        mat.use_backface_culling = False

for img in bpy.data.images:
    if img.size[0] > 2048 or img.size[1] > 2048:
        s = 2048 / max(img.size[0], img.size[1])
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
    export_image_quality=88,
)
final_tris = sum(len(p.vertices) - 2 for p in char_obj.data.polygons)
print(f'Rigged {OUT_GLB} ({os.path.getsize(OUT_GLB) // 1024} KB, {final_tris} tris, {len(rig.data.bones)} bones)')
