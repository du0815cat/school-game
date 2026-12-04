/* V16: preserve V15 geometry and camera, rebuild classroom modules and facade details. */
function upgradeV16(){
 const floorH=3.3, rooms=M.rooms, layouts=[];
 const interior=(a,r)=>a[0]>r.x+.19&&a[2]<r.x+r.w-.19&&a[1]>r.z+.19&&a[3]<r.z+r.d-.19;
 M.collision=M.collision.filter(a=>!rooms.some(r=>interior(a,r)));
 for(const r of rooms){
  const dir=r.name.startsWith('A')?1:-1;
  const xx=(u,w)=>dir===1?r.x+u:r.x+r.w-u-w;
  const objs=[];
  const add=(type,u,v,w,d,h)=>{let o={type,x:xx(u,w),z:r.z+v,w,d,h};objs.push(o);return o};
  for(let j=0;j<5;j++)for(let k of [0.65,2.12,4.05,5.52]){
   add('desk',1.14+j*.91,k,.43,1.18,.74);
   add('chair',.72+j*.91,k+.10,.34,.39,.78);
   add('chair',.72+j*.91,k+.69,.34,.39,.78);
  }
  add('teacher',r.w-1.43,1.16,.60,1.25,.78);
  add('teacherChair',r.w-.73,1.52,.36,.40,.80);
  add('cabinet',.23,.28,.49,1.05,1.72);
  add('water',.26,1.55,.39,.43,1.05);
  add('bin',.25,2.16,.29,.29,.38);
  for(const o of objs)M.collision.push([o.x,o.z,o.x+o.w,o.z+o.d]);
  r.facing=dir===1?'east':'west';r.deskCount=20;r.chairCount=40;
  layouts.push({r,dir,xx,objs});
 }
 function canvas(im){let cv=document.createElement('canvas');cv.width=M.width;cv.height=M.height;let g=cv.getContext('2d');g.drawImage(im,0,0);return [cv,g]}
 function poly(g,pts,fill,stroke=null,lw=1){g.beginPath();pts.forEach((p,i)=>{let q=proj(...p);i?g.lineTo(...q):g.moveTo(...q)});g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}}
 function line(g,pts,color,w=1){g.beginPath();pts.forEach((p,i)=>{let q=proj(...p);i?g.lineTo(...q):g.moveTo(...q)});g.strokeStyle=color;g.lineWidth=w;g.stroke()}
 function plane(g,x,z,w,d,y,col,edge=null){poly(g,[[x,z,y],[x+w,z,y],[x+w,z+d,y],[x,z+d,y]],col,edge)}
 function face(g,x,z,w,lo,hi,col,edge=null){poly(g,[[x,z,lo],[x+w,z,lo],[x+w,z,hi],[x,z,hi]],col,edge)}
 function box(g,x,z,w,d,y,h,top,front,side=front){face(g,x,z+d,w,y,y+h,front);plane(g,x,z,w,d,y+h,top,'#443a2c45');}
 function drawObj(g,o,Y,dir){
  let {x,z,w,d,h,type}=o;
  if(type==='desk'||type==='teacher'){
   for(let a of [.05,w-.095])for(let b of [.07,d-.10])box(g,x+a,z+b,.045,.045,Y,.67,'#a6a99e','#616960');
   box(g,x,z,w,d,Y+.69,.055,'#c59a62','#90613e');
   line(g,[[x+.04,z+.035,Y+.75],[x+w-.04,z+.035,Y+.75]],'#f1ca8a',.75);
  }else if(type==='chair'||type==='teacherChair'){
   for(let a of [.04,w-.075])for(let b of [.04,d-.08])box(g,x+a,z+b,.035,.035,Y,.42,'#acafa4','#676e68');
   box(g,x,z,w,d,Y+.42,.045,'#b88b57','#90633f');
   let bx=dir===1?x:x+w-.055;
   box(g,bx,z,.055,d,Y+.52,.25,'#d0a46d','#997049');
  }else if(type==='cabinet'){
   box(g,x,z,w,d,Y,h,'#acb2ac','#747f7c');line(g,[[x+w/2,z+d,Y+.04],[x+w/2,z+d,Y+h-.05]],'#475951',1);
  }else if(type==='water'){
   box(g,x,z,w,d,Y,.8,'#e4e4d9','#a9bcb8');box(g,x+.075,z+.07,w-.15,d-.14,Y+.8,.25,'#76b7c9','#388ba3');
  }else{box(g,x,z,w,d,Y,h,'#5c7866','#354c3c');plane(g,x+.04,z+.04,w-.08,d-.08,Y+h+.005,'#273e34')}
 }
 function interiorFrame(k,Y){
  let [cv,g]=canvas(frames[k]);
  for(const {r,dir,xx,objs} of layouts){
   let x=r.x,z=r.z,w=r.w,d=r.d;
   // Replace the old full-width chalkboard, teacher platform and six-desk floor.
   face(g,x+.18,z+.18,w-.36,Y,Y+3.0,'#d9bd80');
   for(let wx of r.rear_windows){
    face(g,wx,z+.18,1.23,Y+1.0,Y+2.24,'#e9d3a0');
    face(g,wx+.07,z+.19,1.09,Y+1.06,Y+2.18,'#44796d','#2f5d54');
    for(let b=1;b<4;b++)line(g,[[wx+.07+b*.2725,z+.20,Y+1.06],[wx+.07+b*.2725,z+.20,Y+2.18]],'#a4baaa',1);
    line(g,[[wx+.07,z+.20,Y+1.61],[wx+1.16,z+.20,Y+1.61]],'#a4baaa',1);
   }
   for(let a of [.40,w-.40]){let q=proj(x+a,z+.19,Y+2.65);g.fillStyle='#b7c6b8';g.beginPath();g.arc(...q,4.0,0,Math.PI*2);g.fill();g.strokeStyle='#60786b';g.stroke();for(let b=0;b<3;b++){g.beginPath();g.moveTo(...q);g.lineTo(q[0]+3.3*Math.cos(b*2.094),q[1]+3.3*Math.sin(b*2.094));g.stroke()}}
   line(g,[[x+w*.37,z+.20,Y+2.78],[x+w*.63,z+.20,Y+2.78]],'#fcf6db',3);
   plane(g,x+.18,z+.18,w-.36,d-.36,Y+.015,'#dedbc9');
   for(let a=.30;a<w-.18;a+=.5)line(g,[[x+a,z+.18,Y+.02],[x+a,z+d-.18,Y+.02]],'#aaa99a',.65);
   for(let b=.30;b<d-.18;b+=.5)line(g,[[x+.18,z+b,Y+.02],[x+w-.18,z+b,Y+.02]],'#aaa99a',.65);
   let front=xx(w-1.48,1.30);
   box(g,front,z+.43,1.30,d-.86,Y,.13,'#bfc3bb','#8e9993');
   // Board is on the end wall facing the stage, seen edge-on in the fixed camera.
   let bx=xx(w-.23,.10);
   box(g,bx,z+1.35,.10,d-2.7,Y+1.12,1.20,'#30624e','#254e40');
   line(g,[[bx,z+1.35,Y+2.32],[bx,z+d-1.35,Y+2.32]],'#dbc7a1',1.7);
   for(let o of objs.slice().sort((a,b)=>a.z+a.d-b.z-b.d))drawObj(g,o,Y,dir);
   // Keep the existing two door openings and corridor railings from the base.
  }
  frames[k]=cv;
 }
 interiorFrame('ground',0);interiorFrame('upper',floorH);
 // Facade: add trim, brick coursing and subtle arch moulding without covering vegetation.
 function facade(){
  let [cv,g]=canvas(frames.outside), layer=document.createElement('canvas');
  layer.width=M.width;layer.height=700;
  let h=layer.getContext('2d');
  for(const r of rooms){
   const z=r.z+r.d+.04,x=r.x,w=r.w;
   for(let Y of [0,3.3]){
    face(h,x+.10,z,w-.20,Y+2.72,Y+2.83,'#f0e1b9');
    line(h,[[x+.05,z,Y+2.84],[x+w-.05,z,Y+2.84]],'#a48c62',1.1);
    const railZ=z+.94;
    for(let a=0;a<3;a++){
     let y=Y+.31+a*.12;line(h,[[x+.24,railZ,y],[x+w-.24,railZ,y]],'#79504670',.8);
     for(let u=.42+(a%2)*.22;u<w-.24;u+=.48)line(h,[[x+u,railZ,y],[x+u,railZ,y+.12]],'#e5b199aa',.65);
    }
    for(let u of [.14,w-.24]){
     face(h,x+u,railZ,.09,Y+.1,Y+2.75,'#a58d65');
     face(h,x+u-.05,railZ,.14,Y+.1,Y+2.75,'#ead9b1');
    }
    if(r.name.startsWith('B')&&Number(r.name.slice(1))<=2&&Y>0){
     for(let j=0;j<2;j++){let pts=[],cx=x+w*(j*.5+.25),rad=w*.205;
      for(let i=0;i<=16;i++){let a=Math.PI-i*Math.PI/16;pts.push([cx+Math.cos(a)*rad,railZ,Y+1.88+Math.sin(a)*.74])}
      line(h,pts,'#b49b70',3.8);line(h,pts,'#f5e6c6',2.25);
     }
    }
   }
  }
  let src=g.getImageData(0,0,M.width,700), ov=h.getImageData(0,0,M.width,700);
  for(let i=0;i<ov.data.length;i+=4){let r=src.data[i],gg=src.data[i+1],b=src.data[i+2];if(!(r>gg*1.02&&r>b*1.15&&r>95))ov.data[i+3]=0}
  h.putImageData(ov,0,0);g.drawImage(layer,0,0);
  frames.outside=cv;
 }
 facade();
 const oldBlocked=blockedAt;
 blockedAt=function(x,z,y){if(renderMode==='ground'&&rooms.some(r=>x>r.x&&x<r.x+r.w&&z>r.z&&z<r.z+r.d))return false;return oldBlocked(x,z,y)};
 const audit=layouts.map(({r,objs})=>({name:r.name,facing:r.facing,desks:objs.filter(o=>o.type==='desk').length,chairs:objs.filter(o=>o.type==='chair').length,doors:r.doors.length}));
 if(audit.some(a=>a.desks!==20||a.chairs!==40||a.doors!==2))throw new Error('Invalid classroom module');
 document.title='Nam Cường V16 · 2.5D';document.querySelector('h1 span').textContent='V16';
 let note=document.querySelector('#status .muted:last-child');if(note)note.textContent='V16 · 20 bàn / 40 ghế · bảng hướng sân khấu · nội thất tham chiếu';
 window.__v16Audit=audit;
}