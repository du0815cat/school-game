/* V19: school atmosphere; no collision or layout edits. */
function upgradeV19(){
 const W=M.width,H=M.height,S=M.scale,si=Math.sin(M.pitch),co=Math.cos(M.pitch);
 const audit={version:19,groundPixels:0,shadowPixels:0,books:0,posters:0,roomLayers:0};
 const noise=(x,y)=>((Math.imul(x|0,73856093)^Math.imul(y|0,19349663))>>>0)%1009/1009;
 const clamp=v=>Math.max(0,Math.min(255,v));
 const canvas=src=>{if(src instanceof HTMLCanvasElement)return src;const cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.getContext('2d').drawImage(src,0,0);return cv};
 const raw=depths.outside;
 const heightAt=(x,y)=>{if(x<0||x>=W||y<0||y>=H)return 0;const i=(y*W+x)*4;return -(y/S+M.ymin)*co+((raw[i]*256+raw[i+1])/8-30)*si};
 const out=canvas(frames.outside),g=out.getContext('2d',{willReadFrequently:true});
 for(let start=0;start<H;start+=96){
  const rows=Math.min(96,H-start),im=g.getImageData(0,start,W,rows),d=im.data;
  for(let yy=0;yy<rows;yy++)for(let x=0;x<W;x++){
   const y=yy+start,idx=(yy*W+x)*4,i=(y*W+x)*4;
   const dep=(raw[i]*256+raw[i+1])/8-30,ht=-(y/S+M.ymin)*co+dep*si;
   if(Math.abs(ht)>.24)continue;
   const X=x/S+M.xmin,Z=(y/S+M.ymin)*si+dep*co;
   if(!inside(X,Z))continue;
   const R=d[idx],G=d[idx+1],B=d[idx+2];
   const paving=R>G*.97&&G>B*1.03&&R>95,vegetation=G>R*1.06&&G>B*1.12;
   if(!paving&&!vegetation)continue;
   let tex=(noise(x,y)-.5)*8+(noise(x>>3,y>>3)-.5)*7+(noise(x>>6,y>>6)-.5)*9;
   if(paving){
    if(Math.abs(X/.48-Math.round(X/.48))<.027||Math.abs(Z/.48-Math.round(Z/.48))<.027)tex-=9;
    if(noise(Math.floor(X/.48),Math.floor(Z/.48))>.84)tex-=4;
   }else tex+=(noise(x>>1,y>>1)-.5)*8;
   let shade=0;
   if(heightAt(x-8,y-4)>.6)shade+=.045;
   if(heightAt(x-17,y-8)>.6)shade+=.045;
   if(heightAt(x-28,y-13)>.6)shade+=.045;
   if(shade)audit.shadowPixels++;
   const warmth=(noise(x>>7,y>>7)-.5)*3;
   d[idx]=clamp(R*(1-shade)+tex+warmth+3);d[idx+1]=clamp(G*(1-shade)+tex+1);d[idx+2]=clamp(B*(1-shade*.65)+tex-warmth-1);
   audit.groundPixels++;
  }
  g.putImageData(im,0,start);
 }
 frames.outside=out;
 function poly(g,pts,fill,stroke){g.beginPath();pts.forEach((p,i)=>{const q=proj(...p);if(i)g.lineTo(...q);else g.moveTo(...q)});g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=.65;g.stroke()}}
 function line(g,pts,color,width=1){g.beginPath();pts.forEach((p,i)=>{const q=proj(...p);if(i)g.lineTo(...q);else g.moveTo(...q)});g.strokeStyle=color;g.lineWidth=width;g.stroke()}
 function plane(g,x,z,w,d,y,color,stroke){poly(g,[[x,z,y],[x+w,z,y],[x+w,z+d,y],[x,z+d,y]],color,stroke)}
 function wall(g,x,z,w,y,h,color){poly(g,[[x,z,y],[x+w,z,y],[x+w,z,y+h],[x,z,y+h]],color)}
 for(const [key,Y] of [['ground',0],['upper',3.3]]){
  const cv=canvas(frames[key]),h=cv.getContext('2d');h.save();
  for(const r of M.rooms){
   const dir=r.name.startsWith('A')?1:-1,xx=(u,w)=>dir===1?r.x+u:r.x+r.w-u-w;
   const colors=['#e8dbaf','#476e8a','#b95343','#759175','#e5e3d8'];
   for(let j=0;j<5;j++)for(let k of [.65,2.12,4.05,5.52]){
    const v=noise(j+Math.floor(r.x),Math.floor(k*100)+Math.floor(r.z));if(v<.28)continue;
    const x=xx(1.14+j*.91,.43),z=r.z+k,bx=x+.07,bz=z+.19+(v>.7?.45:0),y=Y+.752;
    plane(h,bx+.02,bz+.02,.25,.28,y,'#755d4255');
    plane(h,bx,bz,.25,.28,y+.012,colors[Math.floor(v*5)],'#554d3c');
    line(h,[[bx+.035,bz+.03,y+.016],[bx+.035,bz+.25,y+.016]],'#f5e7c4',.8);
    if(v>.65){plane(h,bx+.065,bz+.04,.15,.16,y+.017,'#f7efdd');for(let i=0;i<3;i++)line(h,[[bx+.08,bz+.07+i*.04,y+.02],[bx+.19,bz+.07+i*.04,y+.02]],'#aab0a0',.45)}
    audit.books++;
   }
   const pz=r.z+.205,px=r.x+.22;
   wall(h,px,pz,.37,Y+1.68,.58,'#846f51');wall(h,px+.035,pz+.008,.30,Y+1.72,.50,'#ede2c7');
   for(let i=0;i<4;i++)wall(h,px+.07,pz+.012,.22,Y+1.8+i*.09,.035,colors[(i+Math.floor(r.x))%5]);
   audit.posters++;audit.roomLayers++;
  }
  h.restore();frames[key]=cv;
 }
 const style=document.createElement('style');style.textContent='#game{transition:filter .5s ease}body.v19-warm #game{filter:sepia(.13) saturate(1.1) brightness(1.035)}body.v19-cloud #game{filter:saturate(.76) contrast(.94) brightness(.99)}body.v19-afternoon #game{filter:sepia(.23) saturate(1.19) contrast(1.04) brightness(.91)}';
 document.head.append(style);
 const tools=document.querySelector('.tools');
 for(const b of Array.from(tools.querySelectorAll('button')))if(b.textContent==='So sánh V17'||b.textContent==='Xem kiến trúc')b.remove();
 const options=[['warm','Nắng sớm'],['cloud','Trời dịu'],['afternoon','Chiều vàng']];
 const toggle=document.createElement('button');let mode=0;
 function apply(){for(const [v] of options)document.body.classList.remove('v19-'+v);document.body.classList.add('v19-'+options[mode][0]);toggle.textContent='Ánh sáng: '+options[mode][1]}
 toggle.onclick=()=>{mode=(mode+1)%options.length;apply()};apply();tools.append(toggle);
 const previous=document.createElement('button');previous.textContent='Bản V18';previous.onclick=()=>{location.href='./v18.html'};tools.append(previous);
 document.title='School Map V19 · Mùa thu';document.querySelector('h1 span').textContent='V19';
 const note=document.querySelector('#status .muted:last-child');if(note)note.textContent='V19 · vật liệu sân · bóng mềm · lớp học có chi tiết · 3 chế độ ánh sáng';
 const eyebrow=document.querySelector('.eyebrow');if(eyebrow)eyebrow.textContent='MỘT NGÀY Ở TRƯỜNG';
 window.__v19Audit=audit;setState('overview');zoom=1.12;pan=null;
}
