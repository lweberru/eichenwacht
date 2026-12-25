"""blender -b -t 4 --factory-startup --python tools/hirsch/brauerei.py"""
import bpy

from math import sin, cos, pi
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
out = Path(__file__).resolve().parents[2] / 'client' / 'hirsch'
# One mesh per material, with baked occlusion rings on the boiler.
def material(label, rgb, metal=0, rough=.42):
    m = bpy.data.materials.new(label)
    m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*rgb, 1)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    return m

copper = material('Kupfer', (.68,.215,.075),.78,.27)
gold = material('Messing', (.91,.55,.18),.82,.25)
iron = material('Eisen', (.09,.048,.027),.57)
oak = material('Mooreiche', (.105,.041,.018))
antler = material('Schnitzerei', (.48,.235,.082),.14)
cream = material('Elfenbein', (.9,.74,.49))
parts = {}

def add(mesh,mat):
    parts.setdefault(mat,[]).append(mesh)
    mesh.data.materials.append(mat)
    for f in mesh.data.polygons:
        f.use_smooth=True

def sphere(p,r,m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=8 if r==.034 else 16,ring_count=5 if r==.034 else 10,location=p)
    obj=bpy.context.object
    obj.scale=r if isinstance(r,tuple) else (r,r,r)
    add(obj,m)
def lathe(rows,m,x=0,y=0):
    pts=[]; faces=[]
    n=48
    for i,(z,r) in enumerate(rows):
        for j in range(n):
            a=2*pi*j/n
            pts.append((x+r*cos(a),y+r*sin(a),z))
            if i:
                a=(i-1)*n+j
                b=(i-1)*n+(j+1)%n
                faces.append((a,b,b+n,a+n))
    data=bpy.data.meshes.new(m.name)
    data.from_pydata(pts,[],faces)
    # Per-corner coordinates keep the last quad from stretching over the seam.
    uv=data.uv_layers.new(name='UVMap')
    turns=4 if max(r for z,r in rows) > .5 else 1
    for face in data.polygons:
        row,j=divmod(face.index,n)
        for k,(du,dv) in enumerate([(0,0),(1,0),(1,1),(0,1)]):
            uv.data[face.loop_start+k].uv=((j+du)*turns/n,rows[row+dv][0]*.78)
    obj=bpy.data.objects.new(m.name,data)
    bpy.context.collection.objects.link(obj)
    add(obj,m)
def branch(points,mat):
    for (x,y,z,r),(u,v,w,s) in zip(points,points[1:]):
        a,b=Vector((x,y,z)),Vector((u,v,w))
        bpy.ops.mesh.primitive_cone_add(vertices=10,radius1=r,radius2=s,depth=(b-a).length,location=(a+b)/2)
        obj=bpy.context.object
        obj.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler()
        add(obj,mat)
        sphere(a,r,mat)

def save(file):
    for m,objs in parts.items():
        bpy.ops.object.select_all(action='DESELECT')
        for obj in objs: obj.select_set(True)
        bpy.context.view_layer.objects.active=objs[0]
        bpy.ops.object.join()
        ob=objs[0]
        ob.name=m.name
        # Consolidate duplicate slots after joining.
        ob.data.materials.clear()
        ob.data.materials.append(m)
        for f in ob.data.polygons: f.material_index=0
    bpy.ops.export_scene.gltf(filepath=str(out/file), export_format='GLB', export_yup=True,export_animations=False)
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()
    parts.clear()

lathe([(0,1.08),(.2,1.08),(.25,1.18),(.4,1.18),(.47,1.1),(1.96,1.1),(2.02,1.15),
       (2.12,1.15),(2.2,1.1),(2.43,1.05),(2.63,.93),(2.82,.71),(2.92,.47),(3.06,.28),
       (3.2,.22),(4.29,.22),(4.33,.23),(4.6,.23),(4.64,.18),(5.9,.18)],copper)
for z,r in [(.42,1.12),(1.1,1.1),(2.06,1.15),(2.24,1.1),(2.89,.57),(3.23,.22),(4.2,.22),(4.52,.23),(5.7,.18)]:
    lathe([(z-.058,r-.01),(z-.05,r+.04),(z+.05,r+.04),(z+.057,r-.01)],iron)
    lathe([(z-.025,r+.032),(z-.02,r+.054),(z+.02,r+.054),(z+.025,r+.032)],gold)
    if r>1:
        for i in range(24):
            a=i*pi/12
            sphere(((r+.05)*cos(a),(r+.05)*sin(a),z),.034,gold)
for s in [-1,1]:
    branch([(s*.2,0,3.54,.085),(s*1.13,0,3.54,.085),(s*1.37,0,3.32,.085),(s*1.37,0,1.56,.085),(s,0,1.56,.085)],copper)
    for z in [1.73,2.1,3.14]:
        lathe([(z-.052,.075),(z-.046,.123),(z+.046,.123),(z+.052,.075)],gold,s*1.37)
sphere((0,-1.08,1.56),(.34,.1,.34),iron)
sphere((0,-1.11,1.56),(.30,.1,.30),gold)
sphere((0,-1.16,1.56),(.245,.063,.245),cream)
for i in range(-5,6):
    a=i*.39
    sphere((.192*sin(a),-1.209,1.56+.192*cos(a)),.013,iron)
branch([(0,-1.229,1.56,.022),(.096,-1.229,1.7,.008)],iron)
save('sudkessel.glb')

# Faceted oak carving in relief. Local centre at the stag's eyes.
sphere((0,0,-.18),(.6,.11,.73),oak)
sphere((0,-.15,-.38),(.23,.18,.43),antler)
sphere((0,-.27,-.04),(.213,.228,.315),antler)
sphere((0,-.443,-.232),(.129,.203,.203),antler)
sphere((0,-.603,-.27),(.097,.05,.058),iron)
for s in [-1,1]:
    sphere((s*.131,-.45,.016),.031,iron)
    branch([(s*.135,-.246,.05,.058),(s*.307,-.272,.173,.086),(s*.445,-.228,.246,.004)],antler)
    branch([(s*.208,-.338,.093,.017),(s*.307,-.344,.173,.044),(s*.41,-.27,.231,.002)],oak)
    for path in [
        [(.103,.14,.065),(.225,.357,.053),(.49,.471,.044),(.764,.666,.032),(.925,.931,.003)],
        [(.226,.355,.043),(.273,.605,.028),(.208,.76,.002)],
        [(.43,.438,.038),(.544,.695,.026),(.53,.86,.002)],
        [(.7,.615,.027),(.958,.66,.018),(1.14,.832,.002)],
        [(.745,.646,.028),(.72,.884,.018),(.794,1.086,.002)]]:
        branch([(s*x,-.23-.05*sin(5*z),z,r) for x,z,r in path],cream)
save('hirsch.glb')
