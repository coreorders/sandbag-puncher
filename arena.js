// Static layers are redrawn only when the arena size changes.
function drawArena(canvas) {
    const pixel = Math.max(2, Math.round(canvas.clientHeight / 210));
    const w = Math.round(canvas.clientWidth / pixel), h = Math.round(canvas.clientHeight / pixel);
    if (!w || !h) return;
    const {c, rect:r, line:l, box:b} = Art.brush(canvas,w,h);
    let seed = 3614;
    function rng(n=1) {
        seed = (1664525*seed+1013904223)>>>0;
        return seed / 4294967296 * n;
    }
    const pick = arr=>arr[Math.floor(rng(arr.length))];
    const Y = f=>Math.round(h*f);
    function ellipse(x,y,rx,ry,color) {
        for(let dy=-ry;dy<=ry;dy++){
            const dx = Math.round(rx*Math.sqrt(1-dy*dy/(ry*ry)));
            r(x-dx,y+dy,2*dx+1,1,color);
        }
    }
    const sky=c.createLinearGradient(0,0,0,Y(.74));
    ['#141339','#292365','#52389c','#9945b0','#ec5a9a','#ff9063','#ffce75'].forEach((v,i)=>sky.addColorStop(i/6,v));
    c.fillStyle=sky; c.fillRect(0,0,w,h);
    for(let i=0;i<w*.48;i++){
        const x=rng(w),y=rng(Y(.45)),color=pick(['#ffe2bb','#ffd6eb','#8079dd','#b79edb']);
        if(rng()<.07){r(x-1,y,3,1,color);r(x,y-2,1,5,color)}
        r(x,y,1,1,color);
    }
    const sx=Math.round(w*(w/h>1.35 ? .68 : .78)),sy=Y(.495),sr=Y(.114);
    const glow = c.createRadialGradient(sx,sy,sr*.7,sx,sy,sr*2.6);
    glow.addColorStop(0,'#ffb85c99');glow.addColorStop(1,'#ff774400');
    c.fillStyle=glow;c.fillRect(0,0,w,Y(.75));
    for(let y=-sr;y<=sr;y++){
        const width=Math.round(Math.sqrt(sr*sr-y*y));
        if(y>2 && (y%6===0 || y>sr*.57 && y%6===1)) continue;
        r(sx-width,sy+y,width*2,1,y<-sr*.4?'#fffbb5':y<0?'#ffe68a':'#ffbe69');
    }
    // Tiered banks of clouds with bright underside rims.
    function cloud(x,y,size,body,edge) {
        const lumps=[];
        for(let j=0;j<12;j++) {
            const offset=rng(2)-1;
            const radius=(1-Math.abs(offset)*.65)*size*(.12+rng(.18));
            lumps.push([x+offset*size,y,Math.ceil(radius*1.45),Math.ceil(radius)]);
        }
        for(const [cx,cy,rx,ry] of lumps) {
            for(let j=0;j<ry;j++){
                const dx=Math.round(rx*Math.sqrt(1-j*j/(ry*ry)));
                r(cx-dx,cy-j,2*dx,1,body);
            }
        }
        r(x-size,y+1,size*2,1,edge);
        for(let i=0;i<8;i++)r(x+rng(size*2.5)-size*1.5,y+2+rng(5),size*rng(.7),1,pick([edge,body]));
    }
    for(const side of [0,1]){
        for(let i=0;i<4;i++){
            const x=side?w-rng(w*.14):rng(w*.14);
            cloud(x,Y(.25+i*.089),Math.min(w*.16,h*.44)*(.7+rng(.55)),
                ['#392779','#66349a','#9443a4','#d35490'][i],['#6243a7','#b853b1','#ff7ab0','#ff976e'][i]);
        }
    }
    for(let j=0;j<50;j++){
        const y=rng(.31)+.33;
        r(rng(w),Y(y),rng(w*.09)+2,1,y>.5?'#ffbc8e99':'#ff90c959');
    }
    for(const [x,y] of [[.31,.21],[.73,.13],[.28,.34]]){
        l(w*x,Y(y),w*x+13,Y(y)-6,1,'#ffc2dd77');r(w*x,Y(y),2,1,'#fff7db');
    }
    const floor=Y(.81);
    function tower(x,y,width,layer) {
        const base=['#9d497f','#613870','#30275a','#16183c'][layer];
        const light=['#c76284','#934088','#5a387e','#35275f'][layer];
        const unit=layer<2?2:3;
        const face=Math.floor(width*.72);
        r(x,y,width,floor-y,base);r(x+face,y,width-face,floor-y,light);
        r(x,y,width,1,layer===3?'#82458a':'#ff879988');
        if(rng()>.32){
            r(x+width*.2,y-3,width*.5,3,base);
            const antenna=rng(12)+3;
            r(x+width*.4,y-antenna,1,antenna,base);r(x+width*.4,y-antenna,1,1,'#ff546e');
        }
        const accent=pick(['#ff7476','#ffc180','#ff71c6','#57caf8','#b997fb']);
        const ww=layer<2?1:pick([1,2,3]);
        for(let j=y+3;j<floor;j+=unit+1){
            if(rng()<.18) continue;
            for(let k=x+2;k<x+face-ww;k+=ww+1){
                const on=rng();
                if(on>.68)r(k,j,ww,unit-1,on>.93?'#ffe992':accent);
                else if(on>.38)r(k,j,ww,unit-1,light);
            }
            if(width>15)r(x+face+1,j,width-face-2,unit-1,base);
        }
    }
    for(let layer=0;layer<4;layer++) {
        for(let x=-3;x<w;){
            const width=Math.floor((6+layer*3)*(1+rng(.9)));
            const side=Math.pow(Math.abs(x/w-.5)*2,2);
            const y=Y(.67+layer*.02-rng(.14)-side*(.1+layer*.09));
            tower(x,y,width,layer);
            x+=width+Math.floor(rng(4));
        }
    }
    // Neon signs and rooftop radio masts.
    if(w/h>1.35) {
        for(const side of [0,1]) {
            const x=Math.round(w*(side?.87:.17)),y=Y(side?.48:.45);
            tower(x-7,y,24,3);
            r(x,y-11,2,11,'#22163a');r(x,y-12,2,2,'#ff4369');
            b(x-3,y+4,15,31,2,'#140f34');r(x-2,y+5,13,29,side?'#22bde3':'#e63887');r(x-1,y+6,11,27,'#351647');
            const glyphs=side?['00100 01110 11011 10001','00100 01110 11011 10001','00100 01110 11011 10001']:
                ['01111 10000 10111 10001 01111','10001 10001 01110 00100 00100','10001 11011 10101 10001 10001'];
            glyphs.forEach((glyph,j)=>glyph.split(' ').forEach((row,k)=>[...row].forEach((bit,i)=>{
                if(bit==='1')r(x+2+i,y+9+k+j*8,1,1,side?'#79ffff':'#ff89c7');
            })));
        }
    }
    // Canvas mat and receding seams
    r(0,floor,w,h-floor,'#272751');r(0,floor,w,2,'#181735');
    for(let i=-12;i<13;i++) l(w/2+i*w/11,floor+2,w/2+i*w/6,h,1,'#1e1c41');
    for(const y of [.84,.89,.97])r(0,Y(y),w,1,'#191836');
    for(let i=0;i<w*.56;i++)r(rng(w),floor+2+rng(h-floor),rng(12)+1,1,pick(['#48427d55','#1c183b77','#9a519044']));
    const mat=c.createRadialGradient(w/2,floor,4,w/2,floor,w*.48);
    mat.addColorStop(0,'#ec73b040');mat.addColorStop(1,'#110e3300');
    c.fillStyle=mat;c.fillRect(0,floor+2,w,h-floor);
    // Red, white and blue ropes
    const edge=Math.round(w*.082);
    const ropes=[['#812039','#ea3547','#ff8a76'],['#686286','#bbb1d6','#ffe4de'],['#252270','#474bc1','#6798fa']];
    ropes.forEach(([sh,body,hi],j)=>{
        const y=Y(.606+.077*j);
        r(0,y-1,w,6,'x');r(0,y,w,4,sh);r(0,y,w,3,body);r(0,y,w,1,hi);
        for(let side of [0,1]){
            const x=side?w-edge:edge, end=side?w:0;
            for(let k=-1;k<6;k++)l(x,y+k,end,y+Y(.092)+k,1,k===-1||k===5?'x':k===0?hi:k<4?body:sh);
        }
    });
    for(let x of [edge,w-edge]){
        b(x-5,Y(.55),11,Y(.3),3,'x');r(x-3,Y(.57),6,Y(.26),'b');r(x-2,Y(.57),1,Y(.26),'a');
        for(let j=0;j<3;j++){
            const y=Y(.606+.077*j);
            b(x-9,y-4,19,12,3,'x');b(x-7,y-2,15,8,2,'k');r(x-5,y-2,11,1,'a');r(x-5,y-1,2,5,'b');
        }
    }
    const shade=c.createLinearGradient(0,0,0,Y(.5));
    shade.addColorStop(0,'#0b0d29bb');shade.addColorStop(1,'#16113c00');c.fillStyle=shade;c.fillRect(0,0,w,Y(.5));
    ellipse(w/2,Y(.85),Math.min(Y(.183),Math.floor(w*.24)),Y(.022),'#15102ea6');
    ellipse(w/2,Y(.85),Math.min(Y(.137),Math.floor(w*.2)),Y(.012),'#120e2b');
}

function drawChains(canvas) {
    const {rect:r,line:l}=Art.brush(canvas,64,60);
    for(let side=0;side<2;side++){
        for(let j=0;j<10;j++){
            const x=side?29+2*j:29-2*j, y=j*6;
            l(x+2,y-4,x+2,y+5,3,'x');
            r(x,y,7,8,'x');r(x+1,y+1,5,6,'a');r(x+1,y+1,3,1,'w');
            r(x+2,y+2,3,4,'k');r(x+3,y+4,1,4,'s');r(x+5,y+3,1,3,'b');
        }
    }
}