"""Rig a painted creature in Blender. Profiles are joint positions as percentages
of the source bounding box, measured in the front, side and top projections.

blender -b --factory-startup --python-exit-code 1 --python tools/studio/rig_monster.py -- manticore in.glb out.glb
"""
import bpy
import heapq
import json
import os
import sys
from pathlib import Path
from mathutils import Vector

name, source, target = sys.argv[sys.argv.index('--') + 1:]
spec = json.loads(Path(__file__).with_name('monster_profiles.json').read_text())[name]
family = spec['body']
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(Path(source).resolve()))
parts = [part for part in bpy.context.scene.objects if part.type == 'MESH']
bpy.ops.object.select_all(action='DESELECT')
for part in parts:
    part.select_set(True)
bpy.context.view_layer.objects.active = parts[0]
if len(parts) > 1:
    bpy.ops.object.join()
obj = bpy.context.object
obj.name = name + '_skin'
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for old in list(bpy.data.objects):
    if old != obj:
        bpy.data.objects.remove(old, do_unlink=True)
mesh = obj.data
direction = -1 if spec.get('reverse') else 1
points = [(direction*v.co.x, v.co.z, -direction*v.co.y) for v in mesh.vertices]
low = [min(d) for d in zip(*points)]
span = [max(d)-a for a, d in zip(low, zip(*points))]
normalized = [[100*(coord-a)/b for coord,a,b in zip(pt,low,span)] for pt in points]
scale = [spec.get(k, s * spec['height']/span[1])/100 for k,s in zip(('width','height','length'), span)]
origin = spec.get('center', 50)


def local(p):
    x,y,z = p
    return Vector(((x-50)*scale[0], (origin-z)*scale[2], y*scale[1]))


rig_data = bpy.data.armatures.new(name+'_skeleton')
rig = bpy.data.objects.new('Creature', rig_data)
bpy.context.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='EDIT')
parents = {}
pivots = {}


def bone(key, parent, pivot):
    if len(pivot) == 2:
        pivot = [50, *pivot]
    b = rig_data.edit_bones.new(key)
    b.head = local(pivot)
    b.tail = b.head + Vector((0,0,.05))
    if parent:
        b.parent = rig_data.edit_bones[parent]
    b.roll = 0
    parents[key] = parent
    pivots[key] = pivot
    return key


def pair(key, parent, pos):
    for suffix, sign in [('L', 1), ('R', -1)]:
        bone(key+suffix, parent.replace('*', suffix), [50+pos[0]*sign, *pos[1:]])


def smooth(a, b, t):
    k = max(0, min(1, (t-a)/(b-a)))
    return k*k*(3-2*k)


def apply(weights, key, amount):
    if amount <= 0:
        return
    for part in weights:
        weights[part] *= 1-amount
    weights[key] = weights.get(key, 0) + amount


bone('rootbone', None, [0,origin])
bone('spine', 'rootbone', spec['spine'])
if 'neck' in spec:
    bone('neck','spine',spec['neck'])
bone('head', 'neck' if 'neck' in spec else 'spine', spec['head'])
if 'jaw' in spec:
    bone('jaw','head',spec['jaw'])
for i,pivot in enumerate(spec.get('tail', [])):
    bone('tail'+str(i), 'tail'+str(i-1) if i else 'spine', pivot)
if 'wing' in spec:
    pair('wing', 'spine', spec['wing'])
    pair('feather', 'wing*', spec['tip'])
if 'arms' in spec:
    for side, pos, parent in zip(('arm','elbow','hand'),spec['arms'],('spine','arm*','elbow*')):
        pair(side, parent, pos)
legs = spec.get('legs', [])
for i, chain in enumerate(legs):
    for joint, pos, parent in zip(('leg','knee','paw'),chain,('spine','leg'+str(i)+'*','knee'+str(i)+'*')):
        pair(joint+str(i),parent,pos)
if name == 'hydra':
    pair('neck', 'spine', [17,43,70])
    pair('snout','neck*',[23,68,77])
if name == 'mammoth':
    bone('trunk','head',[60,74])
    bone('trunkTip','trunk',[39,84])
