"""Render the original SOSH’SS motion film. Requires Pillow, NumPy and FFmpeg."""
from pathlib import Path
import math
import shutil
import subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'apps/web/public/media/soshss-intro-v2.mp4'
W, H, FPS, SECONDS = 1280, 720, 30, 13
FONT = Path('C:/Windows/Fonts')
assert shutil.which('ffmpeg'), 'FFmpeg is required'
assert FONT.joinpath('segoeuib.ttf').exists(), 'Segoe UI fonts are required'

def font(size, bold=False):
    return ImageFont.truetype(str(FONT / ('segoeuib.ttf' if bold else 'segoeui.ttf')), size)

FONTS = {size:font(size, size >= 58) for size in [14,18,22,25,30,40,58,70,84,110]}
def ease(x):
    x=max(0,min(1,x)); return 1-(1-x)**3

def text(image, value, y, size, fill=(246,242,237), x=None):
    draw=ImageDraw.Draw(image)
    if x is None: x=(W-draw.textlength(value,font=FONTS[size]))/2
    draw.text((x,y),value,font=FONTS[size],fill=fill)

def fade(layer, alpha):
    layer.putalpha(layer.getchannel('A').point(lambda p: int(p*max(0,min(1,alpha)))))
    return layer

def logo(image, cx, cy, size):
    tile=Image.new('RGBA',(256,256)); d=ImageDraw.Draw(tile)
    d.rounded_rectangle((0,0,255,255),radius=56,fill='#fff0de')
    points=[(47,14),(27,14),(14,27),(14,37),(37,37),(29,45),(17,45),(17,53),(36,53),(50,39),(50,29),(27,29),(34,22),(47,22)]
    d.polygon([(x*4,y*4) for x,y in points],fill='#19294b')
    d.polygon([(184,32),(216,32),(216,64),(184,88)],fill='#608bfa')
    tile=tile.resize((size,size),Image.Resampling.LANCZOS)
    image.alpha_composite(tile,(round(cx-size/2),round(cy-size/2)))

def card(label, heading, caption, color, symbol):
    im=Image.new('RGBA',(320,370)); d=ImageDraw.Draw(im)
    d.rounded_rectangle((1,1,318,368),radius=22,fill=color,outline=(255,255,255,160),width=1)
    d.text((27,26),label,font=FONTS[14],fill='#233354')
    d.text((25,235),heading,font=FONTS[40],fill='#162849')
    d.text((27,300),caption,font=FONTS[18],fill='#263858')
    if symbol==0:
        d.rounded_rectangle((100,87,225,202),radius=22,outline='#324f8a',width=3)
        d.polygon([(147,116),(147,174),(191,145)],fill='#324f8a')
    elif symbol==1:
        for i in range(3): d.line((86,111+i*29,231-i*20,111+i*29),fill='#77504d',width=7)
        d.ellipse((218,178,246,206),fill='#77504d')
    else:
        for x,y in [(115,112),(200,112),(158,178)]:
            d.line((x,y,158,146),fill='#28616c',width=3)
            d.ellipse((x-22,y-22,x+22,y+22),fill='#397d87')
    return im

CARDS=[card('01 / THE ORIGINAL VOICE','Creators','Bring your perspective.','#a9c6ff',0),card('02 / THE NEXT BIG IDEA','Brands','Bring your ambition.','#ffc5a5',1),card('03 / THE CONNECTIVE SPARK','Agencies','Bring it all together.','#9be1d8',2)]
yy,xx=np.mgrid[0:180,0:320].astype(np.float32)
def background(t):
    a=np.zeros((180,320,3),dtype=np.float32); a[:]=[10,16,34]
    for cx,cy,sigma,col in [(75+25*math.sin(t*.6),65,62,[39,69,146]),(265,120+30*math.cos(t*.5),57,[87,48,54]),(180,170,50,[16,70,81])]:
        glow=np.exp(-((xx-cx)**2+(yy-cy)**2)/(2*sigma*sigma))
        a+=glow[:,:,None]*np.array(col)
    im=Image.fromarray(np.uint8(np.clip(a,0,255))).resize((W,H),Image.Resampling.BILINEAR).convert('RGBA')
    lines=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(lines)
    for i in range(3):
        rx=410+i*70; ry=140+i*42
        d.ellipse((640-rx,350-ry,640+rx,350+ry),outline=(130,164,233,27),width=1)
    d.line((55,65,1225,65),fill=(181,205,255,40),width=1)
    im.alpha_composite(lines); d=ImageDraw.Draw(im)
    d.text((58,30),'SOSH’SS / A SHARED CREATIVE SPACE',font=FONTS[14],fill='#b5c9ed')
    d.text((58,666),'CREATORS  /  BRANDS  /  AGENCIES & MANAGERS',font=FONTS[14],fill='#b5c9ed')
    return im

