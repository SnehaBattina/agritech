import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import ScoreBoard from '../components/ScoreBoard';

// ═══════════════════════════════════════════════════════════════
//  CONSTANTS & CONFIG
// ═══════════════════════════════════════════════════════════════
const W = 900, H = 500;
const GRAVITY = 0.55;
const JUMP_FORCE = -13;
const PLAYER_SPEED = 4.5;
const TILE = 40;

// Colours
const PALETTE = {
  sky1:    '#0a1628',
  sky2:    '#071020',
  ground1: '#2d5a1b',
  ground2: '#1a3a0f',
  dirt:    '#5a3a1a',
  coin:    '#ffd700',
  shield:  '#00cfff',
  heart:   '#ff4757',
  star:    '#ffd700',
  solar:   '#ff6b35',
  cme:     '#ff0044',
  geo:     '#8855ff',
  platform:'#3a7a3a',
  brick:   '#8B4513',
};

// ── Level definitions ──────────────────────────────────────────
// Tiles: G=ground, P=platform, B=brick
// Each level: platforms, enemies, coins, powerups, goal
const LEVELS = [
  // ── LEVEL 1: SUNNY FARM ───────────────────────────────────
  {
    id: 1,
    name: 'Sunny Farm',
    subtitle: 'Collect seeds, dodge solar flares!',
    bgColor: ['#0d1f3c', '#1a3a6b'],
    groundY: H - TILE,
    platforms: [
      { x: 150, y: H-TILE*3, w: TILE*3 },
      { x: 320, y: H-TILE*5, w: TILE*2 },
      { x: 500, y: H-TILE*3, w: TILE*3 },
      { x: 680, y: H-TILE*5, w: TILE*2 },
      { x: 820, y: H-TILE*3, w: TILE*2 },
    ],
    coins: [
      {x:170,y:H-TILE*4}, {x:210,y:H-TILE*4}, {x:340,y:H-TILE*6},
      {x:520,y:H-TILE*4}, {x:560,y:H-TILE*4}, {x:700,y:H-TILE*6},
      {x:200,y:H-TILE*2}, {x:440,y:H-TILE*2}, {x:640,y:H-TILE*2},
    ],
    enemies: [
      { x:300, y:H-TILE*2, type:'solar', speed:1.5 },
      { x:550, y:H-TILE*2, type:'solar', speed:1.8 },
      { x:730, y:H-TILE*2, type:'solar', speed:2 },
    ],
    powerups: [
      { x:340, y:H-TILE*6, type:'shield' },
      { x:680, y:H-TILE*6, type:'heart'  },
    ],
    goal: { x: 870, y: H-TILE*2-20 },
    worldWidth: 900,
    par: 30,
  },
  // ── LEVEL 2: GEOMAGNETIC VALLEY ──────────────────────────
  {
    id: 2,
    name: 'Geomagnetic Valley',
    subtitle: 'GPS is scrambled — navigate by instinct!',
    bgColor: ['#1a0a3d', '#0d0520'],
    groundY: H - TILE,
    platforms: [
      { x:120, y:H-TILE*4, w:TILE*2 },
      { x:240, y:H-TILE*6, w:TILE*2 },
      { x:360, y:H-TILE*4, w:TILE*2 },
      { x:460, y:H-TILE*7, w:TILE*2 },
      { x:560, y:H-TILE*5, w:TILE*2 },
      { x:660, y:H-TILE*3, w:TILE*3 },
      { x:800, y:H-TILE*6, w:TILE*2 },
      { x:900, y:H-TILE*4, w:TILE*2 },
      { x:1000,y:H-TILE*7, w:TILE*2 },
      { x:1100,y:H-TILE*4, w:TILE*3 },
      { x:1250,y:H-TILE*5, w:TILE*2 },
    ],
    coins: [
      {x:130,y:H-TILE*5},{x:160,y:H-TILE*5},
      {x:250,y:H-TILE*7},{x:280,y:H-TILE*7},
      {x:470,y:H-TILE*8},{x:570,y:H-TILE*6},
      {x:810,y:H-TILE*7},{x:840,y:H-TILE*7},
      {x:1010,y:H-TILE*8},{x:1110,y:H-TILE*5},{x:1140,y:H-TILE*5},
      {x:1260,y:H-TILE*6},
    ],
    enemies: [
      { x:200,  y:H-TILE*2, type:'solar', speed:2   },
      { x:450,  y:H-TILE*2, type:'geo',   speed:1.5 },
      { x:700,  y:H-TILE*2, type:'solar', speed:2.2 },
      { x:900,  y:H-TILE*2, type:'geo',   speed:1.8 },
      { x:1100, y:H-TILE*2, type:'solar', speed:2.5 },
      { x:1200, y:H-TILE*2, type:'geo',   speed:2   },
    ],
    powerups: [
      { x:370, y:H-TILE*5, type:'shield' },
      { x:810, y:H-TILE*7, type:'heart'  },
      { x:1110,y:H-TILE*5, type:'shield' },
    ],
    goal: { x: 1280, y: H-TILE*2-20 },
    worldWidth: 1400,
    par: 50,
  },
  // ── LEVEL 3: CME APOCALYPSE ───────────────────────────────
  {
    id: 3,
    name: 'CME Apocalypse',
    subtitle: 'Survive the Coronal Mass Ejection!',
    bgColor: ['#2d0500', '#1a0200'],
    groundY: H - TILE,
    platforms: [
      { x:100, y:H-TILE*3,  w:TILE*2 },
      { x:220, y:H-TILE*6,  w:TILE*2 },
      { x:340, y:H-TILE*4,  w:TILE*2 },
      { x:440, y:H-TILE*8,  w:TILE*2 },
      { x:560, y:H-TILE*5,  w:TILE*2 },
      { x:660, y:H-TILE*3,  w:TILE*2 },
      { x:760, y:H-TILE*7,  w:TILE*2 },
      { x:880, y:H-TILE*4,  w:TILE*3 },
      { x:1020,y:H-TILE*7,  w:TILE*2 },
      { x:1140,y:H-TILE*5,  w:TILE*2 },
      { x:1240,y:H-TILE*8,  w:TILE*2 },
      { x:1380,y:H-TILE*4,  w:TILE*3 },
      { x:1520,y:H-TILE*6,  w:TILE*2 },
      { x:1640,y:H-TILE*3,  w:TILE*2 },
      { x:1750,y:H-TILE*7,  w:TILE*2 },
      { x:1860,y:H-TILE*4,  w:TILE*3 },
    ],
    coins: [
      {x:110,y:H-TILE*4},{x:140,y:H-TILE*4},
      {x:230,y:H-TILE*7},{x:260,y:H-TILE*7},
      {x:450,y:H-TILE*9},{x:480,y:H-TILE*9},
      {x:570,y:H-TILE*6},{x:770,y:H-TILE*8},
      {x:890,y:H-TILE*5},{x:920,y:H-TILE*5},
      {x:1030,y:H-TILE*8},{x:1150,y:H-TILE*6},
      {x:1250,y:H-TILE*9},{x:1390,y:H-TILE*5},
      {x:1530,y:H-TILE*7},{x:1650,y:H-TILE*4},
      {x:1760,y:H-TILE*8},{x:1870,y:H-TILE*5},
    ],
    enemies: [
      { x:200,  y:H-TILE*2, type:'cme',   speed:2.5 },
      { x:380,  y:H-TILE*2, type:'solar', speed:3   },
      { x:600,  y:H-TILE*2, type:'geo',   speed:2   },
      { x:800,  y:H-TILE*2, type:'cme',   speed:2.8 },
      { x:1000, y:H-TILE*2, type:'solar', speed:3.2 },
      { x:1200, y:H-TILE*2, type:'geo',   speed:2.5 },
      { x:1400, y:H-TILE*2, type:'cme',   speed:3   },
      { x:1600, y:H-TILE*2, type:'solar', speed:3.5 },
      { x:1800, y:H-TILE*2, type:'geo',   speed:2.8 },
    ],
    powerups: [
      { x:230, y:H-TILE*7,  type:'shield' },
      { x:560, y:H-TILE*6,  type:'heart'  },
      { x:890, y:H-TILE*5,  type:'shield' },
      { x:1150,y:H-TILE*6,  type:'star'   },
      { x:1530,y:H-TILE*7,  type:'heart'  },
    ],
    goal: { x: 1900, y: H-TILE*2-20 },
    worldWidth: 2000,
    par: 80,
  },
];

