"""Rig a painted quadruped for Eichenwacht. Run with Blender 4.5 in background.

  blender -b --python rig_beast.py -- pinto raw.glb rigged.glb

The landmarks in beast_profiles.json are measured on the source mesh in side
view. Pairs are longitudinal position from the tail, height from the ground
(both as percentages of the bounding box). X is the transverse axis. All
bones point up in the bind pose, with local axes matching the game world.
"""
import json
import os
import sys
import bpy
from mathutils import Vector

name, source, target = sys.argv[sys.argv.index('--') + 1:]
with open(os.path.join(os.path.dirname(__file__), 'beast_profiles.json')) as handle:
    profile = json.load(handle)[name]
horse = name in ('pinto', 'dun', 'frostmare')

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.abspath(source))
parts = [obj for obj in bpy.context.scene.objects if obj.type == 'MESH']
bpy.ops.object.select_all(action='DESELECT')
for part in parts:
    part.select_set(True)
bpy.context.view_layer.objects.active = parts[0]
if len(parts) > 1:
    bpy.ops.object.join()
obj = bpy.context.object
obj.name = name + '_coat'
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for old in list(bpy.data.objects):
    if old != obj:
        bpy.data.objects.remove(old, do_unlink=True)
mesh = obj.data
for v in mesh.vertices:
    if profile.get('reverse'):
        v.co.x *= -1
        v.co.y *= -1
# Work in game coordinates until the last step of the export.
def game(v):
    return Vector((v.x, v.z, -v.y))


def blender(v):
    return Vector((v[0], -v[2], v[1]))


def smooth(a, b, x):
    u = min(1., max(0., (x-a)/(b-a)))
    return u*u*(3-2*u)


def median(values, fraction=.5):
    return sorted(values)[int((len(values)-1)*fraction)]


positions = [game(v.co) for v in mesh.vertices]
mins = [min(d) for d in zip(*positions)]
size = [max(d)-a for a, d in zip(mins, zip(*positions))]
pts = [[(t - a) * 100 / b for t, a, b in zip(p, mins, size)] for p in positions]
front, rear = profile['front'], profile['rear']
origin = profile.get('center', (front[0][0]+rear[0][0])/2)
back = max(y for x, y, z in pts if abs(z-origin)<2.5 and abs(x-50)<23)
scale = profile['height']/100 if not horse else 1.65/back
length = profile['length']/100
width = profile.get('width', size[0]/size[1]*scale*100)/100
legs = {}
for is_front, data in ((True, front), (False, rear)):
    (hip_z, hip_y), (knee_z, knee_y), (ankle_z, ankle_y) = data
    for side in ('L', 'R'):
        suffix = ('F' if is_front else 'B')+side
        # The near and far hooves can be a few cm apart along the profile.
        samples = [(x,y,z) for x,y,z in pts if (x>50)==(side=='L') and
                   y < ankle_y+2 and abs(z-ankle_z)<profile.get('reach',10)]
        if len(samples) < 3:
            raise ValueError(f'No paw {suffix} at {ankle_z}')
        ground = min(p[1] for p in samples)
        center_x = median([x for x,y,z in samples])
        center_z = median([z for x,y,z in samples if y>ground+1] or [z for x,y,z in samples])
        shift = max(-6, min(6, center_z-ankle_z))
        legs[suffix] = (center_x, hip_z, hip_y, knee_z+shift*.5, knee_y, ankle_z+shift, ankle_y, ground)
        print('Paw', suffix, 'xz', round(center_x,1), round(center_z,1), 'sole', round(ground,2))
print('Body', name, 'length/height/width', length*100, scale*100, width*100, 'back', back)

# Keep the rest matrices simple for the procedural gait and the reins.
rig_data = bpy.data.armatures.new(name+'_skeleton')
rig = bpy.data.objects.new('BeastRig', rig_data)
bpy.context.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='EDIT')


def bone(label, parent, center, x=50):
    b = rig_data.edit_bones.new(label)
    z, y = center
    b.head = blender(((x-50)*width, y*scale, (z-origin)*length))
    b.tail = b.head + Vector((0,0,.05))
    if parent:
        b.parent = rig_data.edit_bones[parent]
    b.roll = 0


bone('rootbone', None, (origin,0))
bone('spine', 'rootbone', (origin, profile.get('spine',back*.73)))
bone('neck', 'spine', profile['neck'])
bone('head', 'neck', profile['head'])
bone('jaw', 'head', profile['jaw'])
bone('mane', 'neck', profile['mane'])
for side, sign in [('L', 1), ('R', -1)]:
    bone('ear'+side, 'head', profile['ears'], 50+profile.get('earX',13)*sign)
