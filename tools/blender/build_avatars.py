"""Generate modular, game-rigged realistic adventurer avatars (female & male) as glTF 2.0 (.glb) using Blender + MPFB2 CC0 assets.

Every sub-mesh (Body, Eyes, Eyebrows, Hair_*, Tunic, Trousers, Boots, Belt, ArmorPlate, Gorget, Greaves, Bracers, Cloak)
is cleanly named and skinned to the shared 53-bone `game_engine` skeleton so Three.js can dynamically toggle, tint,
re-material and attach bone-mounted weapons, shields, helms, pauldrons, rings, amulets, glowing rune script and
dancing legendary lights at runtime.
"""
import math
import os
import sys
import bpy
import bmesh
from mathutils import Vector, Euler

OUT_DIR = os.path.abspath(sys.argv[sys.argv.index('--') + 1]) if '--' in sys.argv else os.path.abspath('client/art/avatars')
PREVIEW_PATH = '/tmp/opencode/avatars-final-preview.png'
os.makedirs(OUT_DIR, exist_ok=True)


def pbr_mat(name, color, metallic=0.0, roughness=0.5, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = (*color, 1.0)
    bsdf.inputs['Metallic'].default_value = metallic
    bsdf.inputs['Roughness'].default_value = roughness
    if 'Coat Weight' in bsdf.inputs:
        bsdf.inputs['Coat Weight'].default_value = coat
    return m


def strip_helpers(obj, keep_group='body'):
    for mod in list(obj.modifiers):
        if mod.type == 'MASK':
            obj.modifiers.remove(mod)
    vg = obj.vertex_groups.get(keep_group)
    if vg is None:
        return
    idx = vg.index
    keep = {v.index for v in obj.data.vertices if any(g.group == idx and g.weight > 0.5 for g in v.groups)}
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.index not in keep], context='VERTS')
    bm.normal_update()
    bm.to_mesh(obj.data)
    bm.free()
    for poly in obj.data.polygons:
        poly.use_smooth = True


def clear_shape_keys(obj):
    if obj.data.shape_keys:
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.shape_key_remove(all=True, apply_mix=True)


def make_shell(human, name, mat, filter_fn, offset=0.010, thickness=0.006, smooth_factor=0.45):
    dup = human.copy()
    dup.data = human.data.copy()
    dup.name = name
    bpy.context.collection.objects.link(dup)
    clear_shape_keys(dup)

    bm = bmesh.new()
    bm.from_mesh(dup.data)
    bm.faces.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if not filter_fn(f.calc_center_median())], context='FACES')
    loose = [v for v in bm.verts if not v.link_faces]
    if loose:
        bmesh.ops.delete(bm, geom=loose, context='VERTS')
    bm.normal_update()
    for v in bm.verts:
        v.co += v.normal * offset
    if smooth_factor > 0:
        bmesh.ops.smooth_vert(bm, verts=list(bm.verts), factor=smooth_factor, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bm.normal_update()
    bm.to_mesh(dup.data)
    bm.free()

    # Apply solidify directly to mesh so glTF export keeps clean single-sided vertex weights
    sol = dup.modifiers.new('Solid', 'SOLIDIFY')
    sol.thickness = thickness
    sol.offset = 1.0
    bpy.context.view_layer.objects.active = dup
    bpy.ops.object.modifier_apply(modifier='Solid')

    for poly in dup.data.polygons:
        poly.use_smooth = True
    dup.data.materials.clear()
    dup.data.materials.append(mat)
    return dup


def decimate_mesh(obj, ratio):
    if ratio >= 0.99 or len(obj.data.polygons) < 400:
        return
    clear_shape_keys(obj)
    # Keep armature modifier intact while applying decimate before it
    arm = None
    for m in list(obj.modifiers):
        if m.type == 'ARMATURE':
            arm = m.object
            obj.modifiers.remove(m)
    mod = obj.modifiers.new('Dec', 'DECIMATE')
    mod.ratio = ratio
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier='Dec')
    if arm:
        am = obj.modifiers.new('Armature', 'ARMATURE')
        am.object = arm
    for poly in obj.data.polygons:
        poly.use_smooth = True