// ═══════════════════════════════════════════════════════════════
//  GAME ENGINE
// ═══════════════════════════════════════════════════════════════
class Game {
  constructor(canvas, levelIdx, onStateChange) {
    this.canvas = canvas;
    this.ctx    = canvas.getContext('2d');
    this.level  = JSON.parse(JSON.stringify(LEVELS[levelIdx]));
    this.onStateChange = onStateChange;
    this.running = false;
    this.keys    = {};
    this.camera  = { x: 0 };
    this.particles = [];
    this.stars   = Array.from({length:80}, () => ({
      x: Math.random() * this.level.worldWidth,
      y: Math.random() * (H * 0.6),
      r: Math.random() * 2 + 0.5,
      a: Math.random(),
    }));
    this.time    = 0;
    this.score   = 0;
    this.lives   = 3;
    this.shieldTime = 0;
    this.starTime   = 0;  // invincibility star
    this.frameId = null;

    this.resetPlayer();
    this.initCoins();
    this.initEnemies();
    this.initPowerups();
    this.goal = { ...this.level.goal, w: 30, h: 40, reached: false };
    this.levelTimeLeft = 180;   // 180 seconds per level
    this.frameCounter  = 0;     // counts frames; decrement timer each 60 frames
  }

  resetPlayer() {
    this.player = {
      x: 60, y: H - TILE*2 - 40,
      w: 32, h: 40,
      vx: 0, vy: 0,
      onGround: false,
      facing: 1,
      frame: 0,
      frameTimer: 0,
      invincible: 0,
      dead: false,
    };
  }

  initCoins() {
    this.coins = this.level.coins.map(c => ({ ...c, w:20, h:20, collected:false, anim:Math.random()*Math.PI*2 }));
  }

  initEnemies() {
    this.enemies = this.level.enemies.map(e => ({
      ...e, w:36, h:36, dir:-1,
      startX: e.x, range:120,
      dead:false, deadTimer:0,
      anim:0,
    }));
  }

  initPowerups() {
    this.powerups = this.level.powerups.map(p => ({ ...p, w:24, h:24, collected:false, anim:0 }));
  }

  start() {
    this.running = true;
    this.loop();
  }

  stop() {
    this.running = false;
    if (this.frameId) cancelAnimationFrame(this.frameId);
  }

  loop() {
    if (!this.running) return;
    this.update();
    this.draw();
    this.frameId = requestAnimationFrame(() => this.loop());
  }

