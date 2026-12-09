from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from math import sin,cos,radians
OUT=Path('previews');OUT.mkdir(exist_ok=True)
bold='/System/Library/Fonts/Supplemental/Arial Bold.ttf'
regular='/System/Library/Fonts/Supplemental/Arial.ttf'
def font(size,b=True): return ImageFont.truetype(bold if b else regular,size)
cards={
'playbook':('SOFTBALL','PLAYBOOK','ALL SEVEN GUIDES','#ffd166',None),
'hitting':('HITTING','PLAYBOOK','OFFENSE','#ffc976',(854,468)),
'catching':('CATCHING','PLAYBOOK','BEHIND THE PLATE','#f0a9c9',(854,494)),
'first-base':('FIRST BASE','PLAYBOOK','INFIELD','#ffc76e',(983,334)),
'second-base':('SECOND BASE','PLAYBOOK','INFIELD','#a8edc9',(919,265)),
'third-base':('THIRD BASE','PLAYBOOK','INFIELD','#ffab94',(725,334)),
'shortstop':('SHORTSTOP','PLAYBOOK','INFIELD','#55e1c8',(784,265)),
'outfield':('OUTFIELD','PLAYBOOK','LEFT · CENTER · RIGHT','#acd0ff',(855,200))
}
def tint(c,n):return tuple(int(c[i:i+2],16) for i in (1,3,5))
def draw_ball(d,x,y,r,fill):
 d.ellipse((x-r,y-r,x+r,y+r),fill=fill,outline='#fff4d3',width=max(1,r//15))
 for sign in (-1,1):
  pts=[]
  for i in range(21):
   q=(i-10)/10
   pts.append((x+sign*r*(.40+.26*q*q),y+q*r*.76))
  d.line(pts,fill='#874944',width=max(1,r//16),joint='curve')
  for i in range(2,20,3):
   a,b=pts[i]; sz=r*.10; d.line((a-sz,b-sz/2,a+sz,b+sz/2),fill='#874944',width=max(1,r//20))
for key,(title,sub,tag,accent,fieldpos) in cards.items():
 w=h=1080; im=Image.new('RGB',(w,h)); dr=ImageDraw.Draw(im)
 for x in range(w):
  k=x/(w-1); dr.line((x,0,x,h),fill=(int(15+8*k),int(25+35*k),int(40+11*k)))
 dr.rectangle((0,0,w,12),fill=accent)
 dr.rounded_rectangle((36,36,w-36,h-36),radius=38,outline='#52726f',width=2)
 def center(y,t,sz,col):
  f=font(sz); dr.text(((w-dr.textlength(t,font=f))/2,y),t,font=f,fill=col)
 def pt(a,b):return (540+(a-852)*.78,406+(b-330)*.64)
 field=[(852,492),(661,334),(852,153),(1042,334)]
 dr.polygon([pt(a,b) for a,b in [(852,492),(644,343),(592,168),(852,70),(1118,168),(1061,343)]],fill='#24534c',outline='#54877f',width=3)
 dr.polygon([pt(a,b) for a,b in field],fill='#9b6b4a',outline='#f4d9a5',width=4)
 dr.polygon([pt(a,b) for a,b in [(852,446),(710,334),(852,205),(997,334)]],fill='#306c59')
 dr.ellipse((528,394,552,418),fill='#a9744c')
 for x,y in field:
  a,b=pt(x,y);dr.polygon([(a,b-8),(a+8,b),(a,b+8),(a-8,b)],fill='#fff6db')
 if fieldpos:
  a,b=pt(*fieldpos);dr.ellipse((a-20,b-20,a+20,b+20),outline=accent,width=3)
  dr.ellipse((a-9,b-9,a+9,b+9),fill=accent,outline='#fff5d0',width=2)
 else:
  for x,y in [(854,465),(938,331),(761,331),(851,230),(725,195),(855,175),(970,195)]:
   a,b=pt(x,y);dr.ellipse((a-7,b-7,a+7,b+7),fill=accent,outline='#fff3cb',width=2)
 draw_ball(dr,730,482,53,accent)
 label_size=71
 while dr.textlength(title,font=font(label_size))>680:label_size-=2
 center(585,title,label_size,'#f8fbf0')
 center(664,sub,59,accent)
 center(754,tag,24,'#c7dfd9')
 im.save(OUT/f'{key}-square.jpg',quality=91,optimize=True)
ic=Image.new('RGB',(192,192),'#173132');d=ImageDraw.Draw(ic);d.rounded_rectangle((10,10,182,182),radius=30,outline='#76b0a3',width=3);draw_ball(d,96,96,59,'#ffd166');ic.save(OUT/'icon.png')
