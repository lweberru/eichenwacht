"""Auto-rig a Hunyuan3D-2mv textured A-Pose character GLB onto Eichenwacht's shared 53-bone `game_engine` skeleton.

Usage:
  blender --background --python tools/studio/rig_character.py -- <input_raw.glb> <output_rigged.glb> [female|male] [target_tris] [front.png] [human|elf|dwarf|orc]
  blender --background --python tools/studio/rig_character.py -- <input_raw.glb> <output_rigged.glb> foes/orc <front.png>
"""
import json
import math
import os
import sys
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector, Euler

argv = sys.argv[sys.argv.index('--') + 1 :] if '--' in sys.argv else []
if len(argv) < 2:
    raise SystemExit('Usage: rig_character.py -- <input_raw.glb> <output_rigged.glb> [female|male] [target_tris]')

IN_GLB = os.path.abspath(argv[0])
OUT_GLB = os.path.abspath(argv[1])
KIND = argv[2] if len(argv) > 2 else 'male'
profile = {}
if KIND.startswith('foes/'):
    profile = json.loads((Path(__file__).parent / 'sources/prompts.json').read_text())['assets'][KIND]
    KIND = profile['sex']
    TARGET_TRIS = profile['faces']
    FRONT_IMG = os.path.abspath(argv[3])
    PEOPLE = profile['people']
    if not os.path.isfile(FRONT_IMG):
        raise SystemExit('Missing front view for ' + argv[2])
else:
    TARGET_TRIS = int(argv[3]) if len(argv) > 3 else 32000
    FRONT_IMG = os.path.abspath(argv[4]) if len(argv) > 4 else None
    PEOPLE = argv[5] if len(argv) > 5 else 'human'
FEMALE = KIND == 'female'
if PEOPLE not in ('human', 'elf', 'dwarf', 'orc'):
    raise SystemExit('Unknown people: ' + PEOPLE)
target_h = profile.get('height', 2.30 if FEMALE else 2.40)
if not 0.5 <= target_h <= 5.0:
    raise SystemExit('Invalid character height in metres')
# Phase 4 uses the same face/body transition for visors and hoods as for elves.
blend_portrait = PEOPLE != 'human' or bool(profile)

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

# Fit the donor and its rest skeleton together. The game applies overall height
# separately. Here the hips, shoulders and wrists must match the new silhouette
# before transferring weights, particularly on the shorter-legged dwarves.
body_width, arm_width, hips, shoulder, neck = {
    'human': (1.0, 1.0, 0.535, 0.80, 0.86),
    'elf': (0.92, 0.94, 0.53, 0.80, 0.86),
    'orc': (1.12, 1.14, 0.49, 0.79, 0.84),
    'dwarf': (1.33, 1.14, 0.43, 0.745, 0.81),
}[PEOPLE]

