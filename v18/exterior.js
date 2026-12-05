/* V18 exterior rebuild. Fixed 49-degree projection; preserve V17 interior and site. */
function rebuildExteriorV18(original){
 const W=M.width,H=Math.min(M.height,1250),S=M.scale,si=Math.sin(M.pitch),co=Math.cos(M.pitch);
 const cv=document.createElement('canvas');cv.width=M.width;cv.height=M.height;
 const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(original,0,0);
 const im=g.getImageData(0,0,W,H), pix=im.data, raw=depths.outside, Z=new Float32Array(W*H);
 const A=M.parts['Dãy A'],B=M.parts['Dãy B'],C=M.parts['Ban giám hiệu'],D=M.parts['Nhà đa năng'];
 const bounds=[A,B,C,D,M.parts['Cầu A–B'],M.parts['Cầu A–BGH'],M.parts['Cầu B–ĐN'],[37.0,8.2,5.8,6.0]];
 const hash=(x,y)=>((Math.imul(x|0,73856093)^Math.imul(y|0,19349663))>>>0)%997/997;
 const color=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
 let removed=0,triangles=0,drawn=0;
 for(let py=0;py<H;py++){
  const v=(py+.5)/S+M.ymin;
  for(let px=0;px<W;px++){
   let i=py*W+px,k=i*4,dep=(raw[k]*256+raw[k+1])/8-30;
   const x=(px+.5)/S+M.xmin,z=v*si+dep*co,y=-v*co+dep*si;
   Z[i]=dep;
   if(y<.10||!bounds.some(([a,b,w,d])=>x>=a-.38&&x<=a+w+.38&&z>=b-.38&&z<=b+d+.42))continue;
   // Protect leafy tree crowns and trunks at their original depth, not teal shutters.
   const r=pix[k],gr=pix[k+1],bl=pix[k+2];
   if(y>1.1&&gr>r*1.13&&gr>bl*1.30&&gr>42)continue;
   const zg=v/si,shade=hash(px>>2,py>>2)*9-4;
   const outside=zg<.5||x<0||x>80;
   const base=outside?[111,128,83]:[181,164,145];
   const joint=outside?0:((Math.abs(x/.45-Math.round(x/.45))<.035||Math.abs(zg/.45-Math.round(zg/.45))<.035)?-12:0);
   for(let c=0;c<3;c++)pix[k+c]=base[c]+shade+joint;
   Z[i]=zg*co-.08;removed++;
  }
 }
 const P=v=>{let [x,z,y]=v;return [(x-M.xmin)*S,(z*si-y*co-M.ymin)*S,z*co+y*si]};
 function triangle(a,b,c,hex,mat='plain'){
  triangles++;
  const p=P(a),q=P(b),r=P(c),rgb=color(hex),den=(q[1]-r[1])*(p[0]-r[0])+(r[0]-q[0])*(p[1]-r[1]);if(Math.abs(den)<.001)return;
  let l=Math.max(0,Math.floor(Math.min(p[0],q[0],r[0]))),R=Math.min(W-1,Math.ceil(Math.max(p[0],q[0],r[0]))),t=Math.max(0,Math.floor(Math.min(p[1],q[1],r[1]))),bot=Math.min(H-1,Math.ceil(Math.max(p[1],q[1],r[1])));
  for(let yy=t;yy<=bot;yy++)for(let xx=l;xx<=R;xx++){
   const u=((q[1]-r[1])*(xx+.5-r[0])+(r[0]-q[0])*(yy+.5-r[1]))/den;
   const v=((r[1]-p[1])*(xx+.5-r[0])+(p[0]-r[0])*(yy+.5-r[1]))/den, w=1-u-v;if(u<-.0001||v<-.0001||w<-.0001)continue;
   const d=u*p[2]+v*q[2]+w*r[2],i=yy*W+xx;if(d<Z[i]-.004)continue;
   let X=u*a[0]+v*b[0]+w*c[0],z=u*a[1]+v*b[1]+w*c[1],Y=u*a[2]+v*b[2]+w*c[2],shade=(hash(xx,yy)-.5)*4+(hash(xx>>3,yy>>3)-.5)*3;
   if(mat==='roofX'||mat==='roofZ'){const f=(mat==='roofX'?X:z)/.18;shade+=Math.sin(f*Math.PI*2)*8+(hash(xx>>5,yy>>5)-.5)*12;}
   if(mat==='brick'){const row=Math.floor(Y/.075);if(Y/.075-row<.09||((X+(row%2)*.115)/.23)%1<.045)shade+=23;}
   if(mat==='tile'){if(Math.abs(X/.45-Math.round(X/.45))<.024||Math.abs(z/.45-Math.round(z/.45))<.024)shade-=15;}
   if(mat==='concrete')shade+=(hash(xx>>4,yy>>4)-.5)*13+(hash(xx>>6,yy>>6)-.5)*21;
   if(mat==='plaster'){shade+=(hash(xx>>5,yy>>5)-.5)*7;if(Y%3.3<.16)shade-=9;}
   if(mat==='glass')shade+=Math.sin((X+z)*19)*2;
   const k=i*4;Z[i]=d;for(let j=0;j<3;j++)pix[k+j]=Math.max(0,Math.min(255,rgb[j]+shade));pix[k+3]=255;drawn++;
  }
 }
 const quad=(a,b,c,d,h,m)=>{triangle(a,b,c,h,m);triangle(a,c,d,h,m)};
 const cream='#e6d5ae',yellow='#d6b879',dark='#8f7750',green='#427e71',steel='#557e75';
 function local(x,z,w,d,dir){
  let L=dir==='S'?w:d,T=dir==='S'?d:w;
  const p=(u,v,y)=>dir==='S'?[x+u,z+v,y]:dir==='E'?[x+v,z+u,y]:[x+w-v,z+u,y];
  const q=(a,b,c,d,h,m)=>quad(p(...a),p(...b),p(...c),p(...d),h,m);
  const slab=(u,v,a,b,y,h,m)=>q([u,v,y],[u+a,v,y],[u+a,v+b,y],[u,v+b,y],h,m);
  const front=(u,v,a,y,h,c,m)=>q([u,v,y],[u+a,v,y],[u+a,v,y+h],[u,v,y+h],c,m);
  const side=(u,v,b,y,h,c,m)=>q([u,v,y],[u,v+b,y],[u,v+b,y+h],[u,v,y+h],c,m);
  function box(u,v,a,b,y,h,top=cream,f=yellow,s=dark,m='plain'){
   if(a<=0||b<=0||h<=0)return;
   slab(u,v,a,b,y+h,top,m);front(u,v+b,a,y,h,f,m);front(u,v,a,y,h,s,m);side(u,v,b,y,h,s,m);side(u+a,v,b,y,h,f,m);
  }
  function strip(a,b,th,c){ // flat ribbon in facade plane
   const du=b[0]-a[0],dy=b[2]-a[2],l=Math.hypot(du,dy)||1,nu=-dy/l*th/2,ny=du/l*th/2;
   q([a[0]+nu,a[1],a[2]+ny],[b[0]+nu,b[1],b[2]+ny],[b[0]-nu,b[1],b[2]-ny],[a[0]-nu,a[1],a[2]-ny],c);
  }
  function arch(u,v,a,y,spring,rise,th=.09){
   const pts=[[u,v,y],[u,v,y+spring]];
   for(let i=0;i<=24;i++){let t=Math.PI-i*Math.PI/24;pts.push([u+a/2+a/2*Math.cos(t),v,y+spring+rise*Math.sin(t)])}
   pts.push([u+a,v,y]);for(let i=1;i<pts.length;i++)strip(pts[i-1],pts[i],th,'#f4e9cd');
  }
  function shutter(u,v,a,y,h,door=false){
   front(u-.04,v,a+.08,y-.04,h+.08,'#ead7a5');front(u,v+.015,a,y,h,'#275749');
   front(u+.045,v+.025,a-.09,y+.045,h-.09,'#4a9784','plaster');
   for(let i=0;i<2;i++){let a0=u+.08+i*a*.48;front(a0,v+.035,a*.36,y+.13,h*.37,'#398371');front(a0,v+.035,a*.36,y+h*.54,h*.36,'#589f90');}
   front(u+a/2-.018,v+.05,.036,y+.04,h-.08,'#285b4c');
   if(door){front(u+a*.52,v+.06,.075,y+.90,.035,'#c7bd8a');front(u,v+.01,a,y+h+.10,.25,'#557f73');}
   else{for(let i=1;i<5;i++)front(u+a*i/5-.01,v+.055,.02,y+.06,h-.12,'#6c9d8c');}
  }
  function rail(u,v,a,y,brick){
   if(brick){box(u,v-.13,a,.16,y,.64,'#d6b39b','#aa634a','#98553f','brick');box(u-.02,v-.14,a+.04,.19,y+.64,.07,'#dcd5bc','#c4b897');}
   const lo=brick?.72:.09;
   for(let i=.08;i<a;i+=.22)box(u+i,v-.03,.023,.035,y+lo,.94-lo,'#9db8aa','#769b8f');
   box(u,v-.05,a,.08,y+.94,.045,'#7ea597','#567f74');
  }
  function roof(red=true){
   const e=.22,h=6.66;
   if(!red){box(-e,-e,L+2*e,T+2*e,h-.15,.18,'#9a9b91','#d9c393','#b9a780','concrete');for(let u of [0,L-.16])box(u,0,.16,T,h,.22,'#c1c0b5','#b8b6a8');for(let v of [0,T-.16])box(0,v,L,.16,h,.22,'#c1c0b5','#b8b6a8');return;}
   q([-e,-e,h],[L+e,-e,h],[L+e,T/2,h+1.34],[-e,T/2,h+1.34],'#b85d4d',dir==='S'?'roofX':'roofZ');
   q([-e,T/2,h+1.34],[L+e,T/2,h+1.34],[L+e,T+e,h],[-e,T+e,h],'#a64d41',dir==='S'?'roofX':'roofZ');
   triangle(p(-e,-e,h),p(-e,T/2,h+1.34),p(-e,T+e,h),'#d0b278');triangle(p(L+e,-e,h),p(L+e,T/2,h+1.34),p(L+e,T+e,h),'#c6a36c');
   box(-e,T/2-.07,L+2*e,.14,h+1.30,.11,'#bd6a57','#93463c');
   box(-e,T+e-.12,L+2*e,.12,h-.16,.17,'#d5c29a','#e3d2ac');
  }
  return {p,q,slab,front,side,box,arch,shutter,rail,roof,L,T};
 }
 function wing(name,a,dir,kind){
  const F=local(...a,dir),{L,T,box,front,side,shutter,arch,rail,roof,slab,q}=F;
  const corridor=1.15,back=T-corridor,rooms=kind==='A'||kind==='B'?5:3,bay=L/rooms;
  box(0,0,L,T,0,.16,'#c8b8a0','#bca582');
  // True recessed facade and open corridor: back walls, bay separators, individual openings.
  for(let fl=0;fl<2;fl++){
   const Y=.16+fl*3.25;
   box(0,0,L,.18,Y,3.03,cream,yellow,dark,'plaster');
   box(0,.18,.18,back-.18,Y,3.03,cream,yellow,dark,'plaster');
   box(L-.18,.18,.18,back-.18,Y,3.03,cream,yellow,dark,'plaster');
   slab(0,back,L,corridor,Y+.008,fl?'#b5b6a3':'#b47d60','tile');
   for(let i=0;i<rooms;i++){
    let u=i*bay,mid=i===Math.floor(rooms/2),hall=mid&&(kind==='A'||kind==='B');
    if(i>0)box(u,0,.15,back,Y,3.03,cream,yellow,dark,'plaster');
    if(hall){
     // Stair hall, visibly deep opening, actual stair tread geometry, metal cabinet beneath.
     front(u+.15,back-.62,bay-.30,Y,3.03,'#8a7859','plaster');
     for(let j=0;j<9;j++)box(u+.8,back-.60-j*.27,1.55,.27,Y+j*.18,.18,'#c9c0ae','#a99880');
     if(!fl){box(u+bay-2.03,back-.80,1.45,.55,Y,1.44,'#a0b3a4','#628f80');for(let j=1;j<3;j++)front(u+bay-2.03+j*.48,back-.24,.026,Y+.08,1.25,'#335e50');}
     else rail(u+.26,T-.06,bay-.52,Y,false);
    }else{
     // Doors and window shutters are on the recessed wall, not in the parapet.
     front(u+.15,back,bay-.30,Y,3.03,fl?'#c9ae76':'#c1a16a','plaster');
     if(kind==='A'||kind==='B'){
      shutter(u+.45,back+.02,1.05,Y,2.15,true);shutter(u+bay-1.50,back+.02,1.05,Y,2.15,true);
      shutter(u+1.96,back+.02,1.12,Y+.91,1.25);shutter(u+bay-3.12,back+.02,1.12,Y+.91,1.25);
     }else{
      shutter(u+.48,back+.02,1.13,Y,2.18,true);shutter(u+bay*.53,back+.02,1.42,Y+.91,1.28);
     }
     if(fl)rail(u+.18,T-.06,bay-.36,Y,kind==='A');
    }
    for(let v of [u+.08,u+bay-.26])box(v,T-.23,.20,.22,Y,3.03,'#efe3c5','#e2cca1','#c2ac7f','plaster');
    if(fl&&kind==='B'){
     if(hall)arch(u+.32,T+.015,bay-.64,Y+.06,1.69,1.02,.10);
     else{for(let j=0;j<2;j++)arch(u+.24+j*bay*.5,T+.015,bay*.5-.48,Y+.08,1.62,.94,.085);}
    }
    if(!fl&&hall){
     const uu=u+bay*.5;for(let j=0;j<3;j++)box(uu-1.25-j*.12,T+j*.24,2.5+j*.24,.25,0,.14*(3-j),'#ba8467','#a16e53');
    }
   }
   box(-.06,-.04,L+.12,T+.12,Y+3.03,.22,'#e1d4b7','#e6d9ba','#c8b595');
   front(-.06,T+.085,L+.12,Y+2.94,.085,'#af9972');
  }
  roof(kind!=='multi');
  if(kind==='B'){
   const u=L/2;
   // Photograph: shallow entrance canopy, roof tower with arched opening, two open pergola wings.
   box(u-1.55,T-.35,3.1,1.62,2.69,.27,'#92968d','#e2cd9f','#bfa77a','concrete');
   for(let k of [-1,1])box(u+k*1.23-.12,T+1.03,.24,.24,0,2.69,cream,yellow,dark);
   box(u-1.15,T*.5-1.05,2.3,2.12,6.7,1.56,'#c1c0b4','#d9c28f','#baa579');
   front(u-.64,T*.5+1.08,1.28,6.84,1.18,'#5a6357');arch(u-.70,T*.5+1.10,1.4,6.79,.57,.74,.10);
   box(u-1.36,T*.5-1.18,2.72,2.48,8.26,.18,'#999b91','#d6d4c3','#acaa9b','concrete');
   for(let k of [-1,1]){
    let a=k<0?u-3.5:u+1.36,b=k<0?u-1.36:u+3.5;
    for(let x of [a,b])for(let z of [T*.5-1.03,T*.5+1.18])box(x-.08,z,.16,.16,6.76,1.55,'#edece0','#ddd9c9');
    for(let z of [T*.5-1.03,T*.5+1.18])box(a,z,b-a,.12,8.26,.12,'#8c9890','#6a8278');
    for(let x=a;x<b+.02;x+=.37)box(x,T*.5-1.08,.085,2.42,8.31,.09,'#9ca59c','#718378');
   }
  }
  if(kind==='admin'){
   const u=L/2;
   // Tall central glazed arch visible in the administration wing reference.
   box(u-1.78,T-.10,3.56,.27,0,6.43,'#eee5d0','#e8d9b9','#c9b998');
   front(u-1.25,T+.18,2.5,3.48,2.04,'#789993','glass');arch(u-1.25,T+.20,2.5,3.48,1.55,.85,.12);
   for(let j=1;j<4;j++)front(u-1.25+j*.625,T+.20,.045,3.50,2.0,'#e8e7d7');
   front(u-1.25,T+.21,2.5,4.50,.06,'#e8e7d7');
   box(u-1.68,T-.04,3.36,.78,2.75,.19,'#b8b7a9','#e4d3ad');
   for(let j=0;j<3;j++)box(u-1.45-j*.13,T+j*.24,2.9+j*.26,.25,0,.13*(3-j),'#b88165','#a66f55');
  }
  if(kind==='multi'){
   // Flat weathered roof; shallow courtyard-facing projecting landings only.
   for(let u of [L*.22,L*.50,L*.78]){
    box(u-1.13,T-.10,2.26,.83,3.27,.19,'#b3b4a7','#d8c39c','#b4a37e','concrete');rail(u-1.03,T+.65,2.06,3.46,false);
    for(let k of [-1,1])box(u+k*.92-.07,T+.53,.14,.14,0,3.27,cream,yellow,dark);
   }
   for(let u of [1.1,L*.5,L-1.1])box(u,T-.26,.15,.15,6.72,.42,'#eeeae0','#e2ddcd');
  }
  return F;
 }
 wing('A',A,'S','A');wing('B',B,'S','B');wing('admin',C,'E','admin');wing('multi',D,'W','multi');
 // Three links use the existing footprints, and the central steel bridge is uncovered.
 for(const n of ['Cầu A–B','Cầu A–BGH','Cầu B–ĐN']){
  const F=local(...M.parts[n],'S');F.box(0,0,F.L,F.T,3.24,.16,'#b0b3a4','#7a8b83');F.rail(0,F.T-.05,F.L,3.40,false);
  if(n==='Cầu A–B'){F.box(0,0,F.L,F.T,0,3.21,cream,yellow,dark,'plaster');F.shutter(F.L*.25,F.T+.02,F.L*.50,.13,2.10,true);}
 }
 // Stage canopy: genuinely curved ribs and translucent-looking surface with rear backdrop.
 const st=local(37.37,9.92,5.04,2.19,'S'),w=st.L,d=st.T;
 st.box(-.12,-.05,w+.24,d+.16,0,.40,'#b88b71','#a86f53');st.box(.08,0,w-.16,.12,.40,2.10,'#d9c49d','#365c50');
 for(let i=0;i<3;i++)st.box(-.15-i*.10,d+i*.17,w+.30+i*.20,.18,0,.12*(3-i),'#bd8e70','#a36d55');
 const yy=u=>2.71+.80*Math.sin(Math.PI*u/w);
 for(let i=0;i<36;i++){
  const a=i*w/36,b=(i+1)*w/36;
  st.q([a,-.10,yy(a)],[b,-.10,yy(b)],[b,d+.10,yy(b)],[a,d+.10,yy(a)],i%3===0?'#319daf':'#268b9e','glass');
  for(let v of [-.10,d*.30,d*.65,d+.10])st.q([a,v-.025,yy(a)+.015],[b,v-.025,yy(b)+.015],[b,v+.025,yy(b)+.015],[a,v+.025,yy(a)+.015],'#305b5b');
 }
 for(let u of [.10,w-.26])st.box(u,d-.08,.16,.18,.38,2.34,'#e8ddba','#e9e2c8');
 st.front(.41,d+.115,w-.82,2.65,.30,'#a24436');st.front(.49,d+.121,w-.98,2.70,.06,'#e3c280');
 g.putImageData(im,0,0);frames.outside=cv;
 for(let i=0;i<Z.length;i++){let d=Math.max(0,Math.min(65535,Math.round((Z[i]+30)*8)));raw[i*4]=d>>8;raw[i*4+1]=d&255;}
 const audit={triangles,removed,drawn,buildings:4,links:3,stage:true,projection:49};
 if(removed<100||drawn<1000||triangles<1000)throw Error('V18 render incomplete');
 return audit;
}
function upgradeV18(original){
 const before=frames.outside,backup=depths.outside.slice(0,Math.min(M.height,1250)*M.width*4);
 try{
  const audit=rebuildExteriorV18(original);
  window.__v18Audit=audit;
  document.title='Nam Cường V18 · Kiến trúc';
  document.querySelector('h1 span').textContent='V18';
  const note=document.querySelector('#status .muted:last-child');if(note)note.textContent='V18 · dựng lại ngoại thất 4 khối nhà · nội thất V17';
  // Compare the same camera / same position, only the exterior changes.
  const after=frames.outside,afterDepth=depths.outside.slice(0,backup.length);let old=false;
  const btn=document.createElement('button');btn.textContent='So sánh V17';
  btn.onclick=()=>{old=!old;frames.outside=old?before:after;depths.outside.set(old?backup:afterDepth,0);btn.textContent=old?'Trở lại V18':'So sánh V17';btn.classList.toggle('active',old);setState('overview');pan=proj(40,16,0);zoom=3.2;};
  document.querySelector('.tools').append(btn);
  const detail=document.createElement('button');detail.textContent='Xem kiến trúc';
  detail.onclick=()=>{setState('overview');pan=proj(40,16,0);zoom=3.2;};document.querySelector('.tools').append(detail);
  // Start on a closer fixed-camera view, so the rebuilt facade is visible.
  setState('overview');pan=proj(40,16,0);zoom=2.8;
 }catch(e){frames.outside=before;depths.outside.set(backup,0);window.__v18Error=String(e);console.error('V18',e);document.querySelector('#info').textContent='V18 lỗi kết xuất, đang dùng V17 dự phòng.';}
}