if family == 'specter':
    pair('hem', 'spine', [15,42,49])
if name == 'mimic':
    bone('tongue','spine',[49,65])
if name == 'shark':
    pair('fin','spine',[17,27,64])
if name == 'toad':
    bone('throat','head',[37,75])
if name == 'slime':
    bone('base','rootbone',[8,50])
if name == 'beetle':
    pair('shell','spine',[8,67,54])
bpy.ops.object.mode_set(mode='OBJECT')
groups = {b.name:obj.vertex_groups.new(name=b.name) for b in rig_data.bones}


def quadruped(w,x,y,z,side):
    if name == 'mammoth':
        apply(w, 'head', smooth(47,65,z) * smooth(29,48,y) if z < 64 else smooth(55,69,z))
        trunk = smooth(71,81,z) * smooth(10,6,x)
        apply(w,'trunk',trunk*smooth(76,55,y))
        apply(w,'trunkTip',trunk*smooth(47,34,y))
    elif name == 'hydra':
        reach = smooth(37,53,y)
        split = smooth(7,14,x)
        apply(w,'head',reach*(1-split))
        apply(w,'neck'+side,reach*split)
        apply(w,'snout'+side,split*smooth(63,76,y))
    elif name == 'manticore':
        apply(w,'head',smooth(57,78,z)*smooth(22,39,y))
    elif name == 'toad':
        apply(w,'head',smooth(42,67,z)*smooth(32,54,y))
        apply(w,'throat',smooth(63,80,z)*smooth(63,42,y)*smooth(21,8,x))
    elif name == 'croc':
        apply(w,'head',smooth(69,83,z))
    for i,chain in enumerate(legs):
        hip,knee,paw = chain
        label = str(i)+side
        mid = (legs[0][0][2]+legs[1][0][2])/2
        zone = smooth(mid-6,mid+6,z) if not i else smooth(mid+6,mid-6,z)
        if name in ('mammoth','manticore'):
            zone *= smooth(1,hip[0]*0.79,x)
        if name == 'manticore':
            zone *= smooth(80,67,z)
        if name == 'mammoth':
            zone *= smooth(71,63,z)
        if name == 'croc':
            zone *= smooth(12,24,x)
        if name == 'hydra':
            zone *= smooth(8,20,x)
        if name == 'toad':
            zone *= smooth(5,14,x)
        influence = zone * smooth(hip[1]+6, hip[1]-9,y)
        apply(w,'leg'+label,influence)
        apply(w,'knee'+label,zone*smooth(knee[1]+6,knee[1]-6,y))
        apply(w,'paw'+label,zone*smooth(paw[1]+4,paw[1]-2,y))


def humanoid(w,x,y,z,side):
    apply(w,'head',smooth(spec['head'][0]-3,spec['head'][0]+7,y) * smooth(24,12,x))
    if family == 'specter':
        apply(w,'hem'+side,smooth(42,8,y))
    else:
        hip,knee,paw = legs[0]
        apply(w,'leg0'+side,smooth(hip[1]+7,hip[1]-7,y)*smooth(0,7,x))
        apply(w,'knee0'+side,smooth(knee[1]+6,knee[1]-6,y)*smooth(0,6,x))
        apply(w,'paw0'+side,smooth(paw[1]+4,paw[1]-2,y))



def flyer(w,x,y,z,side):
    hy,hz = spec['head']
    if 'neck' in spec:
        ny,nz = spec['neck']
        apply(w,'neck',smooth(nz-8,nz+4,z)*smooth(ny-8,ny+6,y))
    apply(w,'head',smooth(hz-9,hz+5,z)*smooth(hy-12,hy+2,y))
    if 'arms' in spec:
        shoulder,elbow,wrist = spec['arms']
        reach = smooth(65,75,z)*smooth(1,6,x)
        for key,p in zip(('arm','elbow','hand'),(shoulder,elbow,wrist)):
            apply(w,key+side,reach*smooth(p[1]+4,p[1]-5,y))
    for key,p in zip(('leg','knee','paw'),legs[0]):
        mask = smooth(67,58,z) if 'arms' in spec else 1
        apply(w,key+'0'+side,mask*smooth(p[1]+4,p[1]-5,y))