if PEOPLE != 'human':
    def fit_position(p):
        x, y, z = p
        h = (z - donor_z_min) / donor_h
        side = min(1.0, max(0.0, (abs(x) / donor_h - 0.10) / 0.095))
        width = body_width + (arm_width - body_width) * side
        levels = [(0, 0), (0.535, hips), (0.80, shoulder), (0.86, neck), (1, 1)]
        for (u, a), (v, b) in zip(levels, levels[1:]):
            if h <= v:
                z = donor_z_min + donor_h * (a + (h - u) * (b - a) / (v - u))
                break
        return Vector((x * width, y * (1 + (body_width - 1) * 0.55), z))

    for v in donor.data.vertices:
        v.co = fit_position(v.co)
    donor.data.update()
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='EDIT')
    # Connected bones share endpoints. Snapshot them before editing.
    endpoints = [(b, b.head.copy(), b.tail.copy()) for b in rig.data.edit_bones]
    for bone, h, t in endpoints:
        bone.head, bone.tail = fit_position(h), fit_position(t)
    bpy.ops.object.mode_set(mode='OBJECT')
    bpy.context.view_layer.objects.active = donor
    bpy.context.view_layer.update()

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
    # Orient ALL disconnected UV-island polygons consistently outward using a temporary welded manifold reference!
    # This fixes flipped Hunyuan3D UV-island normals on faces/hoods with ZERO holes and ZERO UV seam damage!
    ref_obj = char_obj.copy()
    ref_obj.data = char_obj.data.copy()
    bpy.context.collection.objects.link(ref_obj)
    bpy.context.view_layer.objects.active = ref_obj
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.remove_doubles(threshold=0.0005)
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    from mathutils.bvhtree import BVHTree
    bm_ref = bmesh.new()
    bm_ref.from_mesh(ref_obj.data)
    bm_ref.faces.ensure_lookup_table()
    bvh_ref = BVHTree.FromBMesh(bm_ref)

    bm_c = bmesh.new()
    bm_c.from_mesh(char_obj.data)
    bm_c.faces.ensure_lookup_table()
    bm_c.normal_update()
    flipped_n = 0
    for f in bm_c.faces:
        c = f.calc_center_median()
        loc, nrm, idx_f, dist_f = bvh_ref.find_nearest(c)
        if nrm is not None and f.normal.dot(nrm) < 0.0:
            f.normal_flip()
            flipped_n += 1
    bm_c.normal_update()
    bm_c.to_mesh(char_obj.data)
    bm_c.free()
    bm_ref.free()
    bpy.data.objects.remove(ref_obj, do_unlink=True)
    char_obj.data.update()
    print(f'Fixed {flipped_n} flipped UV-island face normals cleanly!', flush=True)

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
arm_boundary = 0.275 * {'human': 1.0, 'dwarf': 1.18, 'elf': 0.94, 'orc': 1.1}[PEOPLE]
for v in char_obj.data.vertices:
    ax = abs(v.co.x)
    # 1. Hip/waist pouch zone: NEVER allow arm/hand weights!
    if ax < arm_boundary and v.co.z < pelvis_z + 0.16:
        if any(vg_map.get(g.group) in arm_bone_names and g.weight > 0.005 for g in v.groups):
            for g in list(v.groups):
                if vg_map.get(g.group) in arm_bone_names:
                    char_obj.vertex_groups[g.group].remove([v.index])
            if not any(vg_map.get(g.group) in torso_leg_bones and g.weight > 0.1 for g in v.groups):
                (spine1_vg or pelvis_vg).add([v.index], 1.0, 'REPLACE')
    # 2. Outer arm/forearm/hand zone: NEVER allow pelvis/spine/thigh weights!
    elif ax >= arm_boundary and pelvis_z - 0.30 < v.co.z < clav_z + 0.08:
        if any(vg_map.get(g.group) in torso_leg_bones and g.weight > 0.005 for g in v.groups):
            for g in list(v.groups):
                if vg_map.get(g.group) in torso_leg_bones:
                    char_obj.vertex_groups[g.group].remove([v.index])
            side = 'l' if v.co.x > 0 else 'r'
            bname = 'hand_' + side if ax >= wr_x - 0.025 else ('lowerarm_' + side if ax >= el_x - 0.03 else 'upperarm_' + side)
            vg = char_obj.vertex_groups.get(bname)
            if vg:
                vg.add([v.index], 1.0, 'REPLACE')

