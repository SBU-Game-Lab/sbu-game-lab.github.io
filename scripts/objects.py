import os,bpy,math,bmesh
from math import *
from mathutils import Vector
from pathlib import Path
if not bpy.app.background:
    raise RuntimeError("Run as a separate background job in Blender.")
w=Path(__file__).resolve().parent/'rendered'
w.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES';sc.cycles.samples=int(os.getenv("SAMPLES",28));sc.cycles.max_bounces=3;sc.cycles.use_denoising=False;sc.render.film_transparent=True
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA'
sc.render.resolution_percentage=100
def mat(key,color,rough=.39,metal=0,emit=0):
    m=bpy.data.materials.new(key);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF');c=[(int(color[i:i+2],16)/255)**2.2 for i in [0,2,4]]+[1]
    p.inputs['Base Color'].default_value=c;p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    if emit:p.inputs['Emission Color'].default_value=c;p.inputs['Emission Strength'].default_value=emit
    return m
purple=mat('lilac','a780f1',.32,.13);violet=mat('purple','7350ba',.4,.15);edge=mat('underside','60429a',.35,.17);plum=mat('joints','30254d',.5)
dark=mat('ebony','181829',.29,.21);coal=mat('rim','27253c',.4,.23);rubber=mat('rubber','25243a',.53,.1)
black=mat('black','100d19',.48);gloss=mat('nylon','16162a',.19,.25);screen=mat('OLED','16162e',.26,.41);glass=mat('glass','161427',.25,.25)
mauve=mat('orchid','985cf7',.3,.24)
white=mat('white','ded6ff',.27)
led=mat('light','b8e3ff',.28,0,1.3); lil=mat('lilac glow','c697ff',.4,0,.68)
pink=mat('rose','e86fae',.29,.06,.24);mint=mat('mint','74efda',.3,0,.18);gold=mat('gold','ffbe58',.31,0,.28)
def mount(o,m,bev=0,seg=4):
    o.parent=pivot;o.data.materials.append(m)
    if bev:
        b=o.modifiers.new('Edges','BEVEL');b.width=bev;b.segments=seg;b.harden_normals=True
    for f in o.data.polygons:f.use_smooth=True
    o.modifiers.new('N','WEIGHTED_NORMAL').keep_sharp=True
    return o
def cube(pos,dims,m,bev=.025):
    bpy.ops.mesh.primitive_cube_add(size=1,location=pos);o=bpy.context.object;o.dimensions=dims
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return mount(o,m,bev,6)
def disk(x,y,z,r,h,m,b=.018):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=r,depth=h,location=(x,y,z))
    return mount(bpy.context.object,m,b)
def ring(x,y,z,r,r2,m):
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=r2,major_segments=64,minor_segments=10,location=(x,y,z))
    return mount(bpy.context.object,m)