def build_one(kind):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.preferences.addon_enable(module='bl_ext.blender_org.mpfb')
    from bl_ext.blender_org.mpfb.services.humanservice import HumanService
    from bl_ext.blender_org.mpfb.services.targetservice import TargetService
    from bl_ext.blender_org.mpfb.services.assetservice import AssetService

    female = kind == 'female'
    macro = TargetService.get_default_macro_info_dict()
    macro['gender'] = 0.0 if female else 1.0
    macro['age'] = 0.50
    macro['muscle'] = 0.48 if female else 0.66
    macro['weight'] = 0.42 if female else 0.48
    macro['height'] = 0.50 if female else 0.56

    human = HumanService.create_human(macro_detail_dict=macro)
    human.name = 'Body'
    rig = HumanService.add_builtin_rig(human, 'game_engine', import_weights=True)
    rig.name = 'HeroRig'

    # Attach real CC0 Eyes, Eyebrows, Closed Shoes & 3 selectable Hairstyles BEFORE stripping helpers!
    eyes_list = AssetService.get_asset_list('eyes')
    brows_list = AssetService.get_asset_list('eyebrows')
    hair_list = AssetService.get_asset_list('hair')
    clothes_list = AssetService.get_asset_list('clothes')

    def add_asset(asset_dict, name_pref, asset_type, out_name):
        entry = asset_dict.get(name_pref) or next(iter(asset_dict.values()))
        obj = HumanService.add_mhclo_asset(
            entry['full_path'],
            human,
            asset_type=asset_type,
            subdiv_levels=0,
            material_type='PROCEDURAL_EYES' if asset_type == 'Eyes' else 'MAKESKIN',
            set_up_rigging=True,
            interpolate_weights=True,
            import_subrig=False,
        )
        obj.name = out_name
        for poly in obj.data.polygons:
            poly.use_smooth = True
        return obj

    eyes = add_asset(eyes_list, 'Low-poly', 'Eyes', 'Eyes')
    brows = add_asset(brows_list, 'Eyebrow006' if female else 'Eyebrow001', 'Eyebrows', 'Eyebrows')
    boots_shoe = add_asset(clothes_list, 'Shoes01', 'Clothes', 'Shoes')

    hair_prefs = ['Ponytail01', 'Bob01', 'Short03'] if female else ['Short01', 'Short03', 'Bob02']
    hair_objs = []
    for idx, hp in enumerate(hair_prefs):
        ho = add_asset(hair_list, hp, 'Hair', f'Hair_{idx}')
        hair_objs.append(ho)

    # Strip invisible helper geometry from Body now that all assets are rigged & fitted
    strip_helpers(human, keep_group='body')

    # Assign crisp PBR materials (runtime Three.js will also tint these dynamically per character & gear tier!)
    skin_mat = pbr_mat('Mat_Skin', (0.78, 0.56, 0.44) if female else (0.70, 0.48, 0.36), roughness=0.52)
    hair_mat = pbr_mat('Mat_Hair', (0.28, 0.14, 0.07) if female else (0.14, 0.10, 0.07), roughness=0.58)
    cloth_mat = pbr_mat('Mat_Tunic', (0.14, 0.28, 0.34), roughness=0.84)
    trouser_mat = pbr_mat('Mat_Trousers', (0.16, 0.15, 0.17), roughness=0.82)
    leather_mat = pbr_mat('Mat_Boots', (0.24, 0.13, 0.07), metallic=0.06, roughness=0.58)
    belt_mat = pbr_mat('Mat_Belt', (0.20, 0.11, 0.06), metallic=0.10, roughness=0.52)
    armor_mat = pbr_mat('Mat_Armor', (0.56, 0.64, 0.72), metallic=0.84, roughness=0.26, coat=0.2)
    gorget_mat = pbr_mat('Mat_Gorget', (0.58, 0.65, 0.74), metallic=0.84, roughness=0.26)
    greave_mat = pbr_mat('Mat_Greaves', (0.56, 0.64, 0.72), metallic=0.84, roughness=0.26)
    bracer_mat = pbr_mat('Mat_Bracers', (0.56, 0.64, 0.72), metallic=0.84, roughness=0.26)
    cloak_mat = pbr_mat('Mat_Cloak', (0.14, 0.24, 0.36), roughness=0.85)
    eye_mat = pbr_mat('Mat_Eyes', (0.20, 0.38, 0.54), roughness=0.08, coat=0.9)

    human.data.materials.clear()
    human.data.materials.append(skin_mat)
    eyes.data.materials.clear()
    eyes.data.materials.append(eye_mat)
    brows.data.materials.clear()
    brows.data.materials.append(hair_mat)
    for ho in hair_objs:
        ho.data.materials.clear()
        ho.data.materials.append(hair_mat)
    boots_shoe.data.materials.clear()
    boots_shoe.data.materials.append(leather_mat)

    # Use exact skeleton bone Z heights so every armor piece fits anatomically on both female & male!
    bz = lambda n: rig.data.bones[n].head_local.z
    zs = [v.co.z for v in human.data.vertices]
    z_min, z_max = min(zs), max(zs)
    h = z_max - z_min
    pelvis_z = bz('pelvis')
    sp1_z = bz('spine_01')
    sp3_z = bz('spine_03')
    clav_z = bz('clavicle_l')
    neck_z = bz('neck_01')
    knee_z = bz('calf_l')
    ankle_z = bz('foot_l')

    # Modular rigged clothing & armor shells (all sharing the exact 53-bone skeleton!)
    tunic = make_shell(human, 'Tunic', cloth_mat, lambda c: pelvis_z - 0.14 <= c.z <= clav_z + 0.06 and abs(c.x) <= 0.46, offset=0.007, thickness=0.006)
    trousers = make_shell(human, 'Trousers', trouser_mat, lambda c: ankle_z + 0.05 <= c.z <= pelvis_z + 0.06 and abs(c.x) <= 0.26, offset=0.006, thickness=0.005)
    boot_shaft = make_shell(human, 'BootShafts', leather_mat, lambda c: ankle_z - 0.02 <= c.z <= knee_z - 0.06 and abs(c.x) <= 0.26, offset=0.011, thickness=0.008)
    belt = make_shell(human, 'Belt', belt_mat, lambda c: sp1_z - 0.05 <= c.z <= sp1_z + 0.045 and abs(c.x) <= 0.23, offset=0.018, thickness=0.009)
    armor = make_shell(human, 'ArmorPlate', armor_mat, lambda c: sp1_z + 0.03 <= c.z <= clav_z + 0.04 and abs(c.x) <= 0.22, offset=0.015, thickness=0.010)
    gorget = make_shell(human, 'Gorget', gorget_mat, lambda c: clav_z - 0.01 <= c.z <= neck_z + 0.055 and abs(c.x) <= 0.14, offset=0.014, thickness=0.008)
    greaves = make_shell(human, 'Greaves', greave_mat, lambda c: ankle_z + 0.06 <= c.z <= knee_z + 0.05 and abs(c.x) <= 0.26, offset=0.016, thickness=0.008)
    bracers = make_shell(human, 'Bracers', bracer_mat, lambda c: sp1_z - 0.05 <= c.z <= clav_z + 0.02 and 0.34 <= abs(c.x) <= 0.58, offset=0.012, thickness=0.007)

    # Flowing sculpted Cloak skinned to spine_03
    cloak_mesh = bpy.data.meshes.new('Cloak_mesh')
    cloak = bpy.data.objects.new('Cloak', cloak_mesh)
    bpy.context.collection.objects.link(cloak)
    bm = bmesh.new()
    rows, cols = 10, 7
    grid = []
    shoulder_z = clav_z + 0.02
    for r in range(rows):
        u = r / (rows - 1)
        w = 0.17 + u * 0.16
        y = 0.16 + u * 0.16
        z = shoulder_z - u * (h * 0.62)
        row = []
        for c in range(cols):
            t = (c / (cols - 1)) * 2 - 1
            curve_z = z - (1 - u) * 0.045 * (t * t)
            row.append(bm.verts.new((t * w, y - 0.035 * (1 - t * t), curve_z)))
        grid.append(row)
    for r in range(rows - 1):
        for c in range(cols - 1):
            bm.faces.new((grid[r][c], grid[r][c + 1], grid[r + 1][c + 1], grid[r + 1][c]))
    bm.normal_update()
    bm.to_mesh(cloak_mesh)
    bm.free()
    sol = cloak.modifiers.new('Solid', 'SOLIDIFY')
    sol.thickness = 0.007
    bpy.context.view_layer.objects.active = cloak
    bpy.ops.object.modifier_apply(modifier='Solid')
    for poly in cloak.data.polygons:
        poly.use_smooth = True
    cloak.data.materials.append(cloak_mat)
    cloak.parent = rig
    vg_sp3 = cloak.vertex_groups.new(name='spine_03')
    vg_sp3.add([v.index for v in cloak.data.vertices], 1.0, 'REPLACE')
    am = cloak.modifiers.new('Armature', 'ARMATURE')
    am.object = rig

    # Optimize polygon budget cleanly for fast browser/iPad rendering while preserving crisp faces & hands!
    decimate_mesh(human, 0.34)
    for sh, rat in [
        (tunic, 0.32),
        (trousers, 0.32),
        (boot_shaft, 0.35),
        (belt, 0.45),
        (armor, 0.38),
        (gorget, 0.45),
        (greaves, 0.38),
        (bracers, 0.40),
        (boots_shoe, 0.45),
    ]:
        decimate_mesh(sh, rat)
    for ho in hair_objs:
        decimate_mesh(ho, 0.45)

    # Remove any stray helper widget objects (e.g. MPFB2 bone-shape Icosphere) before exporting
    keep_objs = {rig, human, eyes, brows, boots_shoe, *hair_objs, tunic, trousers, boot_shaft, belt, armor, gorget, greaves, bracers, cloak}
    for o in list(bpy.data.objects):
        if o not in keep_objs:
            bpy.data.objects.remove(o, do_unlink=True)

    # Scale cleanly to Eichenwacht's hero height (~2.32 m female, ~2.40 m male) and face +Z
    zs2 = [v.co.z for v in human.data.vertices]
    z_min2, z_max2 = min(zs2), max(zs2)
    target_h = 2.32 if female else 2.40
    scale_factor = target_h / max(0.5, z_max2 - z_min2)
    rig.scale = (scale_factor, scale_factor, scale_factor)
    rig.location = (0.0, 0.0, -z_min2 * scale_factor)
    rig.rotation_euler = (0.0, 0.0, 0.0)
    bpy.context.view_layer.update()

    # Export clean standard glTF 2.0 (.glb) — zero external WASM decoders required!
    out_path = os.path.join(OUT_DIR, f'hero-{kind}.glb')
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format='GLB',
        export_yup=True,
        export_apply=False,
        export_skins=True,
        export_all_influences=False,
        export_normals=True,
        export_tangents=False,
        export_texcoords=False,
        export_materials='EXPORT',
    )
    total_tris = sum(len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH')
    print(f'Exported {out_path} ({os.path.getsize(out_path) // 1024} KB, {total_tris} polys across {sum(1 for o in bpy.data.objects if o.type == "MESH")} modular meshes)')
    return out_path


f_path = build_one('female')
m_path = build_one('male')

# Render a side-by-side studio check of the ACTUAL exported GLBs!
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=f_path)
for o in bpy.context.selected_objects:
    if o.parent is None:
        o.location.x = -0.82
    if o.name in ('Hair_1', 'Hair_2'):
        o.hide_render = True
