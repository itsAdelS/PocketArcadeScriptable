# Optional pixel-art source generator (Pillow). Prints the embedded boot image tags.
from PIL import Image,ImageDraw
from io import BytesIO
import base64
def png(img):
 b=BytesIO();img.save(b,'PNG',optimize=True);return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
def blank():return Image.new('RGBA',(64,64))
def poly(coords,color):
 im=blank();ImageDraw.Draw(im).polygon(coords,fill=color);return im
# Integer-grid geometry: two halves of the hexagonal housing, then three S ribbon planes.
shell=poly([(31,3),(33,3),(57,17),(59,20),(59,44),(57,47),(33,61),(31,61),(7,47),(5,44),(5,20),(7,17)],'#0b1b4e')
# The edge highlights are just four pixels thick at display scale.
d=ImageDraw.Draw(shell);d.line([(8,20),(31,6),(33,6),(56,20)],fill='#203b76',width=1);d.line([(8,44),(31,58),(33,58),(56,44)],fill='#071236',width=1)
left=blank();left.paste(shell.crop((0,0,32,64)),(0,0));right=blank();right.paste(shell.crop((32,0,64,64)),(32,0))
middle=poly([(10,25),(29,21),(53,35),(34,39)],'#095692')
upper=poly([(10,20),(32,8),(53,20),(10,27)],'#00afe7')
lower=poly([(10,44),(53,36),(53,43),(32,56)],'#00afe7')
# subtle original pixel highlights, not a gradient or blur
du=ImageDraw.Draw(upper);du.line([(11,20),(32,9),(51,20)],fill='#5be5ff',width=1)
dl=ImageDraw.Draw(lower);dl.line([(11,44),(52,36)],fill='#36d5ff',width=1)
glyphs={
'P':['11110','10001','10001','11110','10000','10000','10000'],
'O':['01110','10001','10001','10001','10001','10001','01110'],
'C':['01111','10000','10000','10000','10000','10000','01111'],
'K':['10001','10010','10100','11000','10100','10010','10001'],
'E':['11111','10000','10000','11110','10000','10000','11111'],
'T':['11111','00100','00100','00100','00100','00100','00100'],
'A':['01110','10001','10001','11111','10001','10001','10001'],
'R':['11110','10001','10001','11110','10100','10010','10001'],
'D':['11110','10001','10001','10001','10001','10001','11110'],
}
def textimg(text):
 width=sum(4 if c==' ' else 6 for c in text)-1
 im=Image.new('RGBA',(width+2,10));dr=ImageDraw.Draw(im)
 x=1
 for c in text:
  if c==' ':x+=4;continue
  for y,row in enumerate(glyphs[c]):
   for xx,v in enumerate(row):
    if v=='1':
     dr.point((x+xx+1,y+2),'#153b60');dr.point((x+xx,y+1),'#d9f4ff')
  x+=6
 return im
art=[('frame-left',left),('frame-right',right),('ribbon-mid',middle),('ribbon-top',upper),('ribbon-bottom',lower)]
preview=blank()
for _,im in art:preview.alpha_composite(im)

print('\n'.join('<img class="boot-part '+name+'" src="'+png(im)+'" alt="" draggable="false">' for name,im in art))
print('<img class="boot-wordmark" src="'+png(textimg('POCKET ARCADE'))+'" alt="Pocket Arcade" draggable="false">')