  // ── UPDATE ──────────────────────────────────────────────
  update() {
    if (this.player.dead) return;
    this.time++;
    // Level timer — decrement every 60 frames (~1 sec at 60fps)
    this.frameCounter++;
    if (this.frameCounter % 60 === 0) {
      this.levelTimeLeft = Math.max(0, this.levelTimeLeft - 1);
      this.onStateChange({ levelTimeLeft: this.levelTimeLeft });
      if (this.levelTimeLeft <= 0) {
        // Time up — trigger gameover
        this.onStateChange({ gameover: true });
        this.running = false;
        return;
      }
    }

    // Player input
    const p = this.player;
    p.vx = 0;
    if (this.keys['ArrowLeft']  || this.keys['a'] || this.keys['A']) { p.vx = -PLAYER_SPEED; p.facing = -1; }
    if (this.keys['ArrowRight'] || this.keys['d'] || this.keys['D']) { p.vx =  PLAYER_SPEED; p.facing =  1; }
    if ((this.keys['ArrowUp'] || this.keys['w'] || this.keys['W'] || this.keys[' ']) && p.onGround) {
      p.vy = JUMP_FORCE;
      p.onGround = false;
      this.spawnParticles(p.x + p.w/2, p.y + p.h, '#aaffaa', 6, 'jump');
    }

    // Animate player
    if (p.vx !== 0 && p.onGround) {
      p.frameTimer++;
      if (p.frameTimer > 8) { p.frame = (p.frame + 1) % 4; p.frameTimer = 0; }
    } else if (!p.onGround) {
      p.frame = 2;
    } else {
      p.frame = 0;
    }

    // Physics
    p.vy += GRAVITY;
    p.x  += p.vx;
    p.y  += p.vy;

    // Decrease timers
    if (p.invincible > 0) p.invincible--;
    if (this.shieldTime > 0) this.shieldTime--;
    if (this.starTime  > 0) this.starTime--;

    // Ground collision
    const gY = this.level.groundY;
    p.onGround = false;
    if (p.y + p.h >= gY) { p.y = gY - p.h; p.vy = 0; p.onGround = true; }

    // Platform collision
    for (const plat of this.level.platforms) {
      if (p.x + p.w > plat.x && p.x < plat.x + plat.w) {
        if (p.y + p.h >= plat.y && p.y + p.h - p.vy <= plat.y + 8) {
          p.y = plat.y - p.h;
          p.vy = 0;
          p.onGround = true;
        }
      }
    }

    // World bounds
    if (p.x < 0) p.x = 0;
    if (p.x + p.w > this.level.worldWidth) p.x = this.level.worldWidth - p.w;

    // Fall death
    if (p.y > H + 100) this.killPlayer();

    // Camera follow
    this.camera.x = Math.max(0, Math.min(p.x - W/2, this.level.worldWidth - W));

    // Enemies
    for (const e of this.enemies) {
      if (e.dead) { e.deadTimer++; continue; }
      e.anim += 0.15;
      e.x += e.dir * e.speed;
      if (e.x < e.startX - e.range || e.x > e.startX + e.range) e.dir *= -1;

      // Enemy collision
      if (!p.invincible && this.starTime <= 0 && this.rectsOverlap(p, e)) {
        if (p.vy > 0 && p.y + p.h < e.y + e.h * 0.6) {
          // Stomp!
          e.dead = true;
          p.vy = JUMP_FORCE * 0.6;
          this.score += 100;
          this.spawnParticles(e.x + e.w/2, e.y, '#ff8800', 12, 'burst');
          this.onStateChange({ score: this.score });
        } else {
          // Hit by enemy
          if (this.shieldTime > 0) {
            this.shieldTime = 0;
            p.invincible = 90;
            this.spawnParticles(p.x+p.w/2, p.y+p.h/2, '#00cfff', 10, 'burst');
          } else {
            this.lives--;
            p.invincible = 120;
            this.spawnParticles(p.x+p.w/2, p.y+p.h/2, '#ff4757', 14, 'burst');
            this.onStateChange({ lives: this.lives });
            if (this.lives <= 0) this.killPlayer();
          }
        }
      }
    }

    // Coins
    for (const c of this.coins) {
      if (c.collected) continue;
      c.anim += 0.08;
      if (this.rectsOverlap(p, { x:c.x, y:c.y, w:c.w, h:c.h })) {
        c.collected = true;
        this.score += 50;
        this.spawnParticles(c.x+c.w/2, c.y+c.h/2, '#ffd700', 8, 'sparkle');
        this.onStateChange({ score: this.score });
      }
    }

    // Powerups
    for (const pw of this.powerups) {
      if (pw.collected) continue;
      pw.anim += 0.06;
      if (this.rectsOverlap(p, { x:pw.x, y:pw.y, w:pw.w, h:pw.h })) {
        pw.collected = true;
        if (pw.type === 'shield') {
          this.shieldTime = 300;
          this.spawnParticles(pw.x+12, pw.y+12, '#00cfff', 12, 'burst');
        } else if (pw.type === 'heart') {
          this.lives = Math.min(5, this.lives + 1);
          this.spawnParticles(pw.x+12, pw.y+12, '#ff4757', 12, 'burst');
          this.onStateChange({ lives: this.lives });
        } else if (pw.type === 'star') {
          this.starTime = 400;
          this.spawnParticles(pw.x+12, pw.y+12, '#ffd700', 16, 'burst');
        }
      }
    }

    // Goal
    if (!this.goal.reached && this.rectsOverlap(p, { x:this.goal.x, y:this.goal.y, w:this.goal.w, h:this.goal.h })) {
      this.goal.reached = true;
      const timeBonus = Math.max(0, (this.level.par - Math.floor(this.time/60)) * 10);
      this.score += 500 + timeBonus;
      this.onStateChange({ score: this.score, levelComplete: true });
    }

    // Particles
    this.particles = this.particles.filter(p => p.life > 0);
    for (const pt of this.particles) {
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.15;
      pt.life--;
    }
  }