def arthropod(w,x,y,z,side):
    # Estimate the leg by proximity to each bent centreline. A simple
    # split along Z would assign the rear feet to their neighbours.
    def distance(chain):
        point = Vector((x,y,z))
        best = 1e6
        for a,b in zip(chain, chain[1:]):
            axis = Vector(b)-Vector(a)
            rel = point-Vector(a)
            t = max(0,min(1.25,rel.dot(axis)/axis.length_squared))
            best = min(best,(rel-axis*t).length_squared)
        return best
    i = min(range(len(legs)),key=lambda i:distance(legs[i]))
    hip,knee,paw = legs[i]
    label = str(i)+side
    mask = smooth(hip[0],hip[0]+10,x)
    if name == 'beetle':
        mask *= smooth(37,23,y)
        apply(w,'shell'+side,smooth(1,8,x)*smooth(44,63,y)*smooth(82,64,z))
    if name == 'scorpion':
        mask *= smooth(29,17,y)
    apply(w,'head',smooth(spec['head'][1]-3,spec['head'][1]+12,z)*smooth(20,9,x))
    apply(w,'leg'+label,mask)
    apply(w,'knee'+label,mask*smooth(knee[1]+4,knee[1]-9,y)*smooth(hip[0]+3,knee[0],x))
    apply(w,'paw'+label,mask*smooth(paw[1]+4,paw[1]-3,y))
    if 'arms' in spec:
        a,b,c = spec['arms']
        claw = smooth(a[0]-7,a[0]+5,x)*smooth(a[2]-4,b[2],z)
        apply(w,'arm'+side,claw)
        apply(w,'elbow'+side,claw*smooth(b[2]-5,b[2]+3,z))
        apply(w,'hand'+side,claw*smooth(c[2]-5,c[2]+3,z))


def influences(pt):
    u,y,z = pt
    x,side = abs(u-50), 'L' if u>=50 else 'R'
    w = {'spine':1.}
    if family == 'quadruped':
        quadruped(w,x,y,z,side)
    if family == 'flyer':
        flyer(w,x,y,z,side)
    if family == 'arthropod':
        arthropod(w,x,y,z,side)
    if name == 'cobra':
        apply(w,'rootbone',smooth(27,10,y))
        apply(w,'neck',smooth(40,65,y))
        apply(w,'head',smooth(45,69,z)*smooth(70,84,y))
    if name == 'serpent':
        apply(w,'neck',smooth(36,59,y))
        apply(w,'head',smooth(65,81,y))
    if name == 'slime':
        apply(w,'base',smooth(30,5,y))
        apply(w,'head',smooth(41,81,y))
    if name == 'mimic':
        # A rigid lid, the long upper teeth, and a flexible tongue. Leave
        # the lower jaw and the metal corners attached to the chest.
        apply(w,'head',smooth(47,54,y)*smooth(46+z*0.17,51+z*0.17,y))
        apply(w,'tongue',smooth(65,83,z)*smooth(58,47,y))
    if name == 'shark':
        apply(w,'head',smooth(59,79,z))
        apply(w,'fin'+side,smooth(15,27,x))
    if family in ('giant','specter'):
        humanoid(w,x,y,z,side)
    if 'jaw' in spec:
        _,jy,jz = pivots['jaw']
        apply(w,'jaw',smooth(jz-2,jz+8,z)*smooth(jy+1,jy-4,y)*smooth(jy-14,jy-9,y))
    if 'wing' in spec:
        wx,wy,wz = spec['wing']
        mask = smooth(wx-3,wx+6,x)
        if name == 'manticore':
            mask *= smooth(42,58,y)*smooth(64,53,z)
        if name in ('dragon','wyrm','drake'):
            mask *= smooth(32,47,y)
        apply(w,'wing'+side,mask)
        tx = spec['tip'][0]
        apply(w,'feather'+side,mask*smooth(tx-5,tx+6,x))
    if name == 'scorpion':
        tail = smooth(12,6,x)
        apply(w,'tail0',tail*smooth(25,13,z))
        apply(w,'tail1',tail*smooth(45,64,y))
        apply(w,'tail2',tail*smooth(71,86,y))
        apply(w,'tail3',tail*smooth(20,35,z)*smooth(65,76,y))
    elif name == 'manticore':
        apply(w,'tail0', smooth(28,16,z)*smooth(38,51,y)*smooth(14,6,x))
        apply(w,'tail1',smooth(69,81,y)*smooth(16,7,x)*smooth(49,29,z))
        apply(w,'tail2',smooth(17,26,z)*smooth(76,84,y)*smooth(43,35,z)*smooth(11,5,x))
    else:
        for i,(_y,tz) in enumerate(spec.get('tail', [])):
            weight = smooth(tz+6,tz-5,z)
            if name == 'serpent':
                weight *= smooth(48,27,y)*smooth(10,26,abs(u-50)) if i==0 else smooth(56,39,y)
            if name == 'croc':
                weight *= smooth(45,29,x)
            if 'wing' in spec:
                weight *= smooth(spec['wing'][0]+4,spec['wing'][0]-3,x)
                if name == 'bat':
                    weight *= smooth(6,2,x)
            apply(w,'tail'+str(i),weight)
    return w