def cut(poly,z,d,m,b=.02):
    n=len(poly);vs=[(x,y,h) for h in [z-d/2,z+d/2] for x,y in poly]
    faces=[list(range(n)),list(range(n,n*2))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    mesh=bpy.data.meshes.new('solid');mesh.from_pydata(vs,[],faces);mesh.update()
    bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
    o=bpy.data.objects.new('part',mesh);sc.collection.objects.link(o)
    return mount(o,m,b,5)
def rect(x,y,z,sx,sy,d,r,m,b=.02):
    pts=[]
    for a in range(4):
        for i in range(11):
            angle=pi*.5*(a+i/10)
            pts.append((x+(1 if a in (0,3) else -1)*(sx*.5-r)+r*cos(angle),y+(1 if a<2 else -1)*(sy*.5-r)+r*sin(angle)))
    return cut(pts,z,d,m,b)
def plus(x,y,z,r,d,col,b=.028):
    poly=[(-1,3),(1,3),(1,1),(3,1),(3,-1),(1,-1),(1,-3),(-1,-3),(-1,-1),(-3,-1),(-3,1),(-1,1)]
    return cut([(x+r*xx/3,y+r*yy/3) for xx,yy in poly],z,d,col,b)
def pad(x,y,z,r):
    disk(x,y,z,r*1.14,.017,plum);ring(x,y,z+.01,r*1.11,.017,edge)
    plus(x,y,z+.079,r,.158,rubber,.033)
    disk(x,y,z+.155,r*.18,.01,dark,.003)
    for i in range(4):
        t=i*pi/2
        cut([(x+r*(j*cos(t)-k*sin(t)),y+r*(j*sin(t)+k*cos(t))) for j,k in [(.79,0),(.62,.117),(.62,-.117)]],z+.159,.005,coal,.002)
def text(s,x,y,z,size,c):
    data=bpy.data.curves.new('key','FONT');data.body=s;data.size=size;data.align_x='CENTER';data.align_y='CENTER';data.extrude=.002;data.offset=.002
    o=bpy.data.objects.new('letter',data);sc.collection.objects.link(o);o.parent=pivot;o.location=(x,y,z);data.materials.append(c)
def stick(x,y):
    disk(x,y,.294,.311,.024,plum);ring(x,y,.317,.302,.027,violet)
    disk(x,y,.333,.269,.094,dark,.043)
    disk(x,y,.42,.172,.181,gloss,.036);disk(x,y,.53,.259,.126,rubber,.044)
    ring(x,y,.58,.208,.023,coal);disk(x,y,.587,.192,.019,dark,.01)
def gamepad():
    # Shell is a loft of flowing profiles. Shoulder keys follow the top edge.
    c=[(0,.745),(.386,.76),(.819,.829),(1.087,.81),(1.295,.718),(1.457,.522),(1.592,.15),(1.72,-.417),(1.752,-.822),(1.69,-1.052),(1.56,-1.17),(1.39,-1.18),(1.24,-1.115),(1.065,-.91),(.843,-.587),(.67,-.481),(.432,-.498),(.25,-.467),(0,-.424)]
    c=c+[(-x,y) for x,y in c[-2:0:-1]]
    for step in range(2):
        c=[(p[0]*t+q[0]*(1-t),p[1]*t+q[1]*(1-t)) for p,q in zip(c,c[1:]+c[:1]) for t in [.75,.25]]
    n=len(c);levels=[(.78,-.392),(.896,-.355),(.958,-.254),(.993,-.128),(.996,-.074),(.997,-.046),(1,-.027),(1,.061),(.979,.189),(.94,.264),(.9,.292)]
    vs=[(x*f,y*f,z) for f,z in levels for x,y in c]
    faces=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(levels)-1) for i in range(n)]
    faces.extend([list(range(n)),list(range(len(vs)-n,len(vs)))])
    mesh=bpy.data.meshes.new('shell');mesh.from_pydata(vs,[],faces)
    bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
    o=bpy.data.objects.new('shell',mesh);sc.collection.objects.link(o);o.parent=pivot
    for m in [purple,violet,plum,edge]:mesh.materials.append(m)
    for i,f in enumerate(mesh.polygons):
        f.use_smooth=i<len(faces)-2
        f.material_index=[3,3,1,1,2,1,0,0,0,0,3,0][i//n] if i<len(faces)-2 else (0 if i==len(faces)-1 else 3)
    for s in [-1,1]:
        k=cube((s*.951,.805,-.04),(.736,.211,.292),coal,.085);k.rotation_euler.z=-s*.108
        k=cube((s*.939,.848,-.196),(.672,.205,.211),dark,.07);k.rotation_euler.z=-s*.106
        stick(s*.494,-.203)
        rect(s*.347,.451,.319,.201,.083,.061,.041,coal,.013)
    pad(-1.025,.235,.295,.333)
    for i,(l,col) in enumerate([('A',mint),('B',pink),('Y',gold),('X',led)]):
        a=pi*.5*(i-1);x=.976+.267*cos(a);y=.202+.267*sin(a)
        disk(x,y,.303,.151,.02,edge);disk(x,y,.366,.132,.133,dark,.033);text(l,x,y,.435,.147,col)
    disk(0,.292,.31,.149,.034,violet)
    disk(0,.292,.338,.126,.055,coal)
    # Mini pixel glyph
    alien(0,.295,.37,.014,lil)
    for s in [-1,0,1]:disk(s*.062,-.026,.298,.012,.009,led if not s else edge,.001)
def alien(x,y,z,s,col,mode=0):
    rows=['  #     #  ','   #   #   ','  #######  ',' ######### ','###  #  ###','###########','# ####### #','# #     # #','   ## ##   ']
    if mode==1:rows=[' ##    ## ','####  ####','##########','##########',' ######## ','  ######  ','   ####   ','    ##    ']
    for j,row in enumerate(rows):
        for i,l in enumerate(row):
            if l=='#':cube((x+s*(i-(len(row)-1)/2),y+s*((len(rows)-1)/2-j),z),(s*.99,s*.99,.005),col,0)
def pocket(mode=0):
    rect(0,0,-.147,2.1,3.38,.35,.258,edge,.076)
    rect(0,0,-.019,2.09,3.37,.067,.25,plum,.01)
    rect(0,0,.104,2.11,3.397,.24,.247,white,.081)
    rect(0,.68,.229,1.831,1.645,.052,.171,dark,.014)
    rect(0,.687,.259,1.565,1.287,.017,.041,glass,.007)
    rect(0,.714,.271,1.512,1.209,.011,.033,screen,.004)
    alien(0,.736,.28,.08,lil if mode==0 else pink,mode)
    disk(-.845,.701,.26,.024,.01,mint,.003)
    text('S B U   /   G A M E   L A B',0,-.05,.259,.069,white)
    pad(-.539,-.639,.226,.312)
    for i in [-1,1]:
        x=.55+.197*i;y=-.628+.091*i
        disk(x,y,.227,.198,.021,plum);disk(x,y,.296,.166,.14,violet,.036)
        text('A' if i==1 else 'B',x,y,.367,.12,white)
    for s in [-1,1]:
        k=rect(s*.129,-1.174,.243,.223,.071,.061,.033,rubber,.01)
        k.rotation_euler.z=.33
    for i in range(5):
        k=rect(0,0,.228,.045,.268,.019,.022,plum,.007)
        k.rotation_euler.z=.423;k.location.x=.482+.104*i;k.location.y=-1.375+.043*i
def heart():
    col=mat('heart','fc446b',.24,.23)
    poly=[(-5,3),(-4,3),(-4,4),(-1,4),(-1,3),(1,3),(1,4),(4,4),(4,3),(5,3),(5,0),(4,0),(4,-1),(3,-1),(3,-2),(2,-2),(2,-3),(1,-3),(1,-4),(-1,-4),(-1,-3),(-2,-3),(-2,-2),(-3,-2),(-3,-1),(-4,-1),(-4,0),(-5,0)]
    cut([(x*.31,y*.31) for x,y in poly],0,.635,col,.082)
    cube((-.914,.75,.313),(.256,.226,.039),white,.023)
    cube((-1.174,.465,.313),(.243,.25,.039),white,.024)
def cross():plus(0,0,0,1.5,.822,mauve,.128)
def light(loc,energy,size,color):
    b=bpy.data.lights.new('Softbox','AREA');b.energy=energy;b.shape='DISK';b.size=size;b.color=color
    o=bpy.data.objects.new('Lamp',b);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler()
light((-3.5,4.7,5.6),568,4.2,(1,.91,.98));light((3,1,4),220,4,(.62,.65,1));light((3.5,-2,-1),335,3,(.56,.31,1));light((-3,-2,1),150,2,(.85,.64,1))
sc.world=bpy.data.worlds.new('Studio');sc.world.color=(.135,.112,.166)
cam=bpy.data.cameras.new('lens');cam.type='ORTHO'
co=bpy.data.objects.new('Camera',cam);sc.collection.objects.link(co);co.location=(0,0,8);sc.camera=co
for name,func,scale,rot,size in [('pad',gamepad,4.17,(-21,-27,-24),704),('pocket',pocket,4.2,(-15,28,21),652),('heart',heart,4.13,(-18,-31,17),236),('cross',cross,3.74,(-18,34,-23),232)]:
    if name not in os.getenv('PART','pad pocket heart cross'):continue
    pivot=bpy.data.objects.new(name,None);sc.collection.objects.link(pivot);func()
    cam.ortho_scale=scale;sc.render.resolution_x=size;sc.render.resolution_y=size
    for j in map(int,os.getenv('POSES','0,1,-1,2,-2').split(',')):
        if j and size<400:continue
        pivot.rotation_euler=[radians(x) for x in (rot[0]-j*1.5,rot[1]+13*j,rot[2]-j*1.5)]
        sc.render.filepath=str(w/(name+str(j)+'.png'));bpy.ops.render.render(write_still=True)
    for obj in list(pivot.children):bpy.data.objects.remove(obj,do_unlink=True)