bone('tail', 'spine', profile['tail'])
bone('tailTip', 'tail', profile['tip'])
for suffix, (x, hz, hy, kz, ky, az, ay, _) in legs.items():
    bone('upper'+suffix, 'spine', (hz,hy),x)
    bone('lower'+suffix, 'upper'+suffix, (kz,ky),x)
    bone('paw'+suffix, 'lower'+suffix, (az,ay),x)
bpy.ops.object.mode_set(mode='OBJECT')
groups = {b.name:obj.vertex_groups.new(name=b.name) for b in rig_data.bones}

# Smoothly transfer influence between adjoining joints. Use geometry in
# profile space for the neck, haunches and the four independent legs. A
# second pass across edges softens the transition across the coat.
def ramp(a, b, point):
    vx, vy = (b[0]-a[0])*length, (b[1]-a[1])*scale
    return ((point[0]-a[0])*length*vx+(point[1]-a[1])*scale*vy)/max(.000001, vx*vx+vy*vy)


def lower_parts():
    # A hanging tail often crosses a rear leg in projection. Below the
    # belly, classify connected surfaces instead of guessing from a box.
    limit = profile.get('split', profile.get('belly', 40)-2)
    parent = list(range(len(pts)))

    def island(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    seams = {}
    for i, v in enumerate(mesh.vertices):
        key = tuple(round(n,5) for n in v.co)
        if key in seams:
            parent[i] = seams[key]
        else:
            seams[key] = i
    for edge in mesh.edges:
        i,j = edge.vertices
        if max(pts[i][1],pts[j][1]) < limit:
            parent[island(i)] = island(j)
    pieces = {}
    for i,p in enumerate(pts):
        if p[1] < limit:
            pieces.setdefault(island(i), []).append(i)
    parts = {}
    for indices in pieces.values():
        if len(indices)<8:
            continue
        region = [pts[i] for i in indices]
        low = min(p[1] for p in region)
        z = median([p[2] for p in region])
        if low>6 and z<profile['tail'][0]+1:
            label = 'tail'
        elif low<6:
            label = 'leg'
        else:
            continue
        for i in indices:
            parts[i] = label
    return parts


def side_weights(x,y,z,part):
    side = 'L' if x > 50 else 'R'
    is_front = z>origin
    suffix = ('F' if is_front else 'B')+side
    cx,hz,hy,kz,ky,az,ay,ground = legs[suffix]
    t, tip, neck, head = [profile[k] for k in ('tail','tip','neck','head')]
    weights = {'spine':1.}
    def layer(key, f):
        if f <= 0:
            return
        for k in weights:
            weights[k] *= 1-f
        weights[key] = weights.get(key,0.)+f

    # The limb is rigid at the sole. The shoulder cap fades into the ribcage.
    start = profile.get('belly', min(front[0][1],rear[0][1])*.63)
    girth = smooth(6,23,abs(x-50))
    limb = smooth(hy+6, start-7 + 4*girth, y)
    span = profile.get('span', 12)
    limb *= smooth(span+6,span-3,abs(z-hz)) if y>ky else 1
    if horse:
        # The long barrel between the two shoulders follows the spine.
        limb *= 1-smooth(24,43,y)*smooth(20,9,abs(z-origin))
    else:
        # A continuous strip on the underside prevents the torso following
        # two opposite legs as they pass each other, especially on the bear.
        extent = (front[0][0]-rear[0][0])*.5
        limb *= 1-smooth(start-12,start+1,y)*smooth(extent*.84,extent*.29,abs(z-origin))
    limb *= 1.-smooth(ky+3,hy+2,y)*(1-girth)*.8
    layer('upper'+suffix,limb)
    layer('lower'+suffix, smooth(ky+5,ky-4,y))
    joint = 4.2 if name=='bear' else 2.6
    layer('paw'+suffix, smooth(ay+joint,ay-joint,y))

    if not is_front:
        # Keep the long hanging tail separate from the hocks. More lateral
        # vertices that belong to a hind limb stay attached to that limb.
        along = ramp(t, tip, (z,y))
        if 'tailEdge' in profile:
            edge = profile['tailEdge']
            center = smooth(12,7,abs(x-50)) if name=='cow' else smooth(27,14,abs(x-50))
            tail = smooth(edge+2,edge-1.6,z)*center*smooth(t[1]+4,t[1]-7,y)
        else:
            tail = smooth(t[0]+2,t[0]-5,z)
            if 'tailFloor' in profile:
                tail *= smooth(profile['tailFloor']-3,profile['tailFloor']+3,y)
        if part is not None:
            tail = 1. if part=='tail' else 0.
        layer('tail',tail)
        layer('tailTip',tail*smooth(.65,1.35,along))
    else:
        u = ramp(neck,head,(z,y))
        head_blend = max(smooth(.59,1.02,u), smooth(head[0]-6, head[0]+1, z))
        neck_blend = max(smooth(-.21,.34,u),smooth(neck[0]-4,neck[0]+10,z))
        neck_blend *= smooth(profile.get('chin',start)-8,profile.get('chin',start)+1,y)
        cap = smooth(neck[0]-13,neck[0]+4,z)
        if 'crest' in profile:
            cap = max(cap,smooth(profile['crest']-6,profile['crest'],y))
        layer('neck',neck_blend*cap)
        if horse or name in ('boar','bear','wolf','stag'):
            crest = smooth(neck[1]+5,neck[1]+15,y)*smooth(.45,.1,abs((x-50)/50))
            layer('mane',crest*cap*neck_blend*(1-head_blend))
        layer('head',head_blend*neck_blend*cap)
        jaw_z,jaw_y=profile['jaw']
        layer('jaw',smooth(jaw_z-1,jaw_z+7,z)*smooth(jaw_y+1,jaw_y-5,y)*neck_blend)
        ear_z,ear_y=profile['ears']
        layer('ear'+side, smooth(ear_y-1, ear_y+5,y)*smooth(14,6,abs(z-ear_z))
              * smooth(0,8,abs(x-50)) * (0 if name=='stag' else 1))
    # The upper tines sweep back over the shoulders but stay rigidly
    # attached to the skull through every head turn.
    if name == 'stag':
        layer('head',smooth(65,72,y))
    # Lift each foot onto the same ground plane without tilting the body.
    offset = ground*smooth(ky,ay,y) if weights.get('tailTip',0)<.1 else 0
    return {k:v for k,v in weights.items() if v>1e-6}, offset


neighbors = [set() for _ in pts]
for edge in mesh.edges:
    a,b = edge.vertices
    neighbors[a].add(b)
    neighbors[b].add(a)
lower = lower_parts()
weights = []
for i,(x,y,z) in enumerate(pts):
    influences,offset = side_weights(x,y,z,lower.get(i))
    weights.append(influences)
    mesh.vertices[i].co = blender(((x-50)*width, max(0,y-offset)*scale, (z-origin)*length))

# UV seams must have the same influences on both sides.
match = {}
for i, v in enumerate(mesh.vertices):
    key = tuple(round(n,5) for n in v.co)
    if key in match:
        neighbors[i].add(match[key])
        neighbors[match[key]].add(i)
    else:
        match[key] = i
for _ in range(3):
    previous = weights
    weights = []
    for i,adj in enumerate(neighbors):
        combined = dict(previous[i])
        for j in adj:
            for k,value in previous[j].items():
                combined[k] = combined.get(k,0) + value/len(adj)
        weights.append({k:v*.5 for k,v in combined.items() if v>1e-5})
for i,vs in enumerate(weights):
    key = tuple(round(n,5) for n in mesh.vertices[i].co)
    best = sorted(weights[match[key]].items(),key=lambda item:-item[1])[:4]
    total = sum(v for k,v in best)
    for k,v in best:
        groups[k].add([i],v/total,'REPLACE')
mesh.update()
if name == 'dun':
    # Neutralize the blue cast on the dark keratin and muzzle. The coat is
    # unchanged. COLOR_0 is part of the GLB and uses linear RGB multipliers.
    for existing in list(mesh.color_attributes):
        mesh.color_attributes.remove(existing)
    tint = mesh.color_attributes.new(name='BayPoints', type='BYTE_COLOR', domain='POINT')
    for i,(_,y,z) in enumerate(pts):
        amt = max(smooth(8,3,y), smooth(88,96,z), smooth(78,88,z)*smooth(85,94,y))
        tint.data[i].color = (1, 1-.17*amt, 1-.64*amt, 1)
    mesh.color_attributes.active_color = tint
obj.parent = rig
obj.modifiers.new('Skin', 'ARMATURE').object = rig
for poly in mesh.polygons:
    poly.use_smooth = True
for mat in obj.data.materials:
    mat.use_backface_culling = False
    if mat.use_nodes:
        bsdf = mat.node_tree.nodes.get('Principled BSDF')
        if bsdf:
            bsdf.inputs['Roughness'].default_value = .83
            bsdf.inputs['Metallic'].default_value = 0
for img in bpy.data.images:
    if max(img.size)>1024:
        img.scale(1024,1024)
        img.pack()
os.makedirs(os.path.dirname(os.path.abspath(target)), exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=os.path.abspath(target), export_format='GLB', export_yup=True,
    export_apply=False, export_skins=True, export_all_influences=False,
    export_vertex_color='ACTIVE' if name == 'dun' else 'NONE',
    export_texcoords=True, export_normals=True, export_materials='EXPORT',
    export_image_format='WEBP', export_image_quality=90)
print('Rigged', name, len(rig_data.bones), 'bones,', len(mesh.polygons),'triangles')