# BREAKTHROUGH: Dedicated seam-free planar `Mat_Face` material for the front face!
# Hunyuan3D's 512px body paint & fragmented xatlas UV islands destroy facial detail (~40px across the face).
# By giving front-facing head/face polygons a dedicated `Mat_Face` material with continuous planar front UVs
# mapped 1:1 onto a crisp head crop from Nano Banana 3's 2K front view, every character gets a crystal-clear,
# artifact-free AAA RPG face at ~18 KB extra WebP cost!
if FRONT_IMG and os.path.exists(FRONT_IMG) and char_obj.data.uv_layers:
    import numpy as np
    src_img = bpy.data.images.load(FRONT_IMG, check_existing=False)
    sw, sh = src_img.size
    src_arr = np.array(src_img.pixels[:], dtype=np.float32).reshape(sh, sw, 4)
    alpha_mask = src_arr[:, :, 3] > 0.5
    ys_a, xs_a = np.where(alpha_mask)
    if len(xs_a) > 100:
        y0_i, y1_i = int(ys_a.min()), int(ys_a.max())
        img_h = max(1, y1_i - y0_i)
        m_zs = [v.co.z for v in char_obj.data.vertices]
        mz0, mz1 = min(m_zs), max(m_zs)
        mesh_h = max(1e-4, mz1 - mz0)
        px_per_m = img_h / mesh_h

        neck_z = rig.data.bones['neck_01'].head_local.z
        head_xs = [v.co.x for v in char_obj.data.vertices if v.co.z >= neck_z + 0.015]
        h_cx = 0.5 * (min(head_xs) + max(head_xs))
        hy_lo = int(y0_i + ((neck_z - mz0) / mesh_h) * img_h)
        _, hxs_i = np.where(alpha_mask[hy_lo : y1_i + 1, :])
        img_head_cx = (
            0.5 * (float(hxs_i.min()) + float(hxs_i.max()))
            if len(hxs_i) > 20
            else 0.5 * (float(xs_a.min()) + float(xs_a.max()))
        )

        # Crop exact head square from the 2K front view (keeping full native resolution, reaching cleanly below chin!)
        face_h_m = (mz1 - neck_z) + 0.07
        face_w_m = face_h_m
        u_m0 = h_cx - face_w_m * 0.5
        z_m0 = neck_z - 0.05

        sx0 = max(0, int(round(img_head_cx - (face_w_m * 0.5) * px_per_m)))
        sx1 = min(sw, int(round(img_head_cx + (face_w_m * 0.5) * px_per_m)))
        sy0 = max(0, int(round(y0_i + (z_m0 - mz0) * px_per_m)))
        sy1 = min(sh, int(round(y0_i + (z_m0 + face_h_m - mz0) * px_per_m)))
        crop = src_arr[sy0:sy1, sx0:sx1, :].copy()
        ch, cw, _ = crop.shape

        if cw >= 32 and ch >= 32:
            # Fill any transparent corners around hair/hood with warm neutral skin/shadow tone so UV clamping never shows black
            bg = crop[:, :, 3] < 0.5
            if np.any(bg):
                crop[bg, 0] = 0.14
                crop[bg, 1] = 0.12
                crop[bg, 2] = 0.10
                crop[bg, 3] = 1.0
            face_img = bpy.data.images.new('Tex_Face_2K', width=cw, height=ch, alpha=True)
            face_img.pixels[:] = crop.ravel()
            face_img.pack()

            mat_face = bpy.data.materials.new('Mat_Face')
            mat_face.use_nodes = True
            nt = mat_face.node_tree
            bsdf = nt.nodes.get('Principled BSDF')
            bsdf.inputs['Metallic'].default_value = 0.0
            bsdf.inputs['Roughness'].default_value = 0.56
            tex = nt.nodes.new('ShaderNodeTexImage')
            tex.image = face_img
            nt.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
            mat_face.use_backface_culling = False
            char_obj.data.materials.append(mat_face)
            face_mat_idx = len(char_obj.data.materials) - 1

            # Assign continuous planar front UVs to all front-facing face polygons (in donor space before rig scale!)
            # Note: In donor space, neck..crown is ~0.24m; face front is y < -0.02 and |x - h_cx| < 0.10
            mesh = char_obj.data
            if blend_portrait:
                # Preserve the body's painted UVs underneath the face. The
                # second copy holds the crossfade at the neck and temples.
                mesh.uv_layers.new(name='BodyUV', do_init=True)
                mesh.uv_layers.new(name='PortraitBlend', do_init=False)
                mesh.uv_layers.active_index = 0
            uv_layer = mesh.uv_layers[0].data
            face_cnt = 0
            for poly in char_obj.data.polygons:
                pc = poly.center
                if pc.z >= neck_z - 0.025 and pc.y < -0.018 and abs(pc.x - h_cx) < 0.105 * body_width:
                    poly.material_index = face_mat_idx
                    for li in poly.loop_indices:
                        vi = char_obj.data.loops[li].vertex_index
                        p = char_obj.data.vertices[vi].co
                        # +X in Blender front view (-Y) is viewer's LEFT -> u = 1..0
                        u = 1.0 - (p.x - u_m0) / face_w_m
                        v = (p.z - z_m0) / face_h_m
                        uv_layer[li].uv = (max(0.0, min(1.0, u)), max(0.0, min(1.0, v)))
                    face_cnt += 1
            if blend_portrait:
                from mathutils.kdtree import KDTree
                # Include UV island seams: shared positions need identical
                # blend factors even if their texture coordinates differ.
                adjacent = {i for p in mesh.polygons if p.material_index != face_mat_idx for i in p.vertices}
                kd = KDTree(len(adjacent))
                for i in adjacent:
                    kd.insert(mesh.vertices[i].co, i)
                kd.balance()
                for p in mesh.polygons:
                    if p.material_index != face_mat_idx:
                        continue
                    for li in p.loop_indices:
                        point = mesh.vertices[mesh.loops[li].vertex_index].co
                        distance = kd.find(point)[2]
                        fade = min(1.0, distance / (0.031 * donor_h))
                        mesh.uv_layers[2].data[li].uv = (fade * fade * (3 - 2 * fade), 0.0)
            print(f'Applied dedicated planar Mat_Face ({cw}x{ch}px) to {face_cnt} face polygons!', flush=True)
    bpy.data.images.remove(src_img)