bpy.ops.import_scene.gltf(filepath=m_path)
for o in bpy.context.selected_objects:
    if o.parent is None:
        o.location.x = 0.82
    if o.name in ('Hair_1', 'Hair_2') or o.name.startswith(('Hair_1.', 'Hair_2.')):
        o.hide_render = True

bpy.ops.mesh.primitive_plane_add(size=14, location=(0, 0, 0))
fl = bpy.context.active_object
fl.data.materials.append(pbr_mat('Floor', (0.09, 0.10, 0.13), roughness=0.72))

scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = 28
scene.cycles.use_denoising = True
scene.render.resolution_x = 1080
scene.render.resolution_y = 820
scene.view_settings.view_transform = 'AgX'
world = bpy.data.worlds.new('Studio')
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get('Background')
bg.inputs['Color'].default_value = (0.04, 0.055, 0.085, 1.0)
bg.inputs['Strength'].default_value = 0.72
for name, loc, rot, energy, color, size in [
    ('Key', (-3.2, -4.6, 3.8), (1.05, 0, -0.62), 520, (1.0, 0.93, 0.82), 2.8),
    ('Fill', (3.6, -3.5, 2.5), (1.15, 0, 0.72), 220, (0.68, 0.84, 1.0), 3.4),
    ('Rim', (0.0, 3.8, 3.6), (1.0, 0, math.pi), 420, (1.0, 0.86, 0.64), 2.5),
]:
    ld = bpy.data.lights.new(name, type='AREA')
    ld.energy = energy
    ld.color = color
    ld.size = size
    lo = bpy.data.objects.new(name, ld)
    lo.location = loc
    lo.rotation_euler = rot
    bpy.context.collection.objects.link(lo)

cam_data = bpy.data.cameras.new('Cam')
cam_data.lens = 52
cam = bpy.data.objects.new('Cam', cam_data)
cam.location = (0.0, -5.6, 1.32)
cam.rotation_euler = (math.radians(88), 0.0, 0.0)
bpy.context.collection.objects.link(cam)
scene.camera = cam
scene.render.filepath = PREVIEW_PATH
bpy.ops.render.render(write_still=True)
print('PREVIEW DONE:', PREVIEW_PATH)
