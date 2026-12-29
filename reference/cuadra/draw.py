import math
INK='#121212'
S={ # cuerpo, centro de ojos, separación, y de pies, x hombros, y hombros
'arco':('M-78 120V-32A78 78 0 0 1 78 -32V120Z',(0,-34),27,120,78,20),
'disco':('M-96 24A96 96 0 1 1 96 24A96 96 0 1 1 -96 24Z',(0,0),28,118,92,34),
'cuadro':('M-88 -70H88V120H-88Z',(0,-18),30,120,88,24),
'flor':('M0 -92A46 46 0 0 1 60 -46A46 46 0 0 1 98 24A46 46 0 0 1 60 94A46 46 0 0 1 0 122A46 46 0 0 1 -60 94A46 46 0 0 1 -98 24A46 46 0 0 1 -60 -46A46 46 0 0 1 0 -92Z',(0,4),28,120,86,40),
'media':('M-112 120A112 112 0 0 1 112 120Z',(0,62),28,120,100,88),
'pico':('M0 -96L104 120H-104Z',(0,42),22,120,62,40)}
def ojos(c,sep,look=(0,0),cara='',op='#fff',pu=INK,rx=17,ry=25):
    x,y=c; o=''
    for s in(-1,1):
        X=x+s*sep*.82
        if cara=='rie' or (cara=='guino' and s==1): o+=f'<path d="M{X-15} {y+6}q15 -22 30 0" fill="none" stroke="{op}" stroke-width="8" stroke-linecap="round"/>'
        elif cara=='duerme': o+=f'<path d="M{X-15} {y}q15 16 30 0" fill="none" stroke="{op}" stroke-width="8" stroke-linecap="round"/>'
        else: o+=f'<ellipse cx="{X}" cy="{y}" rx="{rx}" ry="{ry}" fill="{op}"/><ellipse cx="{X+look[0]*7}" cy="{y+look[1]*11}" rx="8.5" ry="12" fill="{pu}"/>'
    return o
def zapato(x,y,s,c): return f'<path transform="translate({x} {y}) scale({s} 1)" d="M-13 -16H11C15 -6 34 -6 38 8V14H-13Z" fill="{c}"/>'
def tipo(k,color,pose='pie',look=(0,0),cara='',zap='#2b4bff',extra='',ol=None,li=INK):
    d,c,sep,fy,hx,hy=S[k]; L=62; st=f'fill="none" stroke="{li}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"'
    if pose=='camina': pies=f'<path d="M-24 {fy-4}C-26 {fy+26} -58 {fy+34} -70 {fy+L-6}M26 {fy-4}C40 {fy+22} 44 {fy+30} 30 {fy+L}" {st}/>'+zapato(-72,fy+L-2,1,zap)+zapato(28,fy+L+6,1,zap)
    elif pose=='sienta': pies=f'<path d="M-30 {fy-6}C-10 {fy+4} 40 {fy-6} 62 {fy+4}V{fy+40}M20 {fy-6}C50 {fy-2} 90 {fy-8} 112 {fy+2}V{fy+40}" {st}/>'+zapato(60,fy+48,1,zap)+zapato(110,fy+48,1,zap)
    else: pies=f'<path d="M-28 {fy-4}V{fy+L}M28 {fy-4}V{fy+L}" {st}/>'+zapato(-26,fy+L+6,-1,zap)+zapato(26,fy+L+6,1,zap)
    if pose=='saluda': br=f'<path d="M{hx-6} {hy}C{hx+34} {hy+6} {hx+48} {hy-34} {hx+40} {hy-76}M{-hx+6} {hy}C{-hx-26} {hy+18} {-hx-30} {hy+50} {-hx-12} {hy+66}" {st}/><path d="M{hx+40} {hy-76}l-14 -16M{hx+40} {hy-76}l1 -24M{hx+40} {hy-76}l17 -15" fill="none" stroke="{li}" stroke-width="9" stroke-linecap="round"/>'
    elif pose=='jarra': br=f'<path d="M{hx-6} {hy}C{hx+44} {hy+6} {hx+44} {hy+44} {hx-2} {hy+56}M{-hx+6} {hy}C{-hx-44} {hy+6} {-hx-44} {hy+44} {-hx+2} {hy+56}" {st}/>'
    elif pose=='camina': br=f'<path d="M{hx-6} {hy}C{hx+20} {hy+20} {hx+40} {hy+16} {hx+48} {hy-8}M{-hx+6} {hy}C{-hx-20} {hy+18} {-hx-18} {hy+40} {-hx-36} {hy+52}" {st}/>'
    elif pose=='lee': br=f'<path d="M{hx-6} {hy}C{hx+22} {hy+34} {hx-4} {hy+62} 40 {hy+58}M{-hx+6} {hy}C{-hx-22} {hy+34} {-hx+4} {hy+62} -40 {hy+58}" {st}/><path d="M0 {hy+40}L-54 {hy+26}V{hy+80}L0 {hy+94}L54 {hy+80}V{hy+26}Z" fill="#fff" stroke="{li}" stroke-width="7" stroke-linejoin="round"/><path d="M0 {hy+40}V{hy+94}" stroke="{li}" stroke-width="7"/>'
    else: br=f'<path d="M{hx-6} {hy}C{hx+26} {hy+18} {hx+30} {hy+50} {hx+12} {hy+66}M{-hx+6} {hy}C{-hx-26} {hy+18} {-hx-30} {hy+50} {-hx-12} {hy+66}" {st}/>'
    front= pose=='lee'
    return f'<g>{pies}{"" if front else br}<path d="{d}" fill="{color}"/>{ojos(c,sep,look,cara)}{extra}{br if front else ""}</g>'
def svg(b,vb='-190 -140 380 370',w='100%',st=''): return f'<svg viewBox="{vb}" width="{w}" style="display:block;{st}" xmlns="http://www.w3.org/2000/svg">{b}</svg>'
if __name__=='__main__':
    P=[('arco',INK,'saluda',(1,-.4),'','#ff5fa8'),('disco','#2b4bff','jarra',(-1,0),'','#121212'),('flor','#ff7ac0','camina',(1,0),'','#2b4bff'),('media','#13b26b','lee',(0,1),'','#ffb800'),('cuadro','#ffb800','pie',(1,0),'guino','#2b4bff'),('pico','#8a4dff','saluda',(0,-1),'','#121212')]
    open('family.html','w').write('<body style="margin:0;background:#f4f1ea;display:grid;grid-template-columns:repeat(6,1fr)">'+''.join(svg(tipo(*p)) for p in P))
