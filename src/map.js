import * as THREE from 'three';

const mat = (color, roughness = .88, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
export class CoastMap {
  constructor(scene, theme, lowGraphics = false) {
    this.scene = scene; this.solids = []; this.lamps = []; this.windows = []; this.lowGraphics = lowGraphics;
    this.materials = { road: mat(0x252a3a), sidewalk: mat(0x88858a), sand: mat(0xe7c28d), grass: mat(0x467d63), water: new THREE.MeshStandardMaterial({ color: 0x228db2, roughness: .28, metalness: .08 }), building: [0x66738b, 0xf28087, 0x72b3ac, 0xd2a470, 0x8d7db5].map(c => mat(c)) };
    this.build(theme);
  }
  box(x,y,z,w,h,d,material,solid=false) {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material); o.position.set(x,y,z); o.castShadow = true; o.receiveShadow = true; this.scene.add(o);
    if (solid) this.solids.push({ x, z, w, d }); return o;
  }
  tower(x,z,w,h,d,material,solid=false,roof=true) {
    const body=new THREE.Mesh(new THREE.CylinderGeometry(.88,1,h,8,1),material);
    body.position.set(x,h/2,z); body.scale.set(w/2,1,d/2); body.rotation.y=Math.PI/8;
    body.castShadow=true; body.receiveShadow=true; this.scene.add(body);
    if(roof&&h>12){const cap=new THREE.Mesh(new THREE.ConeGeometry(Math.max(w,d)*.38,Math.min(3,h*.1),8),material);cap.position.set(x,h+Math.min(1.5,h*.03),z);cap.castShadow=true;this.scene.add(cap);}
    if(solid)this.solids.push({x,z,w:w*.82,d:d*.82});
    return body;
  }
  plane(x,z,w,d,material,y=0) { const o = new THREE.Mesh(new THREE.PlaneGeometry(w,d), material); o.rotation.x=-Math.PI/2; o.position.set(x,y,z); o.receiveShadow=true; this.scene.add(o); return o; }
  build(theme) {
    this.plane(0,0,240,220,mat(0x4c8566));
    this.plane(0,82,240,56,this.materials.sand,.02); this.plane(0,106,240,12,mat(0xd5b57e),.03);
    const sea=this.plane(0,137,240,50,this.materials.water,.01); sea.material.side=THREE.DoubleSide;
    // road spine, boardwalk, cross streets and sidewalks
    for (const z of [-58,-20,18,56]) { this.plane(0,z,220,12,this.materials.road,.04); this.plane(0,z-9,220,5,this.materials.sidewalk,.06); this.plane(0,z+9,220,5,this.materials.sidewalk,.06); }
    for (const x of [-90,-55,-20,15,50,85]) this.plane(x,5,9,145,this.materials.road,.045);
    for (let x=-108;x<=108;x+=7) { this.box(x,.06,-58,.35,.1,3.2,mat(0xd7d6ce)); this.box(x,.06,-20,.35,.1,3.2,mat(0xd7d6ce)); }
    // downtown skyline on west side and colourful low-rise blocks inland
    const seed=(n)=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
    let n=1;
    for (let x=-96;x<=-27;x+=14) for (const z of [-47,-30,-8,10,30,48]) {
      const tall=z<15, h=tall? 15+seed(n++)*27 : 5+seed(n++)*4, w=8+seed(n++)*4, d=10+seed(n++)*4;
      this.tower(x,z,w,h,d,this.materials.building[Math.floor(seed(n++)*this.materials.building.length)],true,tall);
      if(tall) { const wm=mat(0x283548,.3,{emissive:0x111b32,emissiveIntensity:.5}); for(let yy=4;yy<h-2;yy+=4) for(let xx=-w/2+1;xx<w/2-1;xx+=2.6){const win=this.box(x+xx,yy,z+d*.43,.65,1.4,.07,wm);this.windows.push(win);} }
      else { const awning=new THREE.Mesh(new THREE.ConeGeometry(w*.48,.85,4),mat(0xecd7bc));awning.rotation.x=Math.PI/2;awning.position.set(x,h*.7,z+d*.43);this.scene.add(awning); }
    }
    // eastern neighbourhood and a handful of distinctive waterfront buildings
    for (let x=27;x<=98;x+=15) for(const z of [-44,-27,-7,12,33,48]) { const h=6+seed(n++)*8,w=8+seed(n++)*4,d=9+seed(n++)*4; this.tower(x,z,w,h,d,this.materials.building[Math.floor(seed(n++)*this.materials.building.length)],true,false);const awning=new THREE.Mesh(new THREE.ConeGeometry(w*.48,.7,4),mat([0xffcd66,0x64dacc,0xff718d,0x9fd0ff][n%4]));awning.rotation.x=Math.PI/2;awning.position.set(x,h*.68,z+d*.42);this.scene.add(awning); }
    // park green pockets
    for(const [x,z] of [[-12,39],[15,39],[8,-1],[-17,-1]]) {this.plane(x,z,20,22,mat(0x35815d),.09); for(let i=0;i<5;i++) this.tree(x-7+(i%3)*7,z-7+Math.floor(i/3)*12);}
    // palm-lined boulevard and beach path
    for(let z=-58;z<=58;z+=14) {this.palm(-106,z);this.palm(106,z);this.palm(-8,z);}
    for(let x=-110;x<=110;x+=12) this.palm(x,76);
    // marina docks, slips, boats
    this.plane(73,92,43,7,mat(0x8e7053),.16); this.plane(99,105,7,25,mat(0x8e7053),.16);
    for(let i=0;i<5;i++){const x=59+i*8;this.box(x,.3,94,5,.5,2,mat([0xeee1c9,0x83c9c5,0xf2a786][i%3])); this.box(x,.8,94,2.2,.7,1.6,mat(0xffffff));}
    // lights along the boulevard and promenade
    for(const x of [-92,-63,-34,0,34,63,92]) for(const z of [-54,54,72]) this.lamp(x,z);
    this.spawnPoints=[[-72,-20],[-42,18],[34,-20],[74,18],[0,56],[44,40],[-5,-52],[92,-38],[25,73]];
  }
  palm(x,z){ const trunk=mat(0x73513b); const c=new THREE.Mesh(new THREE.CylinderGeometry(.28,.42,5,5),trunk);c.position.set(x,2.5,z);c.rotation.z=.04;this.scene.add(c);this.solids.push({x,z,w:.8,d:.8}); const crown=mat(0x247a62); for(let i=0;i<7;i++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(.43,4.2,4),crown);leaf.position.set(x+Math.cos(i*.9)*1.2,5.3,z+Math.sin(i*.9)*1.2);leaf.rotation.z=Math.PI/2-.45;leaf.rotation.y=i*.9;this.scene.add(leaf);} }
  tree(x,z){
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.16,.25,2.5,6),mat(0x70533f));
    trunk.position.set(x,1.25,z);trunk.castShadow=true;this.scene.add(trunk);
    const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.55,1),mat(0x2c875f));
    crown.position.set(x,3.05,z);crown.scale.set(1,1.18,1);crown.castShadow=true;this.scene.add(crown);
    this.solids.push({x,z,w:.55,d:.55});
  }
  lamp(x,z){this.box(x,3.1,z,.18,6.2,.18,mat(0x354154));this.box(x,6.2,z+.8,1.6,.16,.16,mat(0x354154));const light=new THREE.PointLight(0xffc58c,0,20,2);light.position.set(x,6,z+.9);this.scene.add(light);this.lamps.push(light);}
  collides(x,z,r=.58){return this.solids.some(s=>Math.abs(x-s.x)<s.w/2+r&&Math.abs(z-s.z)<s.d/2+r);}
}
