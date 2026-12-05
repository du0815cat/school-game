/* V17: same site and fixed projection. Central bays are provisional stair halls. */
function prepareV17(){
 const halls=M.rooms.filter(r=>/^[AB]3$/.test(r.name));
 if(halls.length!==2)throw Error('V17: missing central bays');
 window.__v17Halls=halls;
 M.rooms=M.rooms.filter(r=>!halls.includes(r));
 // Remove furniture in central bays and the old classroom-facing partition.
 // Preserve side and rear structural walls, and all other campus obstacles.
 M.collision=M.collision.filter(a=>!halls.some(r=>{
  const [x,z,X,Z]=a, e=.17, front=r.z+r.d;
  const furniture=x>r.x+e&&X<r.x+r.w-e&&z>r.z+e&&Z<front-e;
  const facade=x>=r.x-.001&&X<=r.x+r.w+.001&&z>=front-.24&&Z<=front+.02;
  return furniture||facade;
 }));
 for(const opt of Array.from(document.getElementById('rooms').options)){
  if(/^Phòng [AB]3\b/.test(opt.textContent))opt.remove();
 }
 for(const r of halls){
  const o=document.createElement('option');
  o.textContent='Sảnh cầu thang '+r.name[0]+' (tầng 1)';
  o.value=JSON.stringify([r.x+r.w*.5,r.z+r.d+.55]);
  document.getElementById('rooms').append(o);
 }
}