weights = []
for i,pt in enumerate(normalized):
    weights.append(influences(pt))
    mesh.vertices[i].co = local(pt)
neighbors = [set() for _ in normalized]
for edge in mesh.edges:
    a,b = edge.vertices
    neighbors[a].add(b)
    neighbors[b].add(a)
# UV seams must have the same influences on both sides.
match = {}
for i, v in enumerate(mesh.vertices):
    key = tuple(round(n,5) for n in v.co)
    if key in match:
        neighbors[i].add(match[key])
        neighbors[match[key]].add(i)
    else:
        match[key] = i
def distance_from(seeds):
    # Walk the *surface*. The gap from the fingertips to the thigh can be
    # much smaller than the separation between vertices of the same hand.
    costs = [1e6] * len(normalized)
    pending = []
    for i in seeds:
        costs[i] = 0.
        heapq.heappush(pending, (0.,i))
    while pending:
        d,i = heapq.heappop(pending)
        if costs[i] < d:
            continue
        for other in neighbors[i]:
            length = (mesh.vertices[i].co - mesh.vertices[other].co).length
            if costs[other] > d + length:
                costs[other] = d + length
                heapq.heappush(pending, (d + length,other))
    return costs


if family in ('giant','specter'):
    a,b,c = spec['arms']
    core = distance_from(i for i,(u,y,z) in enumerate(normalized)
                         if abs(u-50)<a[0]-6 or y<c[1]-22 or y>a[1]+13)
    for sign,side in [(1,'L'),(-1,'R')]:
        arm = distance_from(i for i,(u,y,z) in enumerate(normalized)
                            if (u-50)*sign > b[0]-2 and c[1]-7<y<b[1]+4)
        for i,(u,y,z) in enumerate(normalized):
            x = (u-50)*sign
            if x < 3:
                continue
            if core[i] == arm[i] == 1e6:
                mix = smooth(23,34,x)*smooth(c[1]-21,c[1]-13,y)
            else:
                radius = spec['height']*0.115
                mix = smooth(-radius,radius,core[i]-arm[i])
            if not mix:
                continue
            limb = {'arm'+side:1.}
            apply(limb,'elbow'+side,smooth(b[1]+7,b[1]-7,y))
            apply(limb,'hand'+side,smooth(c[1]+5,c[1]-5,y))
            weights[i] = {k:v*(1-mix) for k,v in weights[i].items()}
            weights[i].update({k:v*mix for k,v in limb.items()})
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
    export_vertex_color='NONE',
    export_texcoords=True, export_normals=True, export_materials='EXPORT',
    export_image_format='WEBP', export_image_quality=90)
print('Rigged', name, len(rig_data.bones), 'bones,', len(mesh.polygons),'triangles')