  killPlayer() {
    this.player.dead = true;
    this.spawnParticles(this.player.x + this.player.w/2, this.player.y, '#ff4757', 20, 'burst');
    setTimeout(() => this.onStateChange({ gameover: true }), 800);
  }

  rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x &&
           a.y < b.y + b.h && a.y + a.h > b.y;
  }

  spawnParticles(x, y, color, count, type) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 / count) * i + Math.random() * 0.5;
      const speed = type === 'jump' ? Math.random() * 2 + 1 : Math.random() * 4 + 2;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (type === 'jump' ? 3 : 0),
        life: type === 'sparkle' ? 30 : 22,
        maxLife: type === 'sparkle' ? 30 : 22,
        color,
        r: Math.random() * 4 + 2,
      });
    }
  }

  // ── DRAW ────────────────────────────────────────────────
  draw() {
    const ctx = this.ctx;
    const cam = this.camera.x;

    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, this.level.bgColor[0]);
    sky.addColorStop(1, this.level.bgColor[1]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Stars
    for (const s of this.stars) {
      const sx = ((s.x - cam) % this.level.worldWidth + W) % W;
      const flicker = Math.sin(this.time * 0.03 + s.a * 10) * 0.3 + 0.7;
      ctx.globalAlpha = flicker * 0.8;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(sx, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Parallax mountains / aurora
    this.drawBackground(ctx, cam);

    // Ground
    this.drawGround(ctx, cam);

    // Platforms
    for (const plat of this.level.platforms) {
      this.drawPlatform(ctx, plat.x - cam, plat.y, plat.w);
    }

    // Coins
    for (const c of this.coins) {
      if (c.collected) continue;
      this.drawCoin(ctx, c.x - cam, c.y + Math.sin(c.anim) * 4);
    }

    // Powerups
    for (const pw of this.powerups) {
      if (pw.collected) continue;
      this.drawPowerup(ctx, pw.x - cam, pw.y + Math.sin(pw.anim) * 5, pw.type);
    }

    // Enemies
    for (const e of this.enemies) {
      if (e.dead && e.deadTimer > 15) continue;
      this.drawEnemy(ctx, e.x - cam, e.y, e.type, e.anim, e.dead);
    }

    // Goal (flag)
    this.drawGoal(ctx, this.goal.x - cam, this.goal.y);

    // Player
    this.drawPlayer(ctx, this.player.x - cam, this.player.y);

    // Particles
    for (const pt of this.particles) {
      ctx.globalAlpha = pt.life / pt.maxLife;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x - cam, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Shield overlay on player
    if (this.shieldTime > 0) {
      ctx.globalAlpha = 0.5 + Math.sin(this.time * 0.3) * 0.3;
      ctx.strokeStyle = '#00cfff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.player.x - cam + this.player.w/2, this.player.y + this.player.h/2, 28, 0, Math.PI*2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Star effect
    if (this.starTime > 0) {
      ctx.globalAlpha = 0.4;
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(this.player.x - cam + this.player.w/2, this.player.y + this.player.h/2, 32, 0, Math.PI*2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  drawBackground(ctx, cam) {
    const t = this.time;
    // Distant hills
    ctx.fillStyle = this.level.id === 3 ? '#3d0800' : this.level.id === 2 ? '#1a0a4d' : '#0d2a0d';
    ctx.beginPath();
    ctx.moveTo(0, H - TILE * 3);
    for (let x = 0; x <= W; x += 20) {
      const wx = x + cam * 0.3;
      ctx.lineTo(x, H - TILE * 3 - Math.sin(wx * 0.008) * 60 - Math.sin(wx * 0.015) * 30);
    }
    ctx.lineTo(W, H); ctx.lineTo(0, H);
    ctx.closePath(); ctx.fill();

    // Aurora effect (level 2 & 3)
    if (this.level.id >= 2) {
      for (let i = 0; i < 3; i++) {
        const hue = this.level.id === 3 ? 0 : 260 + i * 20;
        ctx.globalAlpha = 0.06 + Math.sin(t * 0.02 + i) * 0.03;
        ctx.fillStyle = `hsl(${hue}, 80%, 60%)`;
        ctx.beginPath();
        ctx.moveTo(0, 60);
        for (let x = 0; x <= W; x += 10) {
          ctx.lineTo(x, 60 + Math.sin((x + cam * 0.1 + t * 0.5 + i * 40) * 0.015) * 50);
        }
        ctx.lineTo(W, 0); ctx.lineTo(0, 0);
        ctx.closePath(); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  drawGround(ctx, cam) {
    // Grass top
    ctx.fillStyle = PALETTE.ground1;
    ctx.fillRect(0, this.level.groundY, W, TILE);
    ctx.fillStyle = PALETTE.ground2;
    ctx.fillRect(0, this.level.groundY + 8, W, TILE - 8);
    // Dirt texture lines
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    ctx.lineWidth = 1;
    for (let x = -((cam % 40) | 0); x < W; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, this.level.groundY);
      ctx.lineTo(x, this.level.groundY + TILE);
      ctx.stroke();
    }
  }

  drawPlatform(ctx, x, y, w) {
    // Main block
    ctx.fillStyle = PALETTE.platform;
    ctx.fillRect(x, y, w, TILE * 0.7);
    // Top highlight
    ctx.fillStyle = '#5aaa5a';
    ctx.fillRect(x, y, w, 6);
    // Shadow
    ctx.fillStyle = '#1a5a1a';
    ctx.fillRect(x, y + TILE * 0.7 - 6, w, 6);
    // Brick lines
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
    ctx.lineWidth = 1;
    for (let bx = x; bx < x + w; bx += 20) {
      ctx.beginPath();
      ctx.moveTo(bx, y);
      ctx.lineTo(bx, y + TILE * 0.7);
      ctx.stroke();
    }
  }

  drawCoin(ctx, x, y) {
    const t = this.time;
    // Glow
    const grd = ctx.createRadialGradient(x+10, y+10, 2, x+10, y+10, 14);
    grd.addColorStop(0, 'rgba(255,215,0,0.4)');
    grd.addColorStop(1, 'rgba(255,215,0,0)');
    ctx.fillStyle = grd;
    ctx.fillRect(x-4, y-4, 28, 28);
    // Coin body
    const scaleX = Math.abs(Math.cos(t * 0.08)) * 0.7 + 0.3;
    ctx.save();
    ctx.translate(x + 10, y + 10);
    ctx.scale(scaleX, 1);
    ctx.fillStyle = PALETTE.coin;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff8a0';
    ctx.beginPath();
    ctx.arc(-2, -2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // 🌾 seed icon
    ctx.font = '12px serif';
    ctx.fillText('🌾', x - 2, y + 14);
  }

  drawPowerup(ctx, x, y, type) {
    const t = this.time;
    const icons = { shield:'🛡️', heart:'❤️', star:'⭐' };
    const colors = { shield:'#00cfff', heart:'#ff4757', star:'#ffd700' };
    // Glow
    ctx.globalAlpha = 0.3 + Math.sin(t * 0.1) * 0.2;
    ctx.fillStyle = colors[type];
    ctx.beginPath();
    ctx.arc(x + 12, y + 12, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.font = '22px serif';
    ctx.fillText(icons[type], x - 2, y + 18);
  }

  drawEnemy(ctx, x, y, type, anim, dead) {
    if (dead) {
      ctx.globalAlpha = 0.5;
      ctx.font = '28px serif';
      ctx.fillText('💥', x - 4, y + 24);
      ctx.globalAlpha = 1;
      return;
    }
    const icons  = { solar:'☀️', geo:'🌩️', cme:'🌊' };
    const colors = { solar: PALETTE.solar, geo: PALETTE.geo, cme: PALETTE.cme };
    // Glow
    ctx.globalAlpha = 0.25 + Math.sin(anim) * 0.15;
    ctx.fillStyle = colors[type];
    ctx.beginPath();
    ctx.arc(x + 18, y + 18, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    // Bounce
    const bounce = Math.sin(anim * 2) * 4;
    ctx.font = '30px serif';
    ctx.fillText(icons[type], x - 3, y + 24 + bounce);
  }

  drawPlayer(ctx, x, y) {
    const p = this.player;
    if (p.invincible > 0 && Math.floor(p.invincible / 6) % 2 === 0) return;
    const flip = p.facing === -1;

    ctx.save();
    if (flip) { ctx.translate(x + p.w, y); ctx.scale(-1, 1); x = 0; y = 0; }
    else { ctx.translate(x, y); x = 0; y = 0; }

    const starMode = this.starTime > 0;
    // Body
    ctx.fillStyle = starMode ? '#ffd700' : '#e8a030';
    ctx.fillRect(x+4, y+12, 24, 20);
    // Head
    ctx.fillStyle = starMode ? '#fff08a' : '#f5c585';
    ctx.beginPath();
    ctx.arc(x+16, y+10, 13, 0, Math.PI*2);
    ctx.fill();
    // Hat (farmer hat)
    ctx.fillStyle = starMode ? '#ff8800' : '#8B4513';
    ctx.fillRect(x+2, y+2, 28, 7);
    ctx.fillRect(x+8, y-4, 16, 8);
    // Eyes
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.arc(x+12, y+9, 2.5, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(x+20, y+9, 2.5, 0, Math.PI*2); ctx.fill();
    // Overalls
    ctx.fillStyle = starMode ? '#aaddff' : '#3a7abd';
    ctx.fillRect(x+6, y+20, 20, 12);
    // Legs animation
    const legOff = p.onGround && p.frameTimer > 0 ? Math.sin(p.frame * Math.PI * 0.5) * 5 : 0;
    ctx.fillStyle = starMode ? '#4499ff' : '#2a5a9d';
    ctx.fillRect(x+5, y+30, 9, 10 + legOff);
    ctx.fillRect(x+18, y+30, 9, 10 - legOff);
    // Boots
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(x+3, y+39 + legOff, 11, 5);
    ctx.fillRect(x+17, y+39 - legOff, 11, 5);
    // Tool (wrench / hoe)
    ctx.strokeStyle = starMode ? '#ffd700' : '#888';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x+28, y+18);
    ctx.lineTo(x+38, y+8);
    ctx.stroke();
    ctx.strokeStyle = starMode ? '#ff8800' : '#555';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x+35, y+5);
    ctx.lineTo(x+42, y+12);
    ctx.stroke();
    ctx.restore();
  }

  drawGoal(ctx, x, y) {
    const t = this.time;
    // Flag pole
    ctx.fillStyle = '#888';
    ctx.fillRect(x + 13, y - 40, 4, 60 + 40);
    // Flag wave
    ctx.fillStyle = '#00ff88';
    ctx.beginPath();
    ctx.moveTo(x + 17, y - 40);
    for (let i = 0; i <= 20; i++) {
      ctx.lineTo(x + 17 + Math.sin(i * 0.4 + t * 0.1) * 5 + i, y - 40 + i);
    }
    ctx.lineTo(x + 17, y - 20);
    ctx.closePath();
    ctx.fill();
    // Glow
    ctx.globalAlpha = 0.3 + Math.sin(t * 0.08) * 0.2;
    const grd = ctx.createRadialGradient(x+15, y+20, 5, x+15, y+20, 40);
    grd.addColorStop(0, '#00ff88');
    grd.addColorStop(1, 'transparent');
    ctx.fillStyle = grd;
    ctx.fillRect(x-25, y-20, 80, 80);
    ctx.globalAlpha = 1;
    ctx.font = '16px serif';
    ctx.fillText('🏁', x - 2, y + 8);
  }
}

// ═══════════════════════════════════════════════════════════════
//  REACT COMPONENT
// ═══════════════════════════════════════════════════════════════
const SmartFarmMarioGame = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const canvasRef  = useRef(null);
  const gameRef    = useRef(null);
  const [screen, setScreen]         = useState('menu');   // menu|playing|levelcomplete|gameover|win
  const [levelIdx, setLevelIdx]     = useState(0);
  const [score, setScore]           = useState(0);
  const [lives, setLives]           = useState(3);
  const [totalScore, setTotalScore] = useState(0);
  const [unlockedLevel, setUnlockedLevel] = useState(0);
  const [showControls, setShowControls]   = useState(false);
  const [levelTimeLeft, setLevelTimeLeft] = useState(180);

  const stopGame = useCallback(() => {
    if (gameRef.current) { gameRef.current.stop(); gameRef.current = null; }
  }, []);

  const startLevel = useCallback((idx, curLives = 3, prevScore = 0) => {
    stopGame();
    setLevelIdx(idx);
    setScore(prevScore);
    setLives(curLives);
    setScreen('playing');
    setLevelTimeLeft(180);

    // Wait one tick for canvas to mount
    setTimeout(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const g = new Game(canvas, idx, (changes) => {
        if (changes.score         !== undefined) setScore(changes.score);
        if (changes.levelTimeLeft !== undefined) setLevelTimeLeft(changes.levelTimeLeft);
        if (changes.lives   !== undefined) setLives(changes.lives);
        if (changes.levelComplete) {
          setTotalScore(ts => ts + changes.score);
          setScreen('levelcomplete');
          setUnlockedLevel(u => Math.max(u, idx + 1));
          stopGame();
        }
        if (changes.gameover) {
          setScreen('gameover');
          stopGame();
        }
      });
      g.start();
      gameRef.current = g;
    }, 50);
  }, [stopGame]);

  // Auth guard
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login', { state: { from: { pathname: '/games/mario' }, message: 'Please login to play games.' } });
    }
  }, [user, authLoading, navigate]);

  // Keyboard events
  useEffect(() => {
    if (screen !== 'playing') return;
    const down = (e) => {
      if (gameRef.current) gameRef.current.keys[e.key] = true;
      if ([' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) e.preventDefault();
    };
    const up = (e) => { if (gameRef.current) gameRef.current.keys[e.key] = false; };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup',   up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, [screen]);

  useEffect(() => () => stopGame(), [stopGame]);

  const levelColors = ['#00ff88', '#8855ff', '#ff4757'];
  const levelIcons  = ['🌾', '🌩️', '🌊'];

  // ── RENDER ──────────────────────────────────────────────────
  return (
    <div style={{
      minHeight: '100vh', background: '#050a1a',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      fontFamily: 'Orbitron, sans-serif',
      paddingTop: 84,
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Exo+2:wght@400;600&display=swap');
        @keyframes titleFloat { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        @keyframes starSpin   { to{transform:rotate(360deg)} }
        @keyframes blink      { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes slideUp    { from{opacity:0;transform:translateY(30px)} to{opacity:1;transform:translateY(0)} }
        @keyframes coin       { 0%,100%{transform:scaleX(1)} 50%{transform:scaleX(0.2)} }
        .mario-btn {
          padding: 12px 32px; border: none; border-radius: 12px;
          font-family: Orbitron, sans-serif; font-weight: 700; font-size: 1rem;
          cursor: pointer; transition: all 0.2s; letter-spacing: 1px;
        }
        .mario-btn:hover { transform: scale(1.06) translateY(-2px); box-shadow: 0 6px 24px rgba(0,0,0,0.4); }
        .mario-btn:active { transform: scale(0.97); }
        .level-card { transition: all 0.25s; }
        .level-card:hover { transform: translateY(-4px) scale(1.02); }
        canvas { display: block; border-radius: 12px; }
      `}</style>

      {/* ── MENU ── */}
      {screen === 'menu' && (
        <div style={{ textAlign: 'center', animation: 'slideUp 0.4s ease-out', maxWidth: 700, padding: '0 20px' }}>
          <div style={{ fontSize: '3.5rem', animation: 'titleFloat 2.5s ease-in-out infinite', marginBottom: 8 }}>🚜</div>
          <h1 style={{
            fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 900,
            background: 'linear-gradient(135deg, #00ff88, #00cfff, #ffd700)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            marginBottom: 4, letterSpacing: 2,
          }}>SMART FARM MANAGER</h1>
          <div style={{ color: '#ffd700', fontSize: '0.9rem', letterSpacing: 3, marginBottom: 6 }}>
            ★ MARIO EDITION ★
          </div>
          <p style={{ color: '#7a9bb5', fontFamily: 'Exo 2, sans-serif', marginBottom: 36, fontSize: '0.95rem' }}>
            Run, jump, and protect your farm from space weather disasters across 3 epic levels!
          </p>

          {/* Level select */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 32 }}>
            {LEVELS.map((lv, i) => {
              const locked = i > unlockedLevel;
              return (
                <div key={i} className="level-card" style={{
                  background: locked ? 'rgba(255,255,255,0.03)' : `rgba(${i===0?'0,255,136':i===1?'136,85,255':'255,71,87'},0.08)`,
                  border: `2px solid ${locked ? 'rgba(255,255,255,0.1)' : levelColors[i] + '55'}`,
                  borderRadius: 16, padding: 20,
                  cursor: locked ? 'not-allowed' : 'pointer',
                  opacity: locked ? 0.45 : 1,
                }}
                  onClick={() => !locked && startLevel(i, 3, 0)}
                >
                  <div style={{ fontSize: '2rem', marginBottom: 8 }}>{locked ? '🔒' : levelIcons[i]}</div>
                  <div style={{ color: locked ? '#555' : levelColors[i], fontSize: '0.7rem', letterSpacing: 2, marginBottom: 4 }}>
                    LEVEL {i + 1}
                  </div>
                  <div style={{ color: locked ? '#444' : '#e8f4f8', fontSize: '0.9rem', fontWeight: 700, marginBottom: 4 }}>
                    {lv.name}
                  </div>
                  <div style={{ color: '#4a6a80', fontSize: '0.7rem', fontFamily: 'Exo 2, sans-serif', lineHeight: 1.4 }}>
                    {locked ? 'Complete prev level' : lv.subtitle}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Controls toggle */}
          <button className="mario-btn" onClick={() => setShowControls(s => !s)}
            style={{ background: 'rgba(0,207,255,0.15)', color: '#00cfff', border: '1px solid rgba(0,207,255,0.3)', marginBottom: 16 }}>
            {showControls ? '▲ Hide Controls' : '▼ How to Play'}
          </button>
          {showControls && (
            <div style={{
              background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 12, padding: 20, marginBottom: 20, textAlign: 'left',
              animation: 'slideUp 0.2s ease-out',
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {[
                  ['⬅️ ➡️ or A / D', 'Move'],
                  ['⬆️ or W or Space', 'Jump'],
                  ['🌾 Seeds', '+50 points'],
                  ['🛡️ Shield', 'Absorb 1 hit'],
                  ['❤️ Heart', '+1 Life'],
                  ['⭐ Star', 'Invincible!'],
                  ['Stomp enemies', '+100 points'],
                  ['🏁 Flag', 'Complete level!'],
                ].map(([k, v], i) => (
                  <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span style={{ color: '#ffd700', fontSize: '0.82rem', fontFamily: 'Exo 2, sans-serif', minWidth: 120 }}>{k}</span>
                    <span style={{ color: '#7a9bb5', fontSize: '0.82rem', fontFamily: 'Exo 2, sans-serif' }}>{v}</span>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 12, color: '#4a6a80', fontSize: '0.75rem', fontFamily: 'Exo 2, sans-serif' }}>
                Enemies: ☀️ Solar Flare (Level 1–3) · 🌩️ Geomagnetic Storm (Level 2–3) · 🌊 CME (Level 3)
              </div>
            </div>
          )}

          <div style={{ marginTop: 8 }}>
            <Link to="/games">
              <button className="mario-btn" style={{ background: 'rgba(255,255,255,0.06)', color: '#7a9bb5', border: '1px solid rgba(255,255,255,0.1)' }}>
                ← Back to Game Center
              </button>
            </Link>
          </div>
        </div>
      )}

      {/* ── PLAYING ── */}
      {screen === 'playing' && (
        <div style={{ width: W, maxWidth: '100%', animation: 'slideUp 0.3s ease-out' }}>
          {/* HUD */}
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '10px 16px', marginBottom: 8,
            background: 'rgba(0,0,0,0.5)', borderRadius: 12,
            border: '1px solid rgba(255,255,255,0.06)',
          }}>
            <div style={{ display: 'flex', align: 'center', gap: 6 }}>
              <span style={{ color: '#ffd700', fontSize: '1rem' }}>SCORE</span>
              <span style={{ color: '#fff', fontWeight: 700, fontSize: '1.1rem', marginLeft: 8 }}>{score}</span>
            </div>
            <div style={{ color: levelColors[levelIdx], fontSize: '0.85rem', letterSpacing: 2 }}>
              {levelIcons[levelIdx]} {LEVELS[levelIdx].name.toUpperCase()}
            </div>
            <div style={{ display: 'flex', gap: 4 }}>
              {Array.from({length: 3}).map((_, i) => (
                <span key={i} style={{ fontSize: '1.1rem', opacity: i < lives ? 1 : 0.2 }}>❤️</span>
              ))}
            </div>
          </div>

          <canvas ref={canvasRef} width={W} height={H}
            style={{ border: '2px solid rgba(255,255,255,0.1)', borderRadius: 12, maxWidth: '100%' }} />

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, padding: '0 4px' }}>
            <div style={{ color: '#4a6a80', fontSize: '0.75rem', fontFamily: 'Exo 2, sans-serif' }}>
              ← → Move &nbsp;|&nbsp; ↑ / Space Jump &nbsp;|&nbsp; Stomp enemies from above!
            </div>
            <button onClick={() => { stopGame(); setScreen('menu'); }}
              style={{ background: 'none', border: '1px solid rgba(255,71,87,0.3)', color: '#ff6b7a', borderRadius: 8, padding: '4px 12px', cursor: 'pointer', fontSize: '0.75rem', fontFamily: 'Orbitron, sans-serif' }}>
              ✕ Quit
            </button>
          </div>
        </div>
      )}

      {/* ── LEVEL COMPLETE ── */}
      {screen === 'levelcomplete' && (
        <div style={{ textAlign: 'center', animation: 'slideUp 0.4s ease-out', maxWidth: 480, padding: '0 20px' }}>
          <div style={{ fontSize: '4rem', marginBottom: 12, animation: 'starSpin 2s linear infinite' }}>⭐</div>
          <h2 style={{ color: '#ffd700', fontSize: '2rem', marginBottom: 4 }}>LEVEL CLEAR!</h2>
          <div style={{ color: levelColors[levelIdx], fontSize: '0.9rem', letterSpacing: 2, marginBottom: 20 }}>
            {LEVELS[levelIdx].name} — Complete!
          </div>
          <div style={{
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 16, padding: 24, marginBottom: 24,
          }}>
            <div style={{ fontSize: '2.5rem', color: '#ffd700', fontWeight: 900 }}>{score}</div>
            <div style={{ color: '#7a9bb5', fontSize: '0.8rem', marginTop: 4 }}>Points Earned</div>
            <div style={{ color: '#00ff88', fontSize: '0.85rem', marginTop: 12, display: 'flex', gap: 4, justifyContent: 'center' }}>
              {Array.from({length: lives}).map((_, i) => <span key={i}>❤️</span>)}
              <span style={{ marginLeft: 8, fontFamily: 'Exo 2, sans-serif', color: '#7a9bb5' }}>{lives} lives remaining</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            {levelIdx < LEVELS.length - 1 ? (
              <button className="mario-btn"
                style={{ background: 'linear-gradient(135deg, #00ff88, #00cfff)', color: '#050a1a' }}
                onClick={() => startLevel(levelIdx + 1, lives, score)}>
                ▶ Next Level →
              </button>
            ) : (
              <button className="mario-btn"
                style={{ background: 'linear-gradient(135deg, #ffd700, #ff8800)', color: '#050a1a' }}
                onClick={() => setScreen('win')}>
                🏆 Final Score!
              </button>
            )}
            <button className="mario-btn"
              style={{ background: 'rgba(255,255,255,0.06)', color: '#7a9bb5', border: '1px solid rgba(255,255,255,0.1)' }}
              onClick={() => startLevel(levelIdx, 3, score)}>
              🔄 Replay Level
            </button>
          </div>
        </div>
      )}

      {/* ── GAME OVER ── */}
      {screen === 'gameover' && (
        <div style={{ textAlign: 'center', animation: 'slideUp 0.4s ease-out', maxWidth: 420, padding: '0 20px' }}>
          <div style={{ fontSize: '4rem', marginBottom: 12 }}>💔</div>
          <h2 style={{ color: '#ff4757', fontSize: '2rem', marginBottom: 8 }}>GAME OVER</h2>
          <p style={{ color: '#7a9bb5', fontFamily: 'Exo 2, sans-serif', marginBottom: 20 }}>
            Space weather got the better of your farm! Try again.
          </p>
          <div style={{ color: '#ffd700', fontSize: '1.4rem', fontWeight: 700, marginBottom: 24 }}>
            Score: {score}
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="mario-btn"
              style={{ background: 'linear-gradient(135deg, #ff4757, #ff6b81)', color: '#fff' }}
              onClick={() => startLevel(levelIdx, 3, 0)}>
              🔄 Try Again
            </button>
            <button className="mario-btn"
              style={{ background: 'rgba(255,255,255,0.06)', color: '#7a9bb5', border: '1px solid rgba(255,255,255,0.1)' }}
              onClick={() => { setScore(0); setTotalScore(0); setScreen('menu'); }}>
              🏠 Main Menu
            </button>
          </div>
        </div>
      )}

      {/* ── WIN SCREEN ── */}
      {screen === 'win' && (() => {
        // Save score when win screen appears
        axios.post('/api/game/save-score', { game_type: 'mario', score, max_score: 1500 }).catch(() => {});
        return (
          <ScoreBoard
            gameType="mario"
            score={score}
            maxScore={1500}
            username={user?.username}
            stats={[
              { label: 'Levels Done', value: '3 / 3',       color: 'var(--neon-green)'  },
              { label: 'Lives Left',  value: `${lives} ❤️`, color: '#ff4757'            },
              { label: 'Grade',       value: score>=1200?'A+':score>=900?'A':score>=600?'B':'C', color: 'var(--solar-yellow)' },
            ]}
            onPlayAgain={() => { setScore(0); setTotalScore(0); setUnlockedLevel(0); setScreen('menu'); }}
          />
        );
      })()}
    </div>
  );
};
export default SmartFarmMarioGame;
