"use client";
import {useEffect,useRef} from "react";
export type MotionKind="sphere"|"flow"|"crystal"|"braid"|"resonance"|"bipolar"|"torus"|"membrane"|"transmission"|"topology"|"implosion";
export default function ProceduralMotion({kind="sphere",active=true,duration,pressure=.5}:{pressure?:number;kind?:MotionKind;active?:boolean;duration?:number}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const element=ref.current;if(!element)return;
  const canvas:HTMLCanvasElement=element;
  const ctx=canvas.getContext("2d");if(!ctx)return;
  const media=window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame=0,visible=true,start=performance.now();
  const count=kind==="sphere"?145:64;
  const points=Array.from({length:count},(_,i)=>{const y=1-2*(i+.5)/count,a=i*Math.PI*(3-Math.sqrt(5)),r=Math.sqrt(1-y*y);return {x:r*Math.cos(a),y,z:r*Math.sin(a),a}});
  function draw(t:number){
   if(!ctx)return;
   ctx.clearRect(0,0,120,120);
   const phase=t*4.8,nx=Math.sin(phase)*Math.cos(.55),ny=Math.sin(.55+Math.sin(phase*.4)*.45),nz=Math.cos(phase)*Math.cos(.55),norm=Math.hypot(nx,ny,nz);
   const spin=t*2,tilt=.4+.23*Math.sin(t*.85);
   const projected=points.map((p,i)=>{
    let x=p.x,y=p.y,z=p.z;
    let energy=Math.exp(-2*((x*nx+y*ny+z*nz)/norm/.65)**2);
    if(kind==="sphere"){
     const d=1+.81*.16*energy;x*=d;y*=d;z*=d;
     const X=x*Math.cos(spin)+z*Math.sin(spin),Z=-x*Math.sin(spin)+z*Math.cos(spin);
     x=X;y=p.y*d*Math.cos(tilt)-Z*Math.sin(tilt);z=p.y*d*Math.sin(tilt)+Z*Math.cos(tilt);
    }else if(kind==="flow"){const u=(i/count+t*.65)%1;x=(u-.5)*2;y=.35*Math.sin(u*7+p.a*.2-t);z=0;energy=Math.sin(u*Math.PI)**2;}
    else if(kind==="crystal"){const q=(1+Math.cos(t*2))/2,r=Math.sqrt((i+.5)/count);x=r*Math.cos(p.a-t)*(1-q)+(i%8-3.5)*.23*q;y=r*Math.sin(p.a-t)*(1-q)+(Math.floor(i/8)-3.5)*.23*q;z=0;energy=q;}
    else if(kind==="braid"){const a=i*2*Math.PI/count,b=3*a+(i%2?1:-1)*t*3,r=.72+.21*Math.cos(b);x=r*Math.cos(a);y=r*Math.sin(a)*.6+.24*Math.sin(b);z=.3*Math.sin(b);energy=Math.sin(b)**2;}
    else if(kind==="bipolar"){const sign=i%2?1:-1,u=(Math.floor(i/2)/32+t*.55)%1,theta=p.a+sign*t*3;const r=.22+.55*(1-u);x=sign*(1-u)*.85+r*Math.cos(theta);y=r*Math.sin(theta)*.65;z=.3*Math.sin(theta);energy=Math.pow((1+Math.cos(theta*2-sign*t*5))/2,3);}
    else if(kind==="torus"){const a=p.a+(i%2?1:-1)*t*2,b=i*.83+(i%2?-1:1)*t*4;const r=.73+.26*Math.cos(b);x=r*Math.cos(a);y=r*Math.sin(a)*.65+.23*Math.sin(b);z=.35*Math.sin(b);energy=(1+Math.cos(b))/2;}
    else if(kind==="membrane"){const u=(i%8-3.5)/3.5,v=(Math.floor(i/8)-3.5)/3.5;const d=Math.hypot(u,v);x=u*(.65+.35*pressure);y=v*(.65+.35*pressure)+.18*Math.cos(d*8-t*5)*Math.exp(-d);z=.2*Math.sin(d*7-t*4);energy=Math.exp(-((d-pressure)**2)*8);}
    else if(kind==="transmission"){const sign=i%2?1:-1,u=(Math.floor(i/2)/32+t*.65)%1;x=sign*(u-.5)*2;y=.32*Math.sin(u*12-t*3)*sign;z=.25*Math.cos(u*12-t*3);energy=Math.sin(u*Math.PI)**2;}
    else if(kind==="topology"){const q=(1-Math.cos(t*3))/2,a=p.a+t*.7,r=Math.sqrt((i+.5)/count);x=r*Math.cos(a)*(1-q)+(i%8-3.5)*.25*q;y=r*Math.sin(a)*(1-q)+(Math.floor(i/8)-3.5)*.25*q;z=.3*Math.sin(a)*(1-q);energy=q;}
    else if(kind==="implosion"){const u=(t*.8)%1,r=Math.sqrt((i+.5)/count),d=r*(1-.75*u);x=d*Math.cos(p.a+t);y=d*Math.sin(p.a+t);z=.2*Math.sin(p.a);energy=Math.exp(-((r-(1-u))**2)*30);}
    else {const r=Math.sqrt((i+.5)/count);x=r*Math.cos(p.a);y=r*Math.sin(p.a);z=0;energy=((1+Math.cos(r*13-t*5))/2)**5;}
    const depth=Math.max(0,Math.min(1,(z+1.2)/2.4)),pers=1/(1-z*.18);
    return {x:60+x*47*pers,y:60+y*47*pers,z,r:120*.015*Math.sqrt(42/count)*(.8+.65*depth)*(1+1.782*energy),alpha:.23+.30*depth+.45*energy};
   }).sort((a,b)=>a.z-b.z);
   ctx.fillStyle=getComputedStyle(canvas).color;
   for(const p of projected){ctx.globalAlpha=p.alpha;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,2*Math.PI);ctx.fill();}
   ctx.globalAlpha=1;
  }
  function stop(){cancelAnimationFrame(frame);frame=0;}
  function tick(now:number){frame=0;if(!active||!visible||media.matches||document.hidden)return;draw((now-start)/1000);if(duration===undefined||now-start<duration)frame=requestAnimationFrame(tick);}
  function sync(){stop();draw(0);if(active&&visible&&!media.matches&&!document.hidden){start=performance.now();frame=requestAnimationFrame(tick);}}
  const observer=typeof IntersectionObserver!=="undefined"?new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}):null;
  observer?.observe(canvas);media.addEventListener?.("change",sync);document.addEventListener("visibilitychange",sync);sync();
  return ()=>{stop();observer?.disconnect();media.removeEventListener?.("change",sync);document.removeEventListener("visibilitychange",sync);};
 },[kind,active,duration,pressure]);
 return <canvas ref={ref} width={120} height={120} className="rf-motion-symbol" data-motion={kind} aria-hidden="true"/>;
}
