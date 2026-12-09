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
 w,h=1200,630; im=Image.new('RGB',(w,h)); dr=ImageDraw.Draw(im)
 for x in range(w):
  k=x/(w-1); dr.line((x,0,x,h),fill=(int(15+8*k),int(25+35*k),int(40+11*k)))
 dr.rectangle((0,0,1200,12),fill=accent)
 dr.rounded_rectangle((31,30,1169,600),radius=29,outline='#52726f',width=2)
 poly=[(852,492),(661,334),(852,153),(1042,334)]
 dr.polygon([(852,492),(644,343),(592,168),(852,70),(1118,168),(1061,343)],fill='#24534c',outline='#54877f',width=3)
 for off in (-75,-35,5,45,85):
  dr.arc((660+off,115+off//2,1045+off,494+off//2),start=191,end=350,fill='#34645b',width=2)
 dr.polygon(poly,fill='#9b6b4a',outline='#f4d9a5',width=4)
 dr.polygon([(852,446),(710,334),(852,205),(997,334)],fill='#306c59')
 dr.ellipse((832,320,872,360),fill='#a9744c')
 for a,b in poly:
  dr.polygon([(a,b-10),(a+10,b),(a,b+10),(a-10,b)],fill='#fff6db')
 if fieldpos:
  a,b=fieldpos; dr.ellipse((a-28,b-28,a+28,b+28),outline=accent,width=3)
  dr.ellipse((a-13,b-13,a+13,b+13), fill=accent,outline='#fff5d0',width=2)
 else:
  for a,b in [(854,465),(938,331),(761,331),(851,230),(725,195),(855,175),(970,195)]:
   dr.ellipse((a-10,b-10,a+10,b+10),fill=accent,outline='#fff3cb',width=2)
 draw_ball(dr,1015,414,75,accent)
 dr.rounded_rectangle((76,138,76+int(dr.textlength(tag,font=font(22)))+38,179),radius=18,fill=accent)
 dr.text((95,145),tag,font=font(22),fill='#162532')
 size=85
 while dr.textlength(title,font=font(size))>558:size-=2
 dr.text((73,224),title,font=font(size),fill='#f8fbf0',stroke_width=0)
 dr.text((73,317),sub,font=font(69),fill=accent)
 dr.line((78,425,520,425),fill='#507873',width=2)
 dr.text((77,452),'FASTPITCH TRAINING SERIES',font=font(23),fill='#c7dfd9')
 im.save(OUT/f'{key}.jpg',quality=91,optimize=True)
ic=Image.new('RGB',(192,192),'#173132');d=ImageDraw.Draw(ic);d.rounded_rectangle((10,10,182,182),radius=30,outline='#76b0a3',width=3);draw_ball(d,96,96,59,'#ffd166');ic.save(OUT/'icon.png')