def frame(t):
    im=background(t)
    if t<3.2:
        layer=Image.new('RGBA',(W,H)); progress=ease(t/1.1)
        text(layer,'Good ideas',205+int((1-progress)*50),84)
        text(layer,'need good company.',305+int((1-progress)*65),84,(174,211,255))
        text(layer,'Your next collaboration starts with a connection.',445,22,(204,216,237))
        im.alpha_composite(fade(layer,min(progress,(3.2-t)/.5)))
    if 2.8<t<7.2:
        enter=ease((t-2.8)/.8); leave=ease((t-6.5)/.7)
        for i,base in enumerate(CARDS):
            angle=[8,-3,-9][i]*(1-leave)+math.sin(t*1.5+i)*1.5
            tile=base.rotate(angle,resample=Image.Resampling.BICUBIC,expand=True)
            x=640+([-365,0,365][i])*(1-leave)
            y=335+(1-enter)*280+math.sin(t*1.4+i)*8
            im.alpha_composite(fade(tile,enter*(1-leave)),(round(x-tile.width/2),round(y-tile.height/2)))
        layer=Image.new('RGBA',(W,H)); text(layer,'Different talents. Shared ambition.',565,30)
        im.alpha_composite(fade(layer,enter*(1-leave)))
    if 6.7<t<9.7:
        enter=ease((t-6.7)/.65)
        layer=Image.new('RGBA',(W,H))
        text(layer,'One place.',235,84,(245,242,235))
        text(layer,'More possibilities.',335,84,(157,225,220))
        text(layer,'Find a brief. Share your work. Meet your people.',470,22,(208,222,242))
        im.alpha_composite(fade(layer,enter))
    if t>=9.5:
        layer=Image.new('RGBA',(W,H)); reveal=ease((t-9.5)/.7)
        logo(layer,640,235,round(100+20*reveal))
        text(layer,'SOSH’SS',325,110)
        text(layer,'Good things happen together.',480,30,(183,211,251))
        text(layer,'BRING WHAT YOU DO. FIND WHO’S NEXT.',552,18,(255,207,172))
        im.alpha_composite(fade(layer,reveal))
    flash=max(0,1-abs(t-9.5)/.18)
    if flash: im=Image.blend(im,Image.new('RGBA',(W,H),'white'),flash)
    return im.convert('RGB')

OUT.parent.mkdir(parents=True,exist_ok=True)
cmd=['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-preset','medium','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',str(OUT)]
process=subprocess.Popen(cmd,stdin=subprocess.PIPE)
try:
    for n in range(FPS*SECONDS):
        process.stdin.write(frame(n/FPS).tobytes())
        if n%90==0: print(f'Rendered {n/FPS:.0f}s',flush=True)
finally:
    process.stdin.close()
assert process.wait()==0,'FFmpeg failed'
assert OUT.stat().st_size>100_000,'Unexpectedly small output'
frame(11).save(ROOT/'apps/web/public/film-poster-v2.webp',quality=92)
for t in [1.5,4.5,8,11]:
    frame(t).save(ROOT/f'artifacts/intro-v2-{t}.jpg',quality=90)
print(f'Created {OUT.name}: {SECONDS}s, {W}x{H}, {OUT.stat().st_size:,} bytes')
