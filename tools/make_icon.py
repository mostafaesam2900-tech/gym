import cairocffi as cairo, math
N=1024
def draw(path,size=N,bleed=True):
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,size,size); c=cairo.Context(s); c.scale(size/N,size/N)
    # background: deep gradient, full bleed (maskable-safe)
    g=cairo.RadialGradient(360,300,60,512,512,760); g.add_color_stop_rgb(0,0.06,0.30,0.27); g.add_color_stop_rgb(.55,0.035,0.11,0.12); g.add_color_stop_rgb(1,0.02,0.04,0.05)
    c.rectangle(0,0,N,N); c.set_source(g); c.fill()
    # subtle ring
    c.arc(512,512,330,0,2*math.pi); c.set_line_width(10); c.set_source_rgba(0.1,0.78,0.65,0.18); c.stroke()
    # dumbbell (centered, inside 66% safe zone)
    def rr(x,y,w,h,r):
        c.new_sub_path(); c.arc(x+w-r,y+r,r,-math.pi/2,0); c.arc(x+w-r,y+h-r,r,0,math.pi/2); c.arc(x+r,y+h-r,r,math.pi/2,math.pi); c.arc(x+r,y+r,r,math.pi,1.5*math.pi); c.close_path()
    metal=cairo.LinearGradient(0,380,0,644); metal.add_color_stop_rgb(0,0.97,0.98,1); metal.add_color_stop_rgb(1,0.70,0.76,0.82)
    rr(318,488,388,48,18); c.set_source(metal); c.fill()          # handle
    for x,w,h in [(250,52,250),(302,40,190),(682,40,190),(722,52,250)]:
        rr(x,512-h/2,w,h,16); c.set_source(metal); c.fill()
    # pulse line in accent across the handle
    c.set_line_width(30); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
    pts=[(170,512),(330,512),(380,512),(430,392),(490,640),(548,452),(590,512),(854,512)]
    c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]
    c.set_source_rgb(0.02,0.04,0.05); c.set_line_width(58); c.stroke_preserve(); c.set_source_rgb(0.10,0.85,0.68); c.set_line_width(30); c.stroke()
    # wordmark
    c.select_font_face('DejaVu Sans',cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD); c.set_font_size(92)
    t='M·HEALTH'; e=c.text_extents(t); c.move_to(512-e[2]/2-e[0],790); c.set_source_rgba(0.93,0.95,0.97,0.95); c.show_text(t)
    s.write_to_png(path)
import os; OUT=os.path.dirname(os.path.abspath(__file__))+'/..'; draw(OUT+'/icon-1024.png')
from PIL import Image
im=Image.open(OUT+'/icon-1024.png').convert('RGBA')
for n in (512,192,180): im.resize((n,n),Image.LANCZOS).save(f'{OUT}/icon-{n}.png')
