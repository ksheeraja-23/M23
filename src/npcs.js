import * as THREE from 'three';
import { makeAvatar } from './player.js';

export class NPCManager {
  constructor(scene, map, onScore) {
    this.scene = scene;
    this.map = map;
    this.onScore = onScore;
    this.list = [];
    this.wave = 1;
    this.maxWaves = 5;
    this.requiredKills = 5;
    this.killsThisLevel = 0;
    this.spawnedHostiles = 0;
    this.respawnTimer = 0;
    this.levelComplete = false;
    this.won = false;
    this.playerPosition = new THREE.Vector3();
    this.spawnLevel(this.playerPosition);
  }

  spawnHostile(center) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 9 + Math.random() * 8;
    const group = makeAvatar([0xe95a72, 0xa84aff, 0xf27c35][this.wave % 3], Math.random() > .5 ? 'crop' : 'buzz');
    group.scale.setScalar(.88);
    group.position.set(center.x + Math.cos(angle) * radius, 0, center.z + Math.sin(angle) * radius);
    this.scene.add(group);

    const npc = { group, hostile: true, alive: true, state: 'patrol', hp: 55 + this.wave * 7, walk: 2.1 + Math.random(), attack: Math.random(), dir: angle, fade: 1 };
    npc.takeDamage = amount => {
      if (!npc.alive) return;
      npc.hp -= amount;
      if (npc.hp <= 0) {
        npc.alive = false;
        npc.fade = 1;
        this.killsThisLevel++;
        this.onScore(100);
        if (this.spawnedHostiles < this.requiredKills) this.respawnTimer = 1.5;
      }
    };
    this.list.push(npc);
    this.spawnedHostiles++;
  }

  spawnCivilian() {
    const point = this.map.spawnPoints[Math.floor(Math.random() * this.map.spawnPoints.length)];
    const group = makeAvatar([0xffbf73, 0x7db6ec, 0xb891d2][Math.floor(Math.random() * 3)], Math.random() > .5 ? 'crop' : 'buzz');
    group.scale.setScalar(.88);
    group.position.set(point[0], 0, point[1]);
    this.scene.add(group);
    const npc = { group, hostile: false, alive: true, state: 'patrol', hp: 38, walk: 1, attack: 0, dir: Math.random() * 6.28, fade: 1 };
    npc.takeDamage = amount => {
      if (!npc.alive) return;
      npc.hp -= amount;
      if (npc.hp <= 0) { npc.alive = false; npc.fade = 1; this.onScore(-150); }
    };
    this.list.push(npc);
  }

  spawnLevel(center) {
    this.requiredKills = 3 + this.wave * 2;
    this.killsThisLevel = 0;
    this.spawnedHostiles = 0;
    this.levelComplete = false;
    this.respawnTimer = 0;
    for (let i = 0; i < Math.min(3, this.requiredKills); i++) this.spawnHostile(center);
    for (let i = 0; i < 2; i++) this.spawnCivilian();
  }

  nextLevel(center) {
    if (!this.levelComplete || this.won) return false;
    for (const npc of this.list) this.scene.remove(npc.group);
    this.list = [];
    this.wave++;
    this.playerPosition.copy(center);
    this.spawnLevel(this.playerPosition);
    return true;
  }

  update(dt, player, weather, paused) {
    if (paused || this.levelComplete) return;
    this.playerPosition.copy(player.group.position);
    let livingHostiles = 0;
    for (const npc of this.list) {
      if (!npc.alive) {
        npc.fade -= dt * .7;
        npc.group.scale.y = Math.max(.01, npc.fade);
        if (npc.fade <= 0) this.scene.remove(npc.group);
        continue;
      }
      if (!npc.hostile) {
        npc.dir += Math.sin(performance.now() * .0004 + npc.hp) * dt * .3;
        const nx = npc.group.position.x + Math.sin(npc.dir) * dt * .45;
        const nz = npc.group.position.z + Math.cos(npc.dir) * dt * .45;
        if (!this.map.collides(nx, nz)) { npc.group.position.x = nx; npc.group.position.z = nz; }
        continue;
      }
      livingHostiles++;
      const p = player.group.position;
      const dx = p.x - npc.group.position.x, dz = p.z - npc.group.position.z;
      const distance = Math.hypot(dx, dz);
      const sight = weather === 'Foggy' ? 18 : weather === 'Rainy' ? 24 : 42;
      npc.state = distance < sight ? (distance < 2.8 ? 'attack' : 'chase') : 'patrol';
      if (npc.hp < 24) npc.state = 'flee';
      if (npc.state === 'patrol') {
        npc.dir += Math.sin(performance.now() * .0007 + npc.hp) * dt * .6;
        const nx = npc.group.position.x + Math.sin(npc.dir) * dt * .65;
        const nz = npc.group.position.z + Math.cos(npc.dir) * dt * .65;
        if (!this.map.collides(nx, nz)) { npc.group.position.x = nx; npc.group.position.z = nz; }
      }
      if (npc.state === 'chase' || npc.state === 'flee') {
        const sign = npc.state === 'flee' ? -1 : 1;
        const vx = dx / (distance || 1) * npc.walk * dt * sign;
        const vz = dz / (distance || 1) * npc.walk * dt * sign;
        let nx = npc.group.position.x + vx, nz = npc.group.position.z + vz;
        if (this.map.collides(nx, nz)) { nx = npc.group.position.x - vz * 1.3; nz = npc.group.position.z + vx * 1.3; }
        npc.group.position.x = nx; npc.group.position.z = nz; npc.group.rotation.y = Math.atan2(vx, vz);
      }
      if (npc.state === 'attack') {
        npc.attack -= dt;
        if (npc.attack <= 0) { npc.attack = 1.25; player.health = Math.max(0, player.health - (8 + this.wave)); }
      }
    }

    if (this.spawnedHostiles < this.requiredKills && livingHostiles < 3) {
      this.respawnTimer -= dt;
      if (this.respawnTimer <= 0) this.spawnHostile(player.group.position);
    }
    if (this.killsThisLevel >= this.requiredKills && livingHostiles === 0 && this.spawnedHostiles >= this.requiredKills) {
      this.levelComplete = true;
      this.won = this.wave >= this.maxWaves;
    }
    this.list = this.list.filter(npc => npc.alive || npc.fade > 0);
  }
}