# Smooth & normalize weights so joints bend organically
bpy.ops.object.mode_set(mode='WEIGHT_PAINT')
bpy.ops.object.vertex_group_smooth(group_select_mode='ALL', factor=0.5, repeat=3)
bpy.ops.object.vertex_group_limit_total(group_select_mode='ALL', limit=4)
bpy.ops.object.vertex_group_normalize_all(group_select_mode='ALL', lock_active=False)
bpy.ops.object.mode_set(mode='OBJECT')

# An isolated UV seam can lose all influences when cleaning belt/arm weights.
# Blender then exports a stationary neutral bone and these points stretch
# away from the character on every step. Copy the nearest valid skin weights.
def repair_unbound(obj):
    from mathutils.kdtree import KDTree
    valid = {g.index for g in obj.vertex_groups if g.name in rig.data.bones}
    verts = obj.data.vertices
    missing = [v for v in verts if not any(g.group in valid and g.weight > 1e-5 for g in v.groups)]
    if not missing:
        return
    skip = {v.index for v in missing}
    kd = KDTree(len(verts) - len(skip))
    for v in verts:
        if v.index not in skip:
            kd.insert(v.co, v.index)
    kd.balance()
    for v in missing:
        _, i, distance = kd.find(v.co)
        if distance > 0.035 * donor_h:
            raise RuntimeError('No close skin weights for vertex ' + str(v.index))
        for g in verts[i].groups:
            if g.group in valid and g.weight > 1e-5:
                obj.vertex_groups[g.group].add([v.index], g.weight, 'REPLACE')


repair_unbound(char_obj)

