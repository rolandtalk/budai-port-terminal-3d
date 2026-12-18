import * as THREE from 'three';

const PALETTES = [
  ['#ff2e63', '#ff7597'], // Crimson / Pink
  ['#38ef7d', '#b8ffcf'], // Emerald
  ['#ffd166', '#fff1b8'], // Gold
  ['#ff9f43', '#ffd29d'], // Amber
  ['#56ccf2', '#c2ecff'], // Cyan / White
];

export class FireworksSystem {
  constructor(scene) {
    this.scene = scene;
    this.enabled = true;
    this.bursts = [];
    this.timer = 0.4;

    // Dynamic light that flashes on the harbor water during bursts
    this.flashLight = new THREE.PointLight('#ff6b8b', 0, 320, 1.4);
    this.flashLight.position.set(-195, 22, 0);
    scene.add(this.flashLight);

    // Soft glowing particle sprite texture
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.35, 'rgba(255,255,255,0.85)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);
    this.spriteTex = new THREE.CanvasTexture(canvas);
  }

  setEnabled(val) {
    this.enabled = val;
    if (!val) {
      this.flashLight.intensity = 0;
    }
  }

  spawnShell(x, y, z, palette, count = 130, speed = 26) {
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const c1 = new THREE.Color(palette[0]);
    const c2 = new THREE.Color(palette[1]);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      // Spherical shell distribution
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const rSpeed = speed * (0.78 + Math.random() * 0.35);

      velocities[i * 3] = Math.sin(phi) * Math.cos(theta) * rSpeed;
      velocities[i * 3 + 1] = Math.cos(phi) * rSpeed;
      velocities[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * rSpeed;

      const mix = c1.clone().lerp(c2, Math.random());
      colors[i * 3] = mix.r;
      colors[i * 3 + 1] = mix.g;
      colors[i * 3 + 2] = mix.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 3.4,
      map: this.spriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const points = new THREE.Points(geo, mat);
    this.scene.add(points);

    this.bursts.push({
      points,
      geo,
      mat,
      velocities,
      age: 0,
      maxAge: 2.3 + Math.random() * 0.7,
    });

    this.flashLight.color.set(palette[0]);
    this.flashLight.position.set(x + 20, y * 0.45, z);
    this.flashLight.intensity = 6.5;
  }

  spawnFanBarrage() {
    // Low fan-shaped red/gold barrage from outer breakwater (like frame_003)
    const count = 80;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const c1 = new THREE.Color('#ff2e4c');
    const c2 = new THREE.Color('#ffd27a');

    const baseZ = (Math.random() - 0.5) * 70;
    for (let i = 0; i < count; i++) {
      const fanAngle = ((i / count) - 0.5) * 1.1;
      positions[i * 3] = -205;
      positions[i * 3 + 1] = 2;
      positions[i * 3 + 2] = baseZ;

      const spd = 34 + Math.random() * 10;
      velocities[i * 3] = (Math.random() - 0.3) * 6;
      velocities[i * 3 + 1] = Math.cos(fanAngle) * spd;
      velocities[i * 3 + 2] = Math.sin(fanAngle) * spd * 0.9;

      const mix = c1.clone().lerp(c2, Math.random() * 0.5);
      colors[i * 3] = mix.r;
      colors[i * 3 + 1] = mix.g;
      colors[i * 3 + 2] = mix.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 2.8,
      map: this.spriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const points = new THREE.Points(geo, mat);
    this.scene.add(points);

    this.bursts.push({
      points,
      geo,
      mat,
      velocities,
      age: 0,
      maxAge: 1.5,
    });

    this.flashLight.color.set('#ff3050');
    this.flashLight.position.set(-185, 10, baseZ);
    this.flashLight.intensity = 7.0;
  }

  update(dt) {
    if (this.enabled) {
      this.timer -= dt;
      if (this.timer <= 0) {
        const pal = PALETTES[Math.floor(Math.random() * PALETTES.length)];
        const z = (Math.random() - 0.5) * 110;
        const y = 46 + Math.random() * 28;
        this.spawnShell(-205 + (Math.random() - 0.5) * 20, y, z, pal, 130, 24 + Math.random() * 8);

        if (Math.random() < 0.45) {
          this.spawnFanBarrage();
        }
        this.timer = 0.85 + Math.random() * 0.9;
      }
    }

    this.flashLight.intensity = Math.max(0, this.flashLight.intensity - dt * 5.5);

    for (let b = this.bursts.length - 1; b >= 0; b--) {
      const burst = this.bursts[b];
      burst.age += dt;
      if (burst.age >= burst.maxAge) {
        this.scene.remove(burst.points);
        burst.geo.dispose();
        burst.mat.dispose();
        this.bursts.splice(b, 1);
        continue;
      }

      const posAttr = burst.geo.getAttribute('position');
      const arr = posAttr.array;
      const v = burst.velocities;
      const drag = Math.pow(0.45, dt);

      for (let i = 0; i < arr.length; i += 3) {
        v[i] *= drag;
        v[i + 1] = v[i + 1] * drag - 9.2 * dt; // gravity
        v[i + 2] *= drag;

        arr[i] += v[i] * dt;
        arr[i + 1] += v[i + 1] * dt;
        arr[i + 2] += v[i + 2] * dt;
      }
      posAttr.needsUpdate = true;

      const life = burst.age / burst.maxAge;
      burst.mat.opacity = Math.max(0, 1 - Math.pow(life, 1.8));
    }
  }
}
