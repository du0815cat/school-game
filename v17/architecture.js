/* V17.0 — independent 2.5D architecture layers; no new campus footprint. */
function upgradeV17(){
 const halls=window.__v17Halls, rooms=M.rooms;
 const col={wall:'#dfc38d',light:'#eee3c7',shadow:'#a48d61',dark:'#5b6552',green:'#40877d',steel:'#3c7165',brick:'#a6634a',concrete:'#a6a5a0',stone:'#c6c1b5'};
 const clipH=Math.min(M.height,1050);
 function layer(w=M.width,h=clipH){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
 function copy(im){let c=layer(M.width,M.height);c.getContext('2d').drawImage(im,0,0);return c}
 function path(g,p,fill,stroke,width=1){g.beginPath();p.forEach((v,i)=>{const q=proj(...v);i?g.lineTo(...q):g.moveTo(...q)});if(fill){g.closePath();g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.lineJoin='round';g.lineCap='round';g.stroke()}}
 function line(g,p,c,w=1){path(g,p,null,c,w)}
 function floor(g,x,z,w,d,y,c,s){path(g,[[x,z,y],[x+w,z,y],[x+w,z+d,y],[x,z+d,y]],c,s)}
 function wall(g,x,z,w,y,h,c,s){path(g,[[x,z,y],[x+w,z,y],[x+w,z,y+h],[x,z,y+h]],c,s)}
 function box(g,x,z,w,d,y,h,top,front){wall(g,x,z+d,w,y,h,front);floor(g,x,z,w,d,y+h,top,'#645a493b')}
 function arch(g,x,z,w,y,spring,rise){
  const p=[[x,z,y],[x,z,y+spring]];
  for(let i=0;i<=24;i++){let a=Math.PI-i*Math.PI/24;p.push([x+w/2+w/2*Math.cos(a),z,y+spring+rise*Math.sin(a)])}
  p.push([x+w,z,y]);line(g,p,'#8b795b',4.2);line(g,p,'#f7efdc',2.6);
 }
 function rail(g,x,z,w,y){
  line(g,[[x,z,y+.93],[x+w,z,y+.93]],'#5d8075',2.3);
  line(g,[[x,z,y+.12],[x+w,z,y+.12]],'#497268',1.2);
  for(let u=.13;u<w;u+=.23)line(g,[[x+u,z,y+.12],[x+u,z,y+.9]],'#6e9b90',1.05);
 }
 function label(g,x,z,y,w,h,txt,fs){
  wall(g,x,z,w,y,h,'#9e3e31','#d6b67b');
  let q=proj(x+w/2,z,y+h*.5);g.fillStyle='#f4dc85';g.font='bold '+fs+'px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,q[0],q[1],w*M.scale*.94);
 }
 function stepRun(g,x,z,w,d,y,h,n,reverse=false){
  const heightAt=i=>y+h*(reverse?i/n:1-i/n);
  for(let i=0;i<n;i++){
   let zz=z+i*d/n, yy=y+h*(reverse?(i+1)/n:(n-i)/n);
   box(g,x,zz,w,d/n,yy-h/n,h/n,'#d0c5b3','#a88d78');
   line(g,[[x,zz+d/n,yy],[x+w,zz+d/n,yy]],'#eee2cc',1);
  }
  for(let a of [0,w]){
   for(let i=0;i<=n;i++){
    if(i%2!==0&&i!==n)continue;
    let zz=z+i*d/n,yy=heightAt(i);
    line(g,[[x+a,zz,yy],[x+a,zz,yy+.72]],col.steel,1.8);
   }
   line(g,[[x+a,z,heightAt(0)+.72],[x+a,z+d,heightAt(n)+.72]],col.steel,2.5);
  }
 }
 function cabinet(g,x,z,w,d,y,h){
  box(g,x,z,w,d,y,h,'#9cb5a6','#56867b');
  wall(g,x+.04,z+d+.015,w-.08,y+.05,h-.11,'#73988a','#355f55');
  for(let j=1;j<3;j++)line(g,[[x+w*j/3,z+d+.02,y+.07],[x+w*j/3,z+d+.02,y+h-.05]],'#3d6a5d',1.5);
  for(let j=0;j<3;j++)line(g,[[x+w*(j+.72)/3,z+d+.025,y+h*.50],[x+w*(j+.72)/3,z+d+.025,y+h*.62]],'#d4d4c4',2);
 }
 function shutter(g,x,z,w,y,h){
  wall(g,x,z,w,y,h,'#315e54','#8bb3a1');
  for(let u=0;u<w;u+=.16){let v=Math.min(w,u+.32);
   line(g,[[x+u,z,y],[x+v,z,y+h]],'#73a193',1.1);
   line(g,[[x+u,z,y+h],[x+v,z,y]],'#73a193',1.1);
  }
 }
 function drawHall(g,r,Y){
  const x=r.x,z=r.z,w=r.w,d=r.d,f=z+d;
  floor(g,x+.19,z+.19,w-.38,d-.38,Y+.02,'#c9c0ab');
  for(let u=.3;u<w-.2;u+=.5)line(g,[[x+u,z+.2,Y+.025],[x+u,f-.2,Y+.025]],'#9d9888',.8);
  for(let v=.3;v<d-.2;v+=.5)line(g,[[x+.2,z+v,Y+.025],[x+w-.2,z+v,Y+.025]],'#9d9888',.8);
  wall(g,x+.19,z+.19,w-.38,Y,2.9,'#d0b785');
  const sx=x+.8,sw=1.45,sz=z+1.1,run=3.65;
  if(Y===0){
   cabinet(g,sx,z+2.65,sw,.54,0,1.35);
   stepRun(g,sx,sz,sw,run,0,1.65,9);
   box(g,sx,sz- .83,sw*2+.23,.83,1.49,.16,'#d0c5b3','#a88d78');
   stepRun(g,sx+sw+.23,sz,sw,run,1.65,1.65,9,true);
   shutter(g,x+w-1.38,z+2.55,.92,0,2.08);
   M.collision.push([sx,sz-.83,sx+sw*2+.23,sz+run],[x+w-1.38,z+2.55,x+w-.46,z+2.68]);
  }else{
   floor(g,sx,sz-.83,sw*2+.23,run+.83,Y+.03,'#817f6d');
   stepRun(g,sx+sw+.23,sz,sw,run,1.65,1.65,9,true);
   rail(g,sx,sz+run,sw+.23,Y);
  }
  // Solid end columns frame the open central hall.
  for(let u of [.18,w-.42])box(g,x+u,f-.12,.24,.24,Y,2.9,col.light,col.wall);
 }
 function hallFront(g,r){
  const x=r.x,w=r.w,z=r.z+r.d+.05;
  for(let Y of [0,3.3]){
   wall(g,x+.35,z,w-.7,Y+.13,2.68,'#83765d');
   wall(g,x+.65,z+.02,w-1.3,Y+.16,2.4,'#555447');
   let sx=x+.85;
   for(let i=0;i<9;i++){let yy=Y+.12+i*.17;wall(g,sx,z+.04+i*.014,1.65,yy,.09,'#c8bba4')}
   if(Y===0){cabinet(g,x+w-2.08,z-.21,1.53,.28,Y,1.33);shutter(g,x+.62,z+.04,1.55,Y+.05,2.05)}
   else{rail(g,x+.33,z+.95,w-.66,Y+.08)}
   for(let u of [.12,w-.36])box(g,x+u,z+.85,.24,.26,Y+.04,2.77,col.light,col.wall);
   if(r.name[0]==='B'&&Y>0)arch(g,x+.28,z+.95,w-.56,Y+.08,1.75,.91);
   box(g,x+.13,z+.25,w-.26,.92,Y+2.83,.16,col.light,col.shadow);
  }
  // B3's projecting concrete canopy and the two stepped treads at the entry.
  const q=x+w/2, cw=r.name[0]==='B'?3.05:2.45;
  for(let i=2;i>=0;i--)box(g,q-cw/2-i*.13,z+.8+i*.28,cw+i*.26,.30,0,.13*(3-i),'#ad7a60','#805b4a');
  if(r.name[0]==='B'){
   box(g,q-cw/2,z+.42,cw,1.42,2.72,.28,'#a6a69d','#dfc593');
   for(let k of [-1,1])box(g,q+k*(cw/2-.26)-.12,z+1.58,.24,.24,0,2.72,col.light,col.wall);
  }
 }
 function frontage(g,r){
  const x=r.x,w=r.w,z=r.z+r.d+.99;
  for(let Y of [0,3.3]){
   // Recessed slab edge and paired posts; the A facade is mostly rectangular.
   wall(g,x,z,w,Y+2.70,.18,'#e5d5b1');
   wall(g,x,z+.02,w,Y+2.64,.065,'#96835e');
   for(let u of [.12,w*.5-.09,w-.30]){
    box(g,x+u,z-.14,.18,.18,Y+.10,2.59,col.light,col.wall);
    line(g,[[x+u+.04,z+.05,Y+.14],[x+u+.04,z+.05,Y+2.63]],'#f7ebce',1);
   }
   if(Y===3.3){
    if(r.name[0]==='B'){
     for(let j=0;j<2;j++)arch(g,x+.21+j*w*.5,z+.05,w*.5-.42,Y+.12,1.69,.87);
     rail(g,x+.22,z+.09,w-.44,Y+.07);
    }else{
     wall(g,x+.18,z+.06,w-.36,Y+.09,.66,col.brick);
     for(let i=1;i<5;i++)line(g,[[x+.18,z+.07,Y+.09+i*.13],[x+w-.18,z+.07,Y+.09+i*.13]],'#d3a68b',.65);
     for(let j=0;j<4;j++)for(let u=.45+(j%2)*.19;u<w-.22;u+=.46)line(g,[[x+u,z+.08,Y+.12+j*.13],[x+u,z+.08,Y+.22+j*.13]],'#c28c72',.65);
     line(g,[[x+.18,z+.08,Y+.79],[x+w-.18,z+.08,Y+.79]],'#d9e2cb',2);
    }
   }
  }
 }
 function roofFeature(g,r){
  const x=r.x+r.w/2,z=r.z+4.05;
  // Stair tower and horizontal pergola, visible in the B-wing flycam.
  box(g,x-1.14,z-.93,2.28,2.20,6.25,1.74,'#b5b0a4','#d8c49d');
  wall(g,x-.61,z+1.28,1.22,6.36,1.22,'#6a6857');
  arch(g,x-.69,z+1.29,1.38,6.35,.64,.66);
  box(g,x-1.36,z-.99,2.72,2.43,7.99,.21,'#a5a59b','#e0d9c6');
  for(let k of [-1,1]){
   let a=k<0?x-3.65:x+1.36, b=k<0?x-1.36:x+3.65;
   for(let u of [a,b])for(let v of [-.83,1.31])box(g,u-.07,z+v,.14,.14,6.35,1.68,'#e5e2d6','#d6d5cc');
   for(let v of [-.83,1.31])line(g,[[a,z+v,8.04],[b,z+v,8.04]],'#63756c',3.2);
   for(let u=a;u<=b+.02;u+=.42)line(g,[[u,z-.96,8.07],[u,z+1.42,8.07]],'#758079',2.4);
  }
  label(g,x-3.37,r.z+r.d+1.08,5.94,6.74,.42,'TẤT CẢ VÌ HỌC SINH THÂN YÊU!',10);
 }
 function stage(g){
  // Existing podium footprint; canopy is distinct from the open A-B bridge.
  const x=37.37,w=5.04,z=9.92,d=2.19,base=2.63,rise=.82;
  const yy=u=>base+rise*Math.sin(Math.PI*u/w);
  for(let j=0;j<24;j++){
   let a=j*w/24,b=(j+1)*w/24;
   path(g,[[x+a,z,yy(a)],[x+b,z,yy(b)],[x+b,z+d,yy(b)],[x+a,z+d,yy(a)]],j%4===0?'#359aaa':'#258a9e');
  }
  for(let v of [0,d*.33,d*.66,d]){
   let p=[];for(let j=0;j<=24;j++){let u=j*w/24;p.push([x+u,z+v,yy(u)])}line(g,p,'#244f51',2.0);
  }
  for(let u of [0,w*.25,w*.5,w*.75,w])line(g,[[x+u,z,yy(u)],[x+u,z+d,yy(u)]],'#70bcc0',1.2);
  for(let u of [.13,w-.29]){
   box(g,x+u,z+d-.06,.16,.16,.12,base-.12,'#e4e4cc','#e8debf');
   for(let k=0;k<5;k++)wall(g,x+u+.025,z+d+.105,.11,.54+k*.30,.12,'#bd6e42');
  }
  label(g,x+.45,z+d+.045,base-.15,w-.90,.36,'ĐOÀN KẾT · ĐỔI MỚI · THI ĐUA',7);
 }
 function rightWing(g){
  let [x,z,w,d]=M.parts['Nhà đa năng'];
  // Flat roof retained; add the observed shallow eaves and courtyard-side terraces.
  box(g,x-.28,z+.1,.40,d-.2,6.24,.18,'#bcbab1','#d4c39d');
  for(let v of [z+2.1,z+9.0,z+15.5]){
   box(g,x-.84,v,.88,2.45,3.18,.19,'#bcb7a5','#d9c18e');
   for(let a of [v+.12,v+2.26])box(g,x-.76,a,.16,.16,0,3.18,col.light,col.wall);
  }
  for(let v of [z+2.0,z+d*.49,z+d-2.0]){
   box(g,x+.23,v,.13,.13,6.42,.43,'#e8e5d9','#d8d7cc');
  }
 }
 function overlay(frame,draw,protectRoof){
  const cv=copy(frames[frame]),g=cv.getContext('2d'),l=layer(),h=l.getContext('2d');
  draw(h);
  const src=g.getImageData(0,0,M.width,clipH),data=h.getImageData(0,0,M.width,clipH);
  for(let i=0;i<data.data.length;i+=4){
   if(!data.data[i+3])continue;
   const r=src.data[i],G=src.data[i+1],b=src.data[i+2];
   const foliage=G>r*1.065&&G>b*1.25&&G>37;
   const roof=protectRoof&&r>G*1.35&&r>b*1.45;
   if(foliage||roof)data.data[i+3]=0;
  }
  h.putImageData(data,0,0);g.drawImage(l,0,0);frames[frame]=cv;
 }
 // Draw both stair halls as actual room cutaways instead of dressing over desks.
 for(let [k,Y] of [['ground',0],['upper',3.3]]){
  const cv=copy(frames[k]),g=cv.getContext('2d');
  for(let r of halls)drawHall(g,r,Y);
  frames[k]=cv;
 }
 overlay('outside',g=>{for(let r of rooms)frontage(g,r);for(let r of halls)hallFront(g,r)},true);
 overlay('outside',g=>{roofFeature(g,halls.find(r=>r.name[0]==='B'));rightWing(g);stage(g)},false);
 // Existing movement uses allowed(), not blockedAt(); the latter is the avatar occlusion test.
 // Keep all furniture collision boxes generated by V16 and new stair obstacles.
 const audit={rooms:rooms.length,stairs:halls.map(r=>r.name[0]),deskCount:rooms.reduce((a,r)=>a+r.deskCount,0),chairCount:rooms.reduce((a,r)=>a+r.chairCount,0),stage:true,roofTower:'B',upperPlayable:false};
 if(audit.rooms!==8||audit.stairs.length!==2||audit.deskCount!==160||audit.chairCount!==320)throw Error('V17: inconsistent layout');
 window.__v17Audit=audit;
 document.title='Nam Cường V17 · Kiến trúc';
 document.querySelector('h1 span').textContent='V17';
 const n=document.querySelector('#status .muted:last-child');if(n)n.textContent='V17 · 2 sảnh cầu thang · kiến trúc theo ảnh thật · tầng 2 quan sát';
 document.getElementById('info').textContent='WASD · Shift · Cuộn zoom. Sảnh giữa A/B đã dựng; cầu thang chưa dùng để chuyển tầng.';
}