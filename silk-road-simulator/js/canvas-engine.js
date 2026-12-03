/**
 * Canvas 2D Animation Engine cho Mô phỏng Con Đường Tơ Lụa
 * Vẽ đoàn ngựa (đường bộ), thuyền buồm (đường biển), 8 chướng ngại vật,
 * hiệu ứng chướng ngại tan đi, hiệu ứng rơi hàng hóa và hoạt ảnh kết thúc (ăn mừng / buồn).
 */

class SilkRoadCanvasEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 720;
    this.height = 393;
    this.dpr = window.devicePixelRatio || 1;

    this.routeId = 'land';
    this.traveler = {
      x: 90,
      y: 49,
      angle: Math.PI,
      facingLeft: true,
      moving: false,
      cargoCount: 4,
      mood: 'normal', // 'normal' | 'alert' | 'happy' | 'sad'
      shake: 0
    };

    this.departEffect = null; // { x, y, t, duration }
    this.obstacle = null; // { type, x, y, mode: 'active'|'dispersing'|'fading', t, disperseT }
    this.trailParticles = [];
    this.burstParticles = [];
    this.droppedGoods = [];
    this.floatingTexts = [];

    // Ending scene particles
    this.endingMood = null; // null | 'celebrate' | 'sad'
    this.endingT = 0;
    this.fireworks = [];
    this.confetti = [];
    this.raindrops = [];
    this.teardrops = [];

    // Screen shake
    this.screenShake = 0;
    this.time = 0;
    this.lastFrame = performance.now();
    this.running = false;
    this.rafId = null;

    this.resize();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = rect.width;
    this.height = rect.height;
    this.canvas.width = Math.round(rect.width * this.dpr);
    this.canvas.height = Math.round(rect.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  toPx(pctX, pctY) {
    return {
      x: (pctX / 100) * this.width,
      y: (pctY / 100) * this.height
    };
  }

  // Smooth Catmull-Rom spline sampler with uniform arc-length lookup
  static buildSpline(points, samplesPerSeg = 28) {
    if (!points || points.length < 2) return { pts: points || [], totalLen: 0, cumLen: [0] };
    const dense = [];
    const n = points.length;
    for (let i = 0; i < n - 1; i++) {
      const p0 = points[Math.max(0, i - 1)];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[Math.min(n - 1, i + 2)];
      for (let s = 0; s < samplesPerSeg; s++) {
        const t = s / samplesPerSeg;
        const t2 = t * t;
        const t3 = t2 * t;
        const x =
          0.5 *
          (2 * p1[0] +
            (-p0[0] + p2[0]) * t +
            (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
            (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y =
          0.5 *
          (2 * p1[1] +
            (-p0[1] + p2[1]) * t +
            (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
            (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        dense.push([x, y]);
      }
    }
    dense.push(points[n - 1]);

    const cumLen = [0];
    let total = 0;
    for (let i = 1; i < dense.length; i++) {
      const dx = dense[i][0] - dense[i - 1][0];
      const dy = dense[i][1] - dense[i - 1][1];
      total += Math.hypot(dx, dy);
      cumLen.push(total);
    }
    return { pts: dense, totalLen: total, cumLen };
  }

  static sampleSpline(spline, u) {
    const clamped = Math.max(0, Math.min(1, u));
    const target = clamped * spline.totalLen;
    const { pts, cumLen } = spline;
    let lo = 0;
    let hi = cumLen.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (cumLen[mid] <= target) lo = mid;
      else hi = mid;
    }
    const segLen = cumLen[hi] - cumLen[lo] || 1;
    const f = (target - cumLen[lo]) / segLen;
    const x = pts[lo][0] + (pts[hi][0] - pts[lo][0]) * f;
    const y = pts[lo][1] + (pts[hi][1] - pts[lo][1]) * f;
    const dx = pts[hi][0] - pts[lo][0];
    const dy = pts[hi][1] - pts[lo][1];
    return { x, y, angle: Math.atan2(dy, dx) };
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastFrame = performance.now();
    const loop = (now) => {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
      this.lastFrame = now;
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }

  reset(routeId, startPoint) {
    this.routeId = routeId;
    this.traveler = {
      x: startPoint ? startPoint.x : 90.0,
      y: startPoint ? startPoint.y : 49.0,
      angle: Math.PI,
      facingLeft: true,
      moving: false,
      cargoCount: 5,
      mood: 'normal',
      shake: 0
    };
    this.departEffect = null;
    this.obstacle = null;
    this.trailParticles = [];
    this.burstParticles = [];
    this.droppedGoods = [];
    this.floatingTexts = [];
    this.endingMood = null;
    this.endingT = 0;
    this.fireworks = [];
    this.confetti = [];
    this.raindrops = [];
    this.teardrops = [];
    this.screenShake = 0;
  }

  triggerDepart(x, y, startName) {
    this.departEffect = { x, y, t: 0, duration: 1.5 };
    const title = `XUẤT PHÁT TỪ ${(startName || 'TUYỀN CHÂU').toUpperCase()}!`;
    this.addFloatingText(x, y - 7, title, '#f6d365', '#3b1d0a', 2.0);
    const p = this.toPx(x, y);
    for (let i = 0; i < 24; i++) {
      const a = (Math.PI * 2 * i) / 24;
      const spd = 25 + Math.random() * 55;
      this.burstParticles.push({
        x: p.x,
        y: p.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0,
        maxLife: 0.7 + Math.random() * 0.5,
        size: 2.5 + Math.random() * 3,
        color: i % 2 === 0 ? '#f6d365' : '#fff6d6'
      });
    }
  }

  spawnObstacle(type, x, y) {
    this.obstacle = {
      type,
      x,
      y,
      mode: 'active',
      t: 0,
      disperseT: 0
    };
    this.screenShake = 0.45;
    this.traveler.mood = 'alert';
  }

  disperseObstacle(labelText) {
    if (!this.obstacle) return;
    this.obstacle.mode = 'dispersing';
    this.obstacle.disperseT = 0;
    this.traveler.mood = 'happy';
    const p = this.toPx(this.obstacle.x, this.obstacle.y);
    for (let i = 0; i < 42; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 30 + Math.random() * 110;
      this.burstParticles.push({
        x: p.x + (Math.random() - 0.5) * 20,
        y: p.y + (Math.random() - 0.5) * 20,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 15,
        life: 0,
        maxLife: 0.8 + Math.random() * 0.6,
        size: 2.5 + Math.random() * 4.5,
        color: i % 3 === 0 ? '#ffd700' : i % 3 === 1 ? '#58d68d' : '#fff7d1'
      });
    }
    this.addFloatingText(
      this.obstacle.x,
      this.obstacle.y - 8,
      labelText || '✨ Chướng ngại đã tan!',
      '#e8fff0',
      '#145a32',
      1.8
    );
  }

  triggerCargoDrop(cargoItem) {
    if (this.obstacle) {
      this.obstacle.mode = 'fading';
      this.obstacle.disperseT = 0;
    }
    this.traveler.mood = 'sad';
    this.screenShake = 0.5;
    const p = this.toPx(this.traveler.x, this.traveler.y);
    const isSea = this.routeId === 'sea';
    const dir = Math.random() > 0.5 ? 1 : -1;

    // Tạo 2 vật phẩm rơi (1 kiện hàng chính + 1 vật nhỏ phụ cho sinh động)
    this.droppedGoods.push({
      x: p.x,
      y: p.y - 8,
      vx: dir * (28 + Math.random() * 22),
      vy: -95 - Math.random() * 25,
      groundY: p.y + 20,
      rot: 0,
      vRot: dir * 7.5,
      bounces: 0,
      isSea,
      splashed: false,
      splashT: 0,
      life: 0,
      maxLife: 2.4,
      cargo: cargoItem
    });

    this.addFloatingText(
      this.traveler.x,
      this.traveler.y - 9,
      `💔 Rơi mất ${cargoItem.name}!`,
      '#ffe5e5',
      '#8e1c1c',
      2.0
    );
  }

  triggerCheckpointSparkle(x, y, name, cleared) {
    const p = this.toPx(x, y);
    const col1 = cleared ? '#ffd700' : '#f0b27a';
    const col2 = cleared ? '#58d68d' : '#e59866';
    for (let i = 0; i < 24; i++) {
      const a = (Math.PI * 2 * i) / 24;
      const spd = 20 + Math.random() * 55;
      this.burstParticles.push({
        x: p.x,
        y: p.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.4,
        size: 2.5 + Math.random() * 3,
        color: i % 2 === 0 ? col1 : col2
      });
    }
    this.addFloatingText(
      x,
      y - 7,
      cleared ? `🏁 Đã đến ${name}!` : `⚑ Qua trạm ${name}`,
      '#fff8e1',
      cleared ? '#1e5631' : '#7e4a18',
      1.7
    );
  }

  startEndingMood(mood) {
    this.endingMood = mood; // 'celebrate' | 'sad'
    this.endingT = 0;
    this.traveler.moving = false;
    this.traveler.mood = mood === 'celebrate' ? 'happy' : 'sad';
    this.fireworks = [];
    this.confetti = [];
    this.raindrops = [];
    this.teardrops = [];

    if (mood === 'celebrate') {
      const colors = ['#ff4d4f', '#ffd700', '#36cfc9', '#73d13d', '#ff85c0', '#ffa940'];
      for (let i = 0; i < 95; i++) {
        this.confetti.push({
          x: Math.random() * this.width,
          y: -Math.random() * this.height,
          vx: (Math.random() - 0.5) * 40,
          vy: 45 + Math.random() * 75,
          w: 5 + Math.random() * 5,
          h: 3 + Math.random() * 4,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 8,
          color: colors[i % colors.length]
        });
      }
      this.spawnFirework();
      this.spawnFirework();
    } else {
      for (let i = 0; i < 120; i++) {
        this.raindrops.push({
          x: Math.random() * (this.width + 120),
          y: Math.random() * this.height,
          len: 10 + Math.random() * 14,
          speed: 220 + Math.random() * 140
        });
      }
    }
  }

  spawnFirework() {
    const cx = this.width * (0.12 + Math.random() * 0.76);
    const cy = this.height * (0.12 + Math.random() * 0.45);
    const palette = ['#ffd700', '#ff4d4f', '#40a9ff', '#73d13d', '#ff85c0', '#ffec3d'];
    const baseColor = palette[Math.floor(Math.random() * palette.length)];
    const sparks = [];
    const count = 28;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.15;
      const spd = 45 + Math.random() * 85;
      sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        color: i % 4 === 0 ? '#ffffff' : baseColor
      });
    }
    this.fireworks.push({ life: 0, maxLife: 1.25, sparks });
  }

  addFloatingText(pctX, pctY, text, fg, bg, duration = 1.6) {
    const p = this.toPx(pctX, pctY);
    this.floatingTexts.push({
      x: Math.max(95, Math.min(this.width - 95, p.x)),
      y: Math.max(30, p.y),
      text,
      fg,
      bg,
      life: 0,
      maxLife: duration
    });
  }

  update(dt) {
    this.time += dt;
    if (this.screenShake > 0) {
      this.screenShake = Math.max(0, this.screenShake - dt);
    }

    // Depart ring
    if (this.departEffect) {
      this.departEffect.t += dt;
      if (this.departEffect.t >= this.departEffect.duration) {
        this.departEffect = null;
      }
    }

    // Trail dust / wake while traveling
    if (this.traveler.moving && Math.random() < 0.55) {
      const p = this.toPx(this.traveler.x, this.traveler.y);
      if (this.routeId === 'land') {
        this.trailParticles.push({
          x: p.x + (this.traveler.facingLeft ? 10 : -10) + (Math.random() - 0.5) * 6,
          y: p.y + 8 + (Math.random() - 0.5) * 4,
          vx: (this.traveler.facingLeft ? 14 : -14) + (Math.random() - 0.5) * 8,
          vy: -6 - Math.random() * 10,
          size: 3 + Math.random() * 4,
          life: 0,
          maxLife: 0.65,
          type: 'dust'
        });
      } else {
        this.trailParticles.push({
          x: p.x + (Math.random() - 0.5) * 6,
          y: p.y + 6,
          vx: 0,
          vy: 0,
          size: 4,
          life: 0,
          maxLife: 0.9,
          type: 'wake'
        });
      }
    }

    // Update trail particles
    for (let i = this.trailParticles.length - 1; i >= 0; i--) {
      const pt = this.trailParticles[i];
      pt.life += dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.type === 'wake') pt.size += dt * 18;
      if (pt.life >= pt.maxLife) this.trailParticles.splice(i, 1);
    }

    // Update burst particles
    for (let i = this.burstParticles.length - 1; i >= 0; i--) {
      const pt = this.burstParticles[i];
      pt.life += dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 45 * dt;
      pt.vx *= 0.98;
      if (pt.life >= pt.maxLife) this.burstParticles.splice(i, 1);
    }

    // Update obstacle
    if (this.obstacle) {
      this.obstacle.t += dt;
      if (this.obstacle.mode === 'dispersing' || this.obstacle.mode === 'fading') {
        this.obstacle.disperseT += dt;
        if (this.obstacle.disperseT >= 1.1) {
          this.obstacle = null;
        }
      }
    }

    // Update dropped goods physics
    for (let i = this.droppedGoods.length - 1; i >= 0; i--) {
      const g = this.droppedGoods[i];
      g.life += dt;
      if (!g.splashed) {
        g.vy += 260 * dt;
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        g.rot += g.vRot * dt;

        if (g.y >= g.groundY) {
          g.y = g.groundY;
          if (g.isSea) {
            g.splashed = true;
            g.splashT = 0;
            // Water droplets burst
            for (let k = 0; k < 14; k++) {
              this.burstParticles.push({
                x: g.x,
                y: g.y,
                vx: (Math.random() - 0.5) * 90,
                vy: -40 - Math.random() * 80,
                life: 0,
                maxLife: 0.65,
                size: 2.5 + Math.random() * 2.5,
                color: k % 2 === 0 ? '#e3f7ff' : '#73c6f2'
              });
            }
          } else {
            if (g.bounces < 2) {
              g.vy = -g.vy * 0.45;
              g.vx *= 0.65;
              g.vRot *= 0.55;
              g.bounces++;
              // Dust puff on bounce
              for (let k = 0; k < 8; k++) {
                this.burstParticles.push({
                  x: g.x,
                  y: g.y + 4,
                  vx: (Math.random() - 0.5) * 55,
                  vy: -15 - Math.random() * 35,
                  life: 0,
                  maxLife: 0.5,
                  size: 3 + Math.random() * 3,
                  color: '#d9b98b'
                });
              }
            } else {
              g.vy = 0;
              g.vx = 0;
              g.vRot = 0;
            }
          }
        }
      } else {
        g.splashT += dt;
        g.y += dt * 10; // sinks gently
      }
      if (g.life >= g.maxLife) this.droppedGoods.splice(i, 1);
    }

    // Update floating texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life += dt;
      ft.y -= dt * 14;
      if (ft.life >= ft.maxLife) this.floatingTexts.splice(i, 1);
    }

    // Update ending mood animations
    if (this.endingMood === 'celebrate') {
      this.endingT += dt;
      if (Math.random() < dt * 2.1) this.spawnFirework();
      for (let i = this.fireworks.length - 1; i >= 0; i--) {
        const fw = this.fireworks[i];
        fw.life += dt;
        for (const sp of fw.sparks) {
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.vy += 60 * dt;
          sp.vx *= 0.98;
        }
        if (fw.life >= fw.maxLife) this.fireworks.splice(i, 1);
      }
      for (const c of this.confetti) {
        c.x += c.vx * dt + Math.sin(this.time * 3 + c.rot) * 18 * dt;
        c.y += c.vy * dt;
        c.rot += c.vRot * dt;
        if (c.y > this.height + 12) {
          c.y = -10;
          c.x = Math.random() * this.width;
        }
      }
    } else if (this.endingMood === 'sad') {
      this.endingT += dt;
      for (const r of this.raindrops) {
        r.x -= r.speed * 0.25 * dt;
        r.y += r.speed * dt;
        if (r.y > this.height + 15) {
          r.y = -15;
          r.x = Math.random() * (this.width + 120);
        }
      }
      // Teardrops near traveler
      if (Math.random() < dt * 3.2) {
        const p = this.toPx(this.traveler.x, this.traveler.y);
        this.teardrops.push({
          x: p.x + (Math.random() - 0.5) * 18,
          y: p.y - 16,
          vy: 30 + Math.random() * 20,
          life: 0,
          maxLife: 0.9
        });
      }
      for (let i = this.teardrops.length - 1; i >= 0; i--) {
        const td = this.teardrops[i];
        td.life += dt;
        td.y += td.vy * dt;
        if (td.life >= td.maxLife) this.teardrops.splice(i, 1);
      }
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    ctx.save();
    if (this.screenShake > 0) {
      const mag = this.screenShake * 10;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // 1. Sad overcast / Celebrate golden glow atmosphere
    if (this.endingMood === 'sad') {
      ctx.fillStyle = 'rgba(22, 34, 52, 0.34)';
      ctx.fillRect(0, 0, this.width, this.height);
    } else if (this.endingMood === 'celebrate') {
      const p = this.toPx(this.traveler.x, this.traveler.y);
      const grad = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, this.width * 0.55);
      grad.addColorStop(0, 'rgba(255, 223, 100, 0.28)');
      grad.addColorStop(1, 'rgba(255, 223, 100, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // 2. Departure pulsing rings at Tuyền Châu
    if (this.departEffect) {
      const p = this.toPx(this.departEffect.x, this.departEffect.y);
      const prog = this.departEffect.t / this.departEffect.duration;
      for (let ring = 0; ring < 2; ring++) {
        const rp = (prog + ring * 0.35) % 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 8 + rp * 48, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(246, 211, 101, ${(1 - rp) * 0.85})`;
        ctx.lineWidth = 3 * (1 - rp) + 1;
        ctx.stroke();
      }
    }

    // 3. Trail particles (dust or water wake)
    for (const pt of this.trailParticles) {
      const alpha = 1 - pt.life / pt.maxLife;
      if (pt.type === 'dust') {
        ctx.fillStyle = `rgba(218, 184, 132, ${alpha * 0.65})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = `rgba(235, 250, 255, ${alpha * 0.7})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(pt.x, pt.y, pt.size, pt.size * 0.45, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // 4. Dropped goods animation
    for (const g of this.droppedGoods) {
      this.drawDroppedGood(ctx, g);
    }

    // 5. Traveler sprite (Horse caravan or Sailing ship)
    const tp = this.toPx(this.traveler.x, this.traveler.y);
    const scale = Math.max(0.75, Math.min(1.25, this.width / 820));
    if (this.routeId === 'land') {
      this.drawHorseCaravan(ctx, tp.x, tp.y, scale);
    } else {
      this.drawMerchantShip(ctx, tp.x, tp.y, scale);
    }

    // 6. Active or dispersing Obstacle animation
    if (this.obstacle) {
      const op = this.toPx(this.obstacle.x, this.obstacle.y);
      this.drawObstacle(ctx, this.obstacle, op.x, op.y, scale);
    }

    // 7. Burst particles
    for (const pt of this.burstParticles) {
      const alpha = Math.max(0, 1 - pt.life / pt.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 8. Ending mood overlays (Fireworks + Confetti OR Rain + Clouds + Tears)
    if (this.endingMood === 'celebrate') {
      this.drawCelebrationEnding(ctx);
    } else if (this.endingMood === 'sad') {
      this.drawSadEnding(ctx, tp.x, tp.y);
    }

    // 9. Floating text callouts
    for (const ft of this.floatingTexts) {
      const alpha =
        ft.life < 0.2
          ? ft.life / 0.2
          : ft.life > ft.maxLife - 0.35
            ? (ft.maxLife - ft.life) / 0.35
            : 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.font = '700 13px "Be Vietnam Pro", system-ui, sans-serif';
      const padX = 12;
      const w = ctx.measureText(ft.text).width + padX * 2;
      const h = 26;
      const clampedCenterX = Math.max(w / 2 + 10, Math.min(this.width - w / 2 - 10, ft.x));
      const rx = clampedCenterX - w / 2;
      const ry = Math.max(8, ft.y - h / 2);
      ctx.fillStyle = ft.bg;
      this.roundRect(ctx, rx, ry, w, h, 13);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 232, 168, 0.75)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = ft.fg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ft.text, clampedCenterX, ry + h / 2 + 0.5);
      ctx.restore();
    }

    ctx.restore();
  }

  // ==================== SPRITE: ĐOÀN NGỰA (ĐƯỜNG BỘ) ====================
  drawHorseCaravan(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    const isMoving = this.traveler.moving;
    const mood = this.traveler.mood;
    const gallop = isMoving ? Math.sin(this.time * 16) : 0;
    const bob = isMoving ? Math.abs(Math.sin(this.time * 16)) * -3.5 : mood === 'happy' ? Math.abs(Math.sin(this.time * 8)) * -5 : 0;

    // Ground shadow
    ctx.fillStyle = 'rgba(30, 18, 8, 0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 13, 21, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Golden halo ring under traveler
    ctx.strokeStyle = mood === 'alert' ? 'rgba(220, 48, 35, 0.85)' : 'rgba(255, 215, 95, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 13, 24 + Math.sin(this.time * 6) * 2, 8, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Flip horizontally to face movement direction (default sprite faces LEFT)
    if (!this.traveler.facingLeft) {
      ctx.scale(-1, 1);
    }

    ctx.translate(0, bob);
    if (mood === 'happy' && this.endingMood === 'celebrate') {
      ctx.rotate(Math.sin(this.time * 7) * 0.14);
    } else if (mood === 'sad') {
      ctx.rotate(-0.08);
    }

    // Back legs
    ctx.strokeStyle = '#5c3118';
    ctx.lineWidth = 3.6;
    ctx.lineCap = 'round';
    this.drawLeg(ctx, 8, 3, 10 + gallop * 6, 13);
    this.drawLeg(ctx, -9, 3, -11 - gallop * 6, 13);

    // Tail flowing
    ctx.strokeStyle = '#3a1d0d';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(14, -3);
    ctx.quadraticCurveTo(23, -1 + Math.sin(this.time * 12) * 3, 21, 8);
    ctx.stroke();

    // Horse body
    ctx.fillStyle = '#8b4a24';
    ctx.beginPath();
    ctx.ellipse(1, -1, 15, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4a230e';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Front legs
    ctx.strokeStyle = '#753d1c';
    ctx.lineWidth = 3.6;
    this.drawLeg(ctx, 10, 4, 12 - gallop * 7, 13);
    this.drawLeg(ctx, -10, 4, -12 + gallop * 7, 13);

    // Horse neck & head
    const headDrop = mood === 'sad' ? 6 : 0;
    ctx.fillStyle = '#8b4a24';
    ctx.beginPath();
    ctx.moveTo(-10, -4);
    ctx.lineTo(-17, -14 + headDrop);
    ctx.lineTo(-12, -16 + headDrop);
    ctx.lineTo(-4, -5);
    ctx.closePath();
    ctx.fill();

    // Head snout
    ctx.beginPath();
    ctx.ellipse(-19, -13 + headDrop, 6.5, 3.6, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4a230e';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Mane
    ctx.strokeStyle = '#3a1d0d';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-12, -15 + headDrop);
    ctx.lineTo(-7, -7);
    ctx.stroke();

    // Eye
    ctx.fillStyle = '#1b1008';
    ctx.beginPath();
    ctx.arc(-18.5, -14.2 + headDrop, 1.2, 0, Math.PI * 2);
    ctx.fill();

    // Silk saddle blanket
    ctx.fillStyle = '#b92b27';
    ctx.beginPath();
    ctx.roundRect(-5, -9, 13, 8, 2);
    ctx.fill();
    ctx.strokeStyle = '#f5c542';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Cargo packs on horse back (reflecting remaining cargo count)
    const packs = this.traveler.cargoCount;
    if (packs >= 1) {
      ctx.fillStyle = '#d93829'; // Cuộn tơ lụa đỏ
      ctx.beginPath();
      ctx.roundRect(6, -12, 8, 5, 2);
      ctx.fill();
      ctx.strokeStyle = '#f5c542';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    if (packs >= 2) {
      ctx.fillStyle = '#2980b9'; // Gốm sứ xanh
      ctx.beginPath();
      ctx.arc(11, -5, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
    if (packs >= 3) {
      ctx.fillStyle = '#e6b83a'; // Túi trà/gia vị vàng
      ctx.beginPath();
      ctx.roundRect(6, -16, 7, 4.5, 2);
      ctx.fill();
    }

    // Merchant rider
    const slump = mood === 'sad' ? 3 : 0;
    // Robe
    ctx.fillStyle = '#1f4e78';
    ctx.beginPath();
    ctx.moveTo(-4, -9);
    ctx.lineTo(4, -9);
    ctx.lineTo(3, -19 + slump);
    ctx.lineTo(-3, -19 + slump);
    ctx.closePath();
    ctx.fill();
    // Gold sash
    ctx.strokeStyle = '#f5c542';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-3, -13 + slump);
    ctx.lineTo(3, -13 + slump);
    ctx.stroke();

    // Rider head
    ctx.fillStyle = '#f5cba7';
    ctx.beginPath();
    ctx.arc(0, -23 + slump, 4.3, 0, Math.PI * 2);
    ctx.fill();

    // Traditional merchant hat / turban
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.ellipse(0, -26.5 + slump, 6.2, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5c542';
    ctx.beginPath();
    ctx.arc(0, -28 + slump, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Rider arms (celebrating vs riding vs sad)
    ctx.strokeStyle = '#1f4e78';
    ctx.lineWidth = 2.4;
    if (mood === 'happy' && this.endingMood === 'celebrate') {
      const wave = Math.sin(this.time * 12) * 3;
      ctx.beginPath();
      ctx.moveTo(-2, -17);
      ctx.lineTo(-9, -27 + wave);
      ctx.moveTo(2, -17);
      ctx.lineTo(9, -27 - wave);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-2, -16 + slump);
      ctx.lineTo(-10, -13 + slump);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawLeg(ctx, x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // ==================== SPRITE: THUYỀN BUỒM (ĐƯỜNG BIỂN) ====================
  drawMerchantShip(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    const mood = this.traveler.mood;
    const sway =
      mood === 'alert'
        ? Math.sin(this.time * 14) * 0.16
        : mood === 'happy' && this.endingMood === 'celebrate'
          ? Math.sin(this.time * 6) * 0.08
          : Math.sin(this.time * 3.5) * 0.05;
    const bob = Math.sin(this.time * 4.5) * 2.4;

    // Water glow ripple under hull
    ctx.strokeStyle = mood === 'alert' ? 'rgba(235, 80, 65, 0.8)' : 'rgba(130, 225, 255, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 11, 24 + Math.sin(this.time * 5) * 2, 7, 0, 0, Math.PI * 2);
    ctx.stroke();

    if (!this.traveler.facingLeft) {
      ctx.scale(-1, 1);
    }

    ctx.translate(0, bob);
    ctx.rotate(sway);

    // Masts
    ctx.strokeStyle = '#4e2c15';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-2, 4);
    ctx.lineTo(-2, -29);
    ctx.moveTo(9, 4);
    ctx.lineTo(9, -21);
    ctx.stroke();

    // Main Junk Sail (ribbed traditional sail)
    const billow = this.traveler.moving ? 5 + Math.sin(this.time * 8) * 1.5 : 2.5;
    const droop = mood === 'sad' ? 6 : 0;
    ctx.fillStyle = mood === 'sad' ? '#b8a99a' : '#f7ead0';
    ctx.strokeStyle = '#8c5327';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-1, -26 + droop);
    ctx.quadraticCurveTo(-15 - billow, -16 + droop * 0.5, -12, -2);
    ctx.lineTo(4, -2);
    ctx.quadraticCurveTo(2 - billow * 0.4, -15 + droop * 0.5, -1, -26 + droop);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bamboo battens across sail
    ctx.strokeStyle = '#a46432';
    ctx.lineWidth = 1;
    for (let r = 1; r <= 3; r++) {
      const sy = -25 + droop + r * 6;
      ctx.beginPath();
      ctx.moveTo(-11, sy);
      ctx.lineTo(3, sy);
      ctx.stroke();
    }

    // Rear smaller sail
    ctx.fillStyle = mood === 'sad' ? '#a6988a' : '#e8c48d';
    ctx.beginPath();
    ctx.moveTo(9, -19 + droop * 0.6);
    ctx.quadraticCurveTo(1 - billow * 0.5, -12, 2, -2);
    ctx.lineTo(13, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Red Pennant flag at top of mast
    ctx.fillStyle = mood === 'happy' ? '#ffd700' : '#c0392b';
    ctx.beginPath();
    ctx.moveTo(-2, -29);
    ctx.lineTo(8, -26.5 + Math.sin(this.time * 12) * 1.5);
    ctx.lineTo(-2, -24);
    ctx.closePath();
    ctx.fill();

    // Cargo stacked on deck
    const packs = this.traveler.cargoCount;
    if (packs >= 1) {
      ctx.fillStyle = '#c0392b';
      ctx.fillRect(-10, -3, 6, 5);
    }
    if (packs >= 2) {
      ctx.fillStyle = '#2980b9';
      ctx.fillRect(-3, -3, 6, 5);
    }
    if (packs >= 3) {
      ctx.fillStyle = '#e6b83a';
      ctx.fillRect(4, -3, 5, 5);
    }

    // Wooden Hull
    ctx.fillStyle = '#6d391a';
    ctx.beginPath();
    ctx.moveTo(-21, 1);
    ctx.lineTo(20, 0);
    ctx.lineTo(15, 10);
    ctx.lineTo(-14, 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3b1c0a';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Gold trim stripe on hull
    ctx.strokeStyle = '#f5c542';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-18, 4.5);
    ctx.lineTo(17, 4.2);
    ctx.stroke();

    // Foam at waterline
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-17, 10.5);
    ctx.quadraticCurveTo(0, 12.5, 16, 10.5);
    ctx.stroke();

    ctx.restore();
  }

  // ==================== CHƯỚNG NGẠI VẬT (8 LOẠI) ====================
  drawObstacle(ctx, obs, x, y, scale) {
    ctx.save();
    let alpha = 1;
    let s = scale;
    if (obs.mode === 'dispersing') {
      const p = Math.min(1, obs.disperseT / 1.1);
      alpha = 1 - p;
      s = scale * (1 + p * 0.55);
    } else if (obs.mode === 'fading') {
      const p = Math.min(1, obs.disperseT / 1.1);
      alpha = 1 - p;
    } else {
      const intro = Math.min(1, obs.t / 0.35);
      s = scale * (0.4 + 0.6 * intro);
      alpha = intro;
    }

    ctx.globalAlpha = Math.max(0, alpha);
    ctx.translate(x, y);
    ctx.scale(s, s);

    switch (obs.type) {
      case 'flood':
        this.drawFloodObstacle(ctx, obs.t);
        break;
      case 'sandstorm':
        this.drawSandstorm(ctx, obs.t);
        break;
      case 'bandits':
        this.drawBandits(ctx, obs.t);
        break;
      case 'landslide':
        this.drawLandslide(ctx, obs.t);
        break;
      case 'fire':
        this.drawFireObstacle(ctx, obs.t);
        break;
      case 'pirates':
        this.drawPirates(ctx, obs.t);
        break;
      case 'waves':
        this.drawOceanWaves(ctx, obs.t);
        break;
      case 'whirlpool':
        this.drawWhirlpool(ctx, obs.t);
        break;
      case 'fog':
        this.drawSeaFog(ctx, obs.t);
        break;
      case 'storm':
        this.drawSeaStorm(ctx, obs.t);
        break;
    }

    // Pulsing warning icon above active obstacle
    if (obs.mode === 'active') {
      const pulse = 1 + Math.sin(this.time * 9) * 0.12;
      ctx.save();
      ctx.translate(0, -42);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#d92626';
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffe58f';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = '900 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', 0, 1);
      ctx.restore();
    }

    ctx.restore();
  }

  drawFloodObstacle(ctx, t) {
    // Dòng nước lũ cuộn xoáy nâu-xanh + mưa rào chặn đường sông Quảng Châu -> Tràng An
    const grad = ctx.createRadialGradient(0, 6, 4, 0, 6, 42);
    grad.addColorStop(0, 'rgba(42, 118, 152, 0.78)');
    grad.addColorStop(1, 'rgba(42, 118, 152, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 6, 42, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let layer = 0; layer < 2; layer++) {
      const yOff = 2 + layer * 8;
      const phase = t * 8 + layer * 1.8;
      ctx.strokeStyle = layer === 0 ? '#1b6d96' : '#e6f7ff';
      ctx.lineWidth = layer === 0 ? 5 : 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let x = -30; x <= 30; x += 5) {
        const wy = yOff + Math.sin(x * 0.18 + phase) * 5;
        if (x === -30) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }

    // Rain streaks
    ctx.strokeStyle = 'rgba(205, 236, 255, 0.85)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 8; i++) {
      const rx = -24 + i * 7;
      const ry = -28 + ((t * 68 + i * 13) % 28);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 10);
      ctx.stroke();
    }
  }

  drawSeaFog(ctx, t) {
    // Màn sương mù dày đặc cuộn tròn trên biển Địa Trung Hải (Alexandria -> Athens)
    const layers = [
      [-18, -6, 20, 12],
      [4, -10, 24, 14],
      [18, 0, 19, 11],
      [-6, 8, 26, 12],
      [10, 10, 20, 10]
    ];
    layers.forEach(([px, py, rx, ry], i) => {
      const drift = Math.sin(t * 2.2 + i * 1.3) * 6;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(226, 236, 244, 0.82)' : 'rgba(182, 202, 218, 0.72)';
      ctx.beginPath();
      ctx.ellipse(px + drift, py, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Subtle swirling mist arcs
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 3; i++) {
      const y = -8 + i * 10;
      const xShift = Math.sin(t * 3 + i) * 7;
      ctx.beginPath();
      ctx.moveTo(-22 + xShift, y);
      ctx.quadraticCurveTo(xShift, y - 5, 22 + xShift, y);
      ctx.stroke();
    }
  }

  drawSandstorm(ctx, t) {
    // Swirling golden ochre dust cloud + funnel vortex
    const grad = ctx.createRadialGradient(0, 0, 6, 0, 0, 50);
    grad.addColorStop(0, 'rgba(204, 138, 52, 0.82)');
    grad.addColorStop(0.6, 'rgba(219, 166, 86, 0.55)');
    grad.addColorStop(1, 'rgba(219, 166, 86, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 50, 0, Math.PI * 2);
    ctx.fill();

    // Spinning wind ribbons
    for (let i = 0; i < 6; i++) {
      const angle = t * 5.2 + i * 1.05;
      const r = 10 + i * 5.5;
      const yOff = -22 + i * 7.5;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(166, 98, 28, 0.85)' : 'rgba(247, 215, 148, 0.9)';
      ctx.lineWidth = 3.2 - i * 0.25;
      ctx.beginPath();
      ctx.ellipse(Math.sin(angle) * 5, yOff, r, r * 0.32, 0, 0, Math.PI * 1.55);
      ctx.stroke();
    }

    // Flying sand grains
    ctx.fillStyle = '#784212';
    for (let i = 0; i < 18; i++) {
      const a = t * 6 + i * 0.9;
      const rad = 14 + ((i * 7) % 30);
      ctx.beginPath();
      ctx.arc(Math.cos(a) * rad, Math.sin(a * 1.3) * rad * 0.7, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawBandits(ctx, t) {
    // Crimson ambush aura
    const grad = ctx.createRadialGradient(0, 0, 5, 0, 0, 44);
    grad.addColorStop(0, 'rgba(180, 28, 28, 0.42)');
    grad.addColorStop(1, 'rgba(180, 28, 28, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.fill();

    // Two menacing bandit silhouettes with raised scimitars
    const offsets = [
      [-15, -4, 0],
      [14, 5, 1.8]
    ];
    offsets.forEach(([ox, oy, phase]) => {
      const bob = Math.sin(t * 9 + phase) * 2.5;
      ctx.save();
      ctx.translate(ox, oy + bob);
      // Cloak body
      ctx.fillStyle = '#2b1b17';
      ctx.beginPath();
      ctx.moveTo(-10, 12);
      ctx.lineTo(10, 12);
      ctx.lineTo(5, -8);
      ctx.lineTo(-5, -8);
      ctx.closePath();
      ctx.fill();
      // Turban / Mask head
      ctx.fillStyle = '#1b110f';
      ctx.beginPath();
      ctx.arc(0, -12, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c0392b';
      ctx.fillRect(-6, -15, 12, 3.2);
      // Curved silver scimitar waving
      ctx.strokeStyle = '#e5e8e8';
      ctx.lineWidth = 2.6;
      const swing = Math.sin(t * 11 + phase) * 0.45;
      ctx.save();
      ctx.translate(5, -6);
      ctx.rotate(swing);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(10, -10, 4, -20);
      ctx.stroke();
      ctx.restore();
      ctx.restore();
    });
  }

  drawLandslide(ctx, t) {
    // Dust base
    ctx.fillStyle = 'rgba(155, 130, 102, 0.55)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 34, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tumbling rocks
    const rocks = [
      { bx: -16, by: 4, r: 11, sp: 4.5 },
      { bx: 6, by: 7, r: 13, sp: 3.8 },
      { bx: -3, by: -10, r: 9.5, sp: 6.2 },
      { bx: 18, by: -3, r: 8, sp: 5.5 }
    ];
    rocks.forEach((rk, idx) => {
      const drop = ((t * rk.sp + idx * 0.7) % 1.4);
      const yOff = drop < 0.7 ? -22 * (1 - drop / 0.7) : Math.sin(drop * 18) * 2;
      ctx.save();
      ctx.translate(rk.bx, rk.by + yOff);
      ctx.rotate(drop * 2.4);
      ctx.fillStyle = idx % 2 === 0 ? '#6e6259' : '#85776b';
      ctx.strokeStyle = '#3d352e';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-rk.r, -2);
      ctx.lineTo(-rk.r * 0.4, -rk.r);
      ctx.lineTo(rk.r * 0.7, -rk.r * 0.7);
      ctx.lineTo(rk.r, rk.r * 0.2);
      ctx.lineTo(rk.r * 0.3, rk.r * 0.9);
      ctx.lineTo(-rk.r * 0.7, rk.r * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
  }

  drawFireObstacle(ctx, t) {
    // Glowing ember base
    const grad = ctx.createRadialGradient(0, 0, 6, 0, 0, 44);
    grad.addColorStop(0, 'rgba(255, 120, 20, 0.75)');
    grad.addColorStop(1, 'rgba(255, 60, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.fill();

    // Animated layered flames
    const flames = [-16, -6, 5, 16];
    flames.forEach((fx, i) => {
      const h = 24 + Math.sin(t * 14 + i * 1.7) * 7;
      ctx.fillStyle = i % 2 === 0 ? '#e74c3c' : '#f39c12';
      ctx.beginPath();
      ctx.moveTo(fx - 9, 14);
      ctx.quadraticCurveTo(fx - 10, -2, fx + Math.sin(t * 11 + i) * 4, 14 - h);
      ctx.quadraticCurveTo(fx + 10, -2, fx + 9, 14);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffe57f';
      ctx.beginPath();
      ctx.moveTo(fx - 4, 13);
      ctx.quadraticCurveTo(fx, 13 - h * 0.65, fx + 4, 13);
      ctx.closePath();
      ctx.fill();
    });

    // Smoke puffs
    ctx.fillStyle = 'rgba(55, 45, 42, 0.5)';
    for (let i = 0; i < 4; i++) {
      const p = (t * 0.8 + i * 0.25) % 1;
      ctx.beginPath();
      ctx.arc(Math.sin(t * 4 + i) * 10, -14 - p * 26, 6 + p * 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawPirates(ctx, t) {
    const rock = Math.sin(t * 7) * 0.12;
    ctx.save();
    ctx.rotate(rock);

    // Dark threatening aura
    const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, 42);
    grad.addColorStop(0, 'rgba(180, 20, 20, 0.45)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.fill();

    // Mast & Black Tattered Sail
    ctx.strokeStyle = '#1c1c1c';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(0, -28);
    ctx.stroke();

    ctx.fillStyle = '#1c1f24';
    ctx.beginPath();
    ctx.moveTo(-14, -22);
    ctx.lineTo(14, -22);
    ctx.lineTo(11, -3);
    ctx.lineTo(-12, -3);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Skull emblem on black sail
    ctx.fillStyle = '#f8f9fa';
    ctx.beginPath();
    ctx.arc(0, -14, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f8f9fa';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-5, -8);
    ctx.lineTo(5, -12);
    ctx.moveTo(5, -8);
    ctx.lineTo(-5, -12);
    ctx.stroke();

    // Pirate dark hull
    ctx.fillStyle = '#2c2220';
    ctx.beginPath();
    ctx.moveTo(-22, 3);
    ctx.lineTo(22, 3);
    ctx.lineTo(15, 13);
    ctx.lineTo(-15, 13);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  drawOceanWaves(ctx, t) {
    // Surging layered giant waves
    for (let layer = 0; layer < 3; layer++) {
      const yOff = -8 + layer * 9;
      const phase = t * 7 + layer * 1.4;
      ctx.fillStyle = layer === 0 ? '#114b70' : layer === 1 ? '#1a6b9a' : '#298cc4';
      ctx.beginPath();
      ctx.moveTo(-34, 18);
      for (let x = -34; x <= 34; x += 4) {
        const wy = yOff + Math.sin(x * 0.14 + phase) * 8 - Math.cos(x * 0.08 - phase) * 4;
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(34, 18);
      ctx.closePath();
      ctx.fill();

      // Foaming white crest
      ctx.strokeStyle = 'rgba(235, 250, 255, 0.92)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let x = -32; x <= 32; x += 4) {
        const wy = yOff + Math.sin(x * 0.14 + phase) * 8 - Math.cos(x * 0.08 - phase) * 4;
        if (x === -32) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }

    // Slanting storm rain streaks
    ctx.strokeStyle = 'rgba(215, 240, 255, 0.75)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 10; i++) {
      const rx = -28 + i * 6 + ((t * 40) % 10);
      const ry = -32 + ((t * 70 + i * 17) % 34);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 11);
      ctx.stroke();
    }
  }

  drawWhirlpool(ctx, t) {
    // Deep rotating spiral vortex
    const grad = ctx.createRadialGradient(0, 0, 3, 0, 0, 36);
    grad.addColorStop(0, '#072438');
    grad.addColorStop(0.55, 'rgba(17, 94, 130, 0.78)');
    grad.addColorStop(1, 'rgba(41, 150, 195, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 2, 36, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.scale(1, 0.65);
    ctx.rotate(t * 4.5);
    for (let arm = 0; arm < 4; arm++) {
      ctx.rotate(Math.PI / 2);
      ctx.strokeStyle = arm % 2 === 0 ? 'rgba(230, 248, 255, 0.9)' : 'rgba(104, 198, 232, 0.85)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let a = 0; a < 2.6; a += 0.2) {
        const r = 4 + a * 12;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (a === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Jagged reef spires on edges
    ctx.fillStyle = '#47433e';
    ctx.beginPath();
    ctx.moveTo(-30, 10);
    ctx.lineTo(-24, -7);
    ctx.lineTo(-17, 10);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(19, 12);
    ctx.lineTo(26, -5);
    ctx.lineTo(32, 12);
    ctx.closePath();
    ctx.fill();
  }

  drawSeaStorm(ctx, t) {
    // Swirling dark clouds + fog bank
    const puffs = [
      [-18, -12, 16],
      [0, -18, 20],
      [18, -11, 16],
      [-8, -4, 15],
      [10, -4, 15]
    ];
    ctx.fillStyle = 'rgba(54, 72, 92, 0.88)';
    puffs.forEach(([px, py, pr], i) => {
      ctx.beginPath();
      ctx.arc(px + Math.sin(t * 3 + i) * 3, py, pr, 0, Math.PI * 2);
      ctx.fill();
    });

    // Periodic lightning bolt
    if (Math.sin(t * 9) > 0.35) {
      ctx.strokeStyle = '#fff59d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(-7, 5);
      ctx.lineTo(2, 5);
      ctx.lineTo(-5, 22);
      ctx.stroke();
    }

    // Fog mist below
    ctx.fillStyle = 'rgba(218, 232, 242, 0.55)';
    ctx.beginPath();
    ctx.ellipse(Math.sin(t * 2) * 5, 14, 34, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // ==================== HIỆU ỨNG RƠI ĐỒ (TRẢ LỜI SAI) ====================
  drawDroppedGood(ctx, g) {
    const fade = g.life > g.maxLife - 0.5 ? (g.maxLife - g.life) / 0.5 : 1;
    ctx.save();
    ctx.globalAlpha = Math.max(0, fade);

    // Expanding splash rings on water
    if (g.splashed) {
      for (let r = 0; r < 2; r++) {
        const rp = Math.min(1, g.splashT * 1.4 - r * 0.25);
        if (rp > 0) {
          ctx.strokeStyle = `rgba(225, 248, 255, ${(1 - rp) * 0.9})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(g.x, g.groundY, 6 + rp * 26, 3 + rp * 11, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    // Cargo parcel icon (silk roll / porcelain vase / tea chest / spice pouch)
    ctx.translate(g.x, g.y);
    ctx.rotate(g.rot);

    // Glow halo
    ctx.fillStyle = 'rgba(255, 80, 70, 0.32)';
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();

    // Crate / silk parcel body
    ctx.fillStyle = g.cargo.color;
    ctx.strokeStyle = '#fff5d6';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-10, -8, 20, 16, 4);
    ctx.fill();
    ctx.stroke();

    // Ribbon / Gold tie
    ctx.strokeStyle = g.cargo.accent;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(10, 0);
    ctx.moveTo(0, -8);
    ctx.lineTo(0, 8);
    ctx.stroke();

    ctx.restore();
  }

  // ==================== HOẠT ẢNH KẾT THÚC: ĂN MỪNG (≥ 50%) ====================
  drawCelebrationEnding(ctx) {
    // Fireworks
    for (const fw of this.fireworks) {
      const alpha = Math.max(0, 1 - fw.life / fw.maxLife);
      for (const sp of fw.sparks) {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 2.8 * alpha + 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // Confetti ribbons
    for (const c of this.confetti) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }
  }

  // ==================== HOẠT ẢNH KẾT THÚC: BUỒN (< 50%) ====================
  drawSadEnding(ctx, tx, ty) {
    // Rain streaks
    ctx.strokeStyle = 'rgba(180, 212, 240, 0.65)';
    ctx.lineWidth = 1.4;
    for (const r of this.raindrops) {
      ctx.beginPath();
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x - r.len * 0.25, r.y + r.len);
      ctx.stroke();
    }

    // Gloomy rain cloud hovering over the traveler
    ctx.save();
    ctx.translate(tx, Math.max(42, ty - 48));
    ctx.fillStyle = 'rgba(52, 66, 84, 0.9)';
    [
      [-18, 2, 13],
      [-4, -6, 17],
      [14, -1, 14],
      [2, 5, 13]
    ].forEach(([cx, cy, cr]) => {
      ctx.beginPath();
      ctx.arc(cx + Math.sin(this.time * 1.8) * 3, cy, cr, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // Animated teardrops falling beside the traveler
    for (const td of this.teardrops) {
      const alpha = 1 - td.life / td.maxLife;
      ctx.fillStyle = `rgba(116, 198, 255, ${alpha * 0.95})`;
      ctx.beginPath();
      ctx.moveTo(td.x, td.y - 5);
      ctx.quadraticCurveTo(td.x + 4, td.y + 2, td.x, td.y + 5);
      ctx.quadraticCurveTo(td.x - 4, td.y + 2, td.x, td.y - 5);
      ctx.fill();
    }
  }

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}

window.SilkRoadCanvasEngine = SilkRoadCanvasEngine;
