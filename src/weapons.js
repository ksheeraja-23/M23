import * as THREE from 'three';
export const loadout=[
  {name:'Bat',key:'1',kind:'melee',damage:70,range:4.2,rate:.48,mag:Infinity,reserve:Infinity},
  {name:'Pistol',key:'2',kind:'gun',damage:25,range:32,rate:.32,mag:12,reserve:48},
  {name:'SMG',key:'3',kind:'gun',damage:12,range:25,rate:.095,mag:28,reserve:112},
  {name:'Shotgun',key:'4',kind:'gun',damage:14,range:18,rate:.75,mag:6,reserve:30,pellets:5},
];
export class Weapons {
  constructor(scene,map){this.scene=scene;this.map=map;this.index=0;this.cooldown=0;this.items=[];this.ammo=loadout.map(w=>({mag:w.mag,reserve:w.reserve}));this.reload=0;this.flash=[];this.spawnInitial();}
  get current(){return loadout[this.index];}
  spawnInitial(){this.map.spawnPoints.forEach((p,i)=>this.spawn(p[0],p[1],i%5===4?'Health':i%4===3?'Shotgun':i%4===2?'SMG':i%4===1?'Ammo':'Pistol'));}
  spawn(x,z,type){const color=type==='Health'?0xff526f:type==='Ammo'?0xffce5d:0x52f5ff;const mesh=new THREE.Mesh(new THREE.OctahedronGeometry(.48,0),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.24}));mesh.position.set(x,.8,z);mesh.userData={type,phase:Math.random()*6};this.scene.add(mesh);this.items.push(mesh);}
  update(dt){this.cooldown=Math.max(0,this.cooldown-dt);this.reload=Math.max(0,this.reload-dt);for(const o of this.items){o.position.y=.8+Math.sin(performance.now()*.002+o.userData.phase)*.15;o.rotation.y+=dt*.8;} }
  collect(player){for(const o of [...this.items])if(o.position.distanceTo(player.group.position)<2.2){const t=o.userData.type;if(t==='Health')player.health=Math.min(player.maxHealth,player.health+35);else if(t==='Ammo'){for(let i=1;i<4;i++)this.ammo[i].reserve+=i===2?28:12;}else {const i=loadout.findIndex(w=>w.name===t);if(i>0){this.index=i;this.ammo[i].reserve+=loadout[i].mag*2;}}this.scene.remove(o);this.items.splice(this.items.indexOf(o),1);setTimeout(()=>this.spawn(o.position.x,o.position.z,t),14000);return t;}return null;}
  fire(player,npcs,scene){if(this.cooldown>0||this.reload>0)return null;const w=this.current,a=this.ammo[this.index];if(w.kind==='gun'&&a.mag<=0){this.reloadNow();return 'empty';}this.cooldown=w.rate;if(w.kind==='gun')a.mag--;let target=null,dist=Infinity;const origin=player.group.position;const forward=new THREE.Vector3(Math.sin(player.yaw),0,-Math.cos(player.yaw));for(const npc of npcs){if(!npc.alive)continue;const to=npc.group.position.clone().sub(origin);const d=to.length();to.y=0;const alignment=forward.dot(to.clone().normalize());const valid=w.kind==='melee'?d<=w.range:d<=w.range&&alignment>.66/player.character.aim;if(valid&&(target===null||(npc.hostile&&!target.hostile)||npc.hostile===target.hostile&&d<dist)){target=npc;dist=d;}}
    if(w.kind==='melee'){if(target&&dist<=w.range){const hostile=target.hostile;target.takeDamage(w.damage*player.character.melee);return target.alive?'hit':hostile?'kill':'civilian';}return 'swing';}
    if(target){const hostile=target.hostile;target.takeDamage(w.damage*player.character.guns*(w.pellets||1));return target.alive?'hit':hostile?'kill':'civilian';}
    const end=origin.clone().add(forward.multiplyScalar(w.range));const line=new THREE.BufferGeometry().setFromPoints([origin.clone().add(new THREE.Vector3(0,1.2,0)),end.clone().add(new THREE.Vector3(0,1,0))]);const beam=new THREE.Line(line,new THREE.LineBasicMaterial({color:0xffdf92,transparent:true,opacity:.65}));scene.add(beam);setTimeout(()=>{scene.remove(beam);line.dispose();},60);return 'shot';
  }
  reloadNow(){const w=this.current,a=this.ammo[this.index];if(w.kind==='gun'&&a.mag<w.mag&&a.reserve>0&&this.reload===0){this.reload=1.1;setTimeout(()=>{const take=Math.min(w.mag-a.mag,a.reserve);a.mag+=take;a.reserve-=take;},1050);}}
}