# In an A-pose the inside of a bracer and the outside of a belt pouch
# overlap in X. Below the armpits, use the actual connected surfaces.
# Join matching UV seam positions for the analysis without welding the mesh.
def separate_sleeves(obj, cut):
    mesh = obj.data
    limit = donor_z_min + cut * donor_h
    parent = {}
    seams = {}

    def island(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    for v in mesh.vertices:
        if v.co.z < limit:
            key = tuple(round(n, 5) for n in v.co)
            parent[v.index] = seams.setdefault(key, v.index)
    for e in mesh.edges:
        a, b = e.vertices
        if a in parent and b in parent:
            parent[island(a)] = island(b)
    pieces = {}
    for i in parent:
        pieces.setdefault(island(i), []).append(i)
    sleeves = 0
    for ids in pieces.values():
        if len(ids) < 70:
            continue
        low = min(mesh.vertices[i].co.z for i in ids)
        limb = low > donor_z_min + 0.22 * donor_h
        if limb:
            sleeves += 1
        for i in ids:
            v = mesh.vertices[i]
            mixed = [g.group for g in v.groups if (vg_map[g.group] in arm_bone_names) != limb]
            if not mixed:
                continue
            for index in mixed:
                obj.vertex_groups[index].remove([i])
            if not any(g.weight > 0.001 for g in v.groups):
                if limb:
                    side = 'l' if v.co.x > 0 else 'r'
                    joint = 'hand_' if v.co.z < rig.data.bones['hand_' + side].head_local.z else 'lowerarm_'
                    group = obj.vertex_groups[joint + side]
                else:
                    group = spine1_vg if v.co.z > pelvis_z else pelvis_vg
                group.add([i], 1, 'REPLACE')
    if sleeves != 2:
        raise RuntimeError(f'Expected two sleeves below {cut} of body height, found {sleeves}')
    # Diffuse across the original surface, including UV borders. Adjacent
    # vertices on opposite sides of the armpit can be centimetres apart
    # but must only influence each other through the shoulder.
    import numpy as np
    nodes = {}
    ids = [nodes.setdefault(tuple(round(c, 5) for c in v.co), len(nodes)) for v in mesh.vertices]
    groups = [g for g in obj.vertex_groups if g.name in rig.data.bones]
    by_index = {g.index: i for i, g in enumerate(groups)}
    weights = np.zeros((len(nodes), len(groups)), dtype=np.float32)
    for v in mesh.vertices:
        for g in v.groups:
            if g.group in by_index:
                weights[ids[v.index], by_index[g.group]] += g.weight
    weights /= np.maximum(weights.sum(axis=1, keepdims=True), 1e-6)
    edges = set()
    for edge in mesh.edges:
        a, b = (ids[i] for i in edge.vertices)
        if a != b:
            edges.update(((a, b), (b, a)))
    start, end = np.array(sorted(edges)).T
    degree = np.bincount(start, minlength=len(nodes))[:, None].clip(min=1)
    shoulder = np.array([0.55 < (z - donor_z_min) / donor_h < 0.83 for x, y, z in nodes])
    for step in range(24):
        gathered = np.zeros_like(weights)
        np.add.at(gathered, start, weights[end])
        active = shoulder if step >= 10 else slice(None)
        weights[active] = 0.4 * weights[active] + 0.6 * (gathered[active] / degree[active])
    # Store only four bone influences, with identical values on every seam.
    keep = np.argsort(weights, axis=1)[:, -4:]
    normalized = np.take_along_axis(weights, keep, axis=1)
    if normalized.sum(axis=1).min() < 1e-6:
        raise RuntimeError('Unbound vertex after smoothing')
    normalized /= normalized.sum(axis=1, keepdims=True)
    for g in obj.vertex_groups:
        g.remove(list(range(len(ids))))
    for i, node in enumerate(ids):
        for col, value in zip(keep[node], normalized[node]):
            if value > 0.00001:
                groups[col].add([i], float(value), 'REPLACE')


if profile:
    separate_sleeves(char_obj, profile['sleeveCut'])

# The multiview reconstruction rounds small features. Sculpt the ear helix
# after UV projection so the rim and inner ear follow the existing texture.
if PEOPLE == 'elf':
    mesh = char_obj.data
    crown = max(v.co.z for v in mesh.vertices)
    for sign in (-1, 1):
        ear = [v for v in mesh.vertices if sign * v.co.x > 0.045 * donor_h
               and 0.045 < (crown - v.co.z) / donor_h < 0.081]
        tip = max(ear, key=lambda v: sign * v.co.x + 0.38 * v.co.z).co.copy()
        for v in mesh.vertices:
            dx, dy, dz = (v.co - tip) / donor_h
            d = math.sqrt((dx / 0.014)**2 + (dy / 0.021)**2 + (dz / 0.029)**2)
            if d < 1:
                w = (1 - d)**1.25
                v.co += Vector((sign * 0.030, 0.013, 0.032)) * (donor_h * w)
    mesh.update()

# Extend both lower canines from the painted mouth. Find the skin depth
# separately for each side, then curve the tip upwards and slightly inwards.
if PEOPLE == 'orc':
    mesh = char_obj.data
    crown = max(v.co.z for v in mesh.vertices)
    skull = [v.co.x for v in mesh.vertices if crown - v.co.z < donor_h * 0.13]
    center = (min(skull) + max(skull)) * 0.5
    ivory = bpy.data.materials.new('Mat_Ivory')
    ivory.use_nodes = True
    ivory.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value = (0.73, 0.57, 0.34, 1)
    mesh.materials.append(ivory)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    weights = bm.verts.layers.deform.verify()
    head = char_obj.vertex_groups['head'].index
    for sign in (-1, 1):
        x = center + sign * donor_h * profile.get('tuskOffset', 0.024)
        z = crown - donor_h * profile.get('tuskDepth', 0.13)
        jaw = min(v.co.y for v in mesh.vertices if abs(v.co.x - x) < donor_h * 0.009
                  and abs(v.co.z - z) < donor_h * 0.009)
        previous = []
        for step in range(10):
            u = step / 9
            radius = (0.0058 * (1 - u**1.65) + 0.00035) * donor_h
            ring = []
            for i in range(12):
                angle = 2 * math.pi * i / 12
                v = bm.verts.new((x + radius * math.cos(angle) - sign * donor_h * 0.0025 * u**2,
                                  jaw + radius * math.sin(angle) + donor_h * (0.008 - 0.013 * math.sin(2 * u)),
                                  z + donor_h * (0.024 * u - 0.003)))
                v[weights][head] = 1.0
                ring.append(v)
            if previous:
                for i in range(12):
                    f = bm.faces.new([previous[i-1], previous[i], ring[i], ring[i-1]])
                    f.material_index = len(mesh.materials) - 1
                    f.smooth = True
            previous = ring
        bm.faces.new(ring).material_index = len(mesh.materials) - 1
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()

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
