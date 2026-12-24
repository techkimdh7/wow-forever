// WoW: Forever 2D Top-Down Raid Mechanics Trainer Engine
// Pure Vanilla WebJS + HTML5 Canvas + Web Audio API. Zero external dependencies.
// Compatible with headless Node simulation via `step(dt)`.

(function (global) {
  const W = 640;
  const H = 440;
  const CX = W / 2;
  const CY = H / 2;

  const ROLE_SKILLS = {
    tank: [
      { key: "1", name: "도발 교대", short: "도발", cd: 4.0, icon: "🛡️", color: "#3b82f6" },
      { key: "2", name: "생존기", short: "생존", cd: 8.5, icon: "🔰", color: "#60a5fa" },
      { key: "3", name: "차단/스턴", short: "차단", cd: 4.5, icon: "⚡", color: "#f59e0b" }
    ],
    dps: [
      { key: "1", name: "폭딜/쿨기", short: "폭딜", cd: 4.5, icon: "🔥", color: "#ef4444" },
      { key: "2", name: "차단/CC", short: "차단", cd: 4.0, icon: "⚡", color: "#f59e0b" },
      { key: "3", name: "타겟 전환", short: "스왑", cd: 0.6, icon: "🎯", color: "#a855f7" }
    ],
    heal: [
      { key: "1", name: "집중 힐/보막", short: "힐/막", cd: 1.4, icon: "💚", color: "#22c55e" },
      { key: "2", name: "해제/자축", short: "해제", cd: 2.0, icon: "✨", color: "#38bdf8" },
      { key: "3", name: "공대 광역힐", short: "광힐", cd: 7.5, icon: "🌟", color: "#10b981" }
    ]
  };

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }

  class SoundFX {
    constructor() {
      this.muted = false;
      this.ctx = null;
    }
    unlock() {
      if (typeof window === "undefined") return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!this.ctx) {
        try { this.ctx = new AC(); } catch (e) {}
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    }
    tone(freq, dur, type = "sine", vol = 0.08) {
      if (this.muted || !this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + dur);
      } catch (e) {}
    }
    alert() { this.tone(660, 0.12, "triangle", 0.07); setTimeout(() => this.tone(880, 0.14, "triangle", 0.06), 110); }
    good() { this.tone(523, 0.09, "sine", 0.08); setTimeout(() => this.tone(784, 0.15, "sine", 0.08), 80); }
    bad() { this.tone(180, 0.22, "sawtooth", 0.07); }
    win() { this.tone(523, 0.1, "sine", 0.08); setTimeout(() => this.tone(659, 0.1, "sine", 0.08), 90); setTimeout(() => this.tone(784, 0.22, "sine", 0.09), 180); }
  }

  class RaidMiniGame {
    constructor(opts = {}) {
      this.canvas = opts.canvas || null;
      this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
      this.boss = opts.boss;
      this.role = opts.role || "tank";
      this.onHud = opts.onHud || (() => {});
      this.onEnd = opts.onEnd || (() => {});
      this.sfx = opts.sfx || new SoundFX();
      this.isLight = !!opts.isLight;

      this.input = {
        keys: {},
        joyActive: false,
        joyOriginX: 0,
        joyOriginY: 0,
        joyX: 0,
        joyY: 0,
        moveTarget: null
      };

      this.reset();
    }

    static getSkills(role) {
      return ROLE_SKILLS[role] || ROLE_SKILLS.dps;
    }

    reset() {
      const b = this.boss;
      this.state = "ready"; // ready | running | win | wipe
      this.time = 0;
      this.duration = b.duration || 48;
      this.score = 100;
      this.successCount = 0;
      this.hitCount = 0;
      this.mistakes = {};
      this.banner = { text: "", kind: "info", timer: 0 };
      this.castBar = null; // { name, timer, max, type, mechId }
      this.floats = [];
      this.zones = [];
      this.adds = [];
      this.orbs = [];
      this.tethers = [];
      this.cleansePools = [];
      this.icePatches = [];
      this.shelters = [];
      this.darknessTimer = 0;
      this.darknessPhase = 0;
      this.windForce = null; // { dx, dy, timer }
      this.pullForce = null; // { timer, radius }
      this.spreadCheck = null; // { timer, minDist }
      this.cleave = null; // { x, y, angle, halfArc, radius, timer, max }
      this.burstTimer = 0;
      this.shieldOnBoss = false;
      this.shieldTimer = 0;
      this.swapTimer = 0;
      this.swapHeavy = false;
      this.swapDebuff = false;
      this.bossStacks = 0;
      this.wellStacks = 0;
      this.wellActive = false;
      this.raidBlastTimer = 0;
      this.raidBlastHealed = false;
      this.spawnedMechanics = 0;
      this.shake = 0;
      this.selectedTarget = "boss"; // "boss" | add.id
      this.selectedAlly = null;

      this.bossEntity = {
        x: CX,
        y: b.arena === "water" ? 190 : 155,
        r: b.bossRadius || 24,
        hp: 100,
        maxHp: 100,
        facing: Math.PI / 2,
        targetX: CX,
        targetY: b.arena === "water" ? 190 : 155,
        fixateTimer: 0
      };

      // Player starting position per role
      const px = this.role === "tank" ? CX : (this.role === "heal" ? CX : CX + 52);
      const py = this.role === "tank" ? (this.bossEntity.y - 46) : (this.role === "heal" ? 330 : 255);
      this.player = {
        x: px, y: py, r: 13,
        hp: 100, maxHp: 100,
        shield: 0,
        speed: 175,
        defensiveTimer: 0,
        burstBuff: 0,
        debuff: null, // { type, name, timer, max, outRequired }
        facing: -Math.PI / 2
      };

      // AI Raid Allies (4 distinct members for mini raid frame & realistic positioning)
      this.allies = [
        { id: "ot", name: this.role === "tank" ? "부탱(OT)" : "메인탱(MT)", role: "tank", x: this.role === "tank" ? CX + 44 : CX, y: this.bossEntity.y - 46, r: 11, hp: 100, maxHp: 100, homeX: this.role === "tank" ? CX + 44 : CX, homeY: this.bossEntity.y - 46, debuff: null, shield: 0 },
        { id: "d1", name: "근딜", role: "dps", x: CX - 42, y: this.bossEntity.y + 58, r: 10, hp: 100, maxHp: 100, homeX: CX - 48, homeY: this.bossEntity.y + 62, debuff: null, shield: 0 },
        { id: "d2", name: "원딜", role: "dps", x: CX - 118, y: 300, r: 10, hp: 100, maxHp: 100, homeX: CX - 120, homeY: 305, debuff: null, shield: 0 },
        { id: "h1", name: this.role === "heal" ? "힐파트너" : "힐러", role: "heal", x: CX + 112, y: 315, r: 10, hp: 100, maxHp: 100, homeX: CX + 115, homeY: 315, debuff: null, shield: 0 }
      ];

      this.cds = [0, 0, 0];
      this.mechTimers = b.mechanics.map((m) => m.delay != null ? m.delay : 4);
      this.addSeq = 1;

      if (b.arena === "cliff") {
        // Pre-seed two frost trap ice patches players can anchor on during wind
        this.icePatches.push({ x: CX - 56, y: 278, r: 34 });
        this.icePatches.push({ x: CX + 58, y: 278, r: 34 });
      }
      if (b.id === "council") {
        // Extra partner boss visual anchor
        this.councilGhost = { x: 118, y: 225, r: 19, label: "센다리엘" };
      } else {
        this.councilGhost = null;
      }

      this.emitHud();
    }

    start() {
      this.sfx.unlock();
      if (this.state !== "ready") this.reset();
      this.state = "running";
      this.setBanner(`${this.boss.name} 전투 시작!`, "info", 2.0);
      this.emitHud();
    }

    setBanner(text, kind = "warn", dur = 2.4) {
      this.banner = { text, kind, timer: dur };
    }

    addFloat(x, y, text, color = "#f8fafc") {
      this.floats.push({ x, y, text, color, life: 1.15, max: 1.15 });
    }

    recordSuccess(pts, label, x, y) {
      this.score += pts;
      this.successCount += 1;
      this.addFloat(x != null ? x : this.player.x, (y != null ? y : this.player.y) - 18, `${label} +${pts}`, "#22c55e");
      this.sfx.good();
    }

    recordMistake(reason, dmg, pen, label) {
      this.hitCount += 1;
      this.score = Math.max(0, this.score - pen);
      this.mistakes[reason] = (this.mistakes[reason] || 0) + 1;
      const actualDmg = this.player.defensiveTimer > 0 ? Math.round(dmg * 0.35) : dmg;
      if (this.player.shield > 0) {
        const abs = Math.min(this.player.shield, actualDmg);
        this.player.shield -= abs;
        this.player.hp = Math.max(0, this.player.hp - (actualDmg - abs));
      } else {
        this.player.hp = Math.max(0, this.player.hp - actualDmg);
      }
      this.shake = 0.22;
      this.addFloat(this.player.x, this.player.y - 20, `${label || reason}${actualDmg > 0 ? " -" + actualDmg : ""}`, "#ef4444");
      this.sfx.bad();
    }

    isOutPosition(x, y) {
      return dist(x, y, CX, CY) > 158;
    }

    keepInArena(ent, allowCliffFall = false) {
      const ar = this.boss.arena;
      if (ar === "cliff") {
        const dx = (ent.x - CX) / 210;
        const dy = (ent.y - CY) / 148;
        const d2 = dx * dx + dy * dy;
        if (allowCliffFall && d2 > 1.14) {
          return "fell";
        }
        if (d2 > 1.0 && !allowCliffFall) {
          const s = 1 / Math.sqrt(d2);
          ent.x = CX + (ent.x - CX) * s;
          ent.y = CY + (ent.y - CY) * s;
        }
        return "ok";
      }
      if (ar === "rect" || ar === "water" || ar === "bridge") {
        ent.x = clamp(ent.x, 42 + ent.r, W - 42 - ent.r);
        ent.y = clamp(ent.y, 34 + ent.r, H - 34 - ent.r);
        return "ok";
      }
      // circle / sanctum
      const rx = ar === "sanctum" ? 278 : 264;
      const ry = ar === "sanctum" ? 186 : 178;
      const dx = (ent.x - CX) / rx;
      const dy = (ent.y - CY) / ry;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1.0) {
        const s = 1 / Math.sqrt(d2);
        ent.x = CX + (ent.x - CX) * s;
        ent.y = CY + (ent.y - CY) * s;
      }
      return "ok";
    }

    useSkill(slot) {
      if (this.state !== "running") return false;
      if (slot < 0 || slot > 2) return false;
      if (this.cds[slot] > 0) return false;
      this.sfx.unlock();
      const skills = ROLE_SKILLS[this.role];
      const sk = skills[slot];
      this.cds[slot] = sk.cd;

      if (this.role === "tank") {
        if (slot === 0) {
          // Taunt / Swap
          if (this.swapTimer > 0) {
            this.swapTimer = 0;
            this.swapHeavy = false;
            this.swapDebuff = false;
            this.bossStacks = 0;
            this.recordSuccess(14, "칼도발 교대!");
            this.setBanner("도발 교대 성공! 디버프 초기화", "good", 1.8);
          } else {
            this.bossEntity.hp = Math.max(0, this.bossEntity.hp - 1.5);
            this.addFloat(this.player.x, this.player.y - 18, "도발", "#60a5fa");
          }
        } else if (slot === 1) {
          // Defensive
          this.player.defensiveTimer = 4.2;
          this.player.shield = Math.min(40, this.player.shield + 20);
          if (this.swapHeavy) {
            this.recordSuccess(10, "생존기 완벽!");
            this.swapHeavy = false;
          } else if (this.windForce || this.raidBlastTimer > 0) {
            this.recordSuccess(8, "생존기 방어!");
          } else {
            this.addFloat(this.player.x, this.player.y - 18, "생존기 ON", "#60a5fa");
          }
          this.sfx.good();
        } else if (slot === 2) {
          // Interrupt / Stun
          this.tryInterruptOrStun();
        }
      } else if (this.role === "dps") {
        if (slot === 0) {
          // Burst / Attack
          this.player.burstBuff = 2.5;
          const mult = this.burstTimer > 0 ? 2.2 : 1.0;
          if (this.selectedTarget !== "boss") {
            const add = this.adds.find((a) => a.id === this.selectedTarget);
            if (add) {
              const dmg = Math.round(42 * mult);
              this.damageAdd(add, dmg);
              return true;
            }
          }
          if (this.shieldOnBoss) {
            this.recordMistake("99% 보호막 딜 낭비", 0, 6, "보호막 스왑 필요!");
          } else {
            const deal = 5.5 * mult;
            this.bossEntity.hp = Math.max(0, this.bossEntity.hp - deal);
            if (this.burstTimer > 0) {
              this.recordSuccess(10, "2배 쿨기 폭발!", this.bossEntity.x, this.bossEntity.y);
            } else {
              this.addFloat(this.bossEntity.x, this.bossEntity.y - 24, `-${Math.round(deal * 100)}`, "#f59e0b");
            }
          }
        } else if (slot === 1) {
          // Interrupt / CC
          this.tryInterruptOrStun();
        } else if (slot === 2) {
          // Target Switch
          if (this.adds.length > 0) {
            const idx = this.adds.findIndex((a) => a.id === this.selectedTarget);
            const next = this.adds[(idx + 1) % this.adds.length];
            this.selectedTarget = next.id;
            this.addFloat(next.x, next.y - 20, "타겟 지정!", "#a855f7");
            this.sfx.good();
          } else if (this.shieldOnBoss) {
            this.shieldOnBoss = false;
            this.shieldTimer = 0;
            this.recordSuccess(12, "반대 보스 스왑!", this.bossEntity.x, this.bossEntity.y);
          } else {
            this.selectedTarget = "boss";
            this.addFloat(this.bossEntity.x, this.bossEntity.y - 24, "보스 타겟", "#a855f7");
          }
        }
      } else if (this.role === "heal") {
        if (slot === 0) {
          // Focused Heal / Shield (smart target or selectedAlly)
          const ally = this.pickHealTarget();
          if (ally) {
            if (this.adds.some((a) => a.isCharm && a.id === ally.id)) {
              this.recordMistake("매혹 대상 과힐(해제 지연)", 0, 8, "매혹 힐 스탑!");
            } else {
              ally.hp = Math.min(ally.maxHp, ally.hp + 28);
              ally.shield = Math.min(35, (ally.shield || 0) + 14);
              this.addFloat(ally.x, ally.y - 18, "+힐/보막", "#22c55e");
              if (ally.hp >= 85 && this.raidBlastTimer > 0) this.score += 3;
              this.sfx.good();
            }
          }
        } else if (slot === 1) {
          // Dispel / Freedom
          this.tryDispel();
        } else if (slot === 2) {
          // Raid-wide Heal CD
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + 34);
          this.player.shield = Math.min(35, this.player.shield + 18);
          this.allies.forEach((a) => {
            a.hp = Math.min(a.maxHp, a.hp + 34);
            a.shield = Math.min(30, (a.shield || 0) + 16);
          });
          if (this.raidBlastTimer > 0) {
            this.raidBlastHealed = true;
            this.recordSuccess(14, "광역힐 완벽!", CX, CY);
          } else {
            this.addFloat(this.player.x, this.player.y - 20, "공대 광역힐!", "#10b981");
            this.sfx.good();
          }
        }
      }
      return true;
    }

    pickHealTarget() {
      if (this.selectedAlly) {
        if (this.selectedAlly === "player") return this.player;
        const found = this.allies.find((a) => a.id === this.selectedAlly);
        if (found) return found;
      }
      const pool = [this.player, ...this.allies].sort((a, b) => a.hp - b.hp);
      return pool[0];
    }

    tryInterruptOrStun() {
      if (this.castBar && this.castBar.type === "interrupt_cast") {
        this.castBar = null;
        this.recordSuccess(15, "칼차단 성공!", this.bossEntity.x, this.bossEntity.y);
        this.setBanner("차단 완벽! 공대 침묵/회복 방지!", "good", 1.8);
        return;
      }
      const stunAdd = this.adds.find((a) => a.stunBonus || a.isCharm);
      if (stunAdd) {
        stunAdd.stunTimer = 3.5;
        this.recordSuccess(10, "스턴/CC 적중!", stunAdd.x, stunAdd.y);
        return;
      }
      this.addFloat(this.player.x, this.player.y - 18, "차단/스턴", "#f59e0b");
    }

    tryDispel() {
      // Check player debuff first, then any ally with debuff
      const targets = [this.player, ...this.allies];
      const hit = targets.find((t) => !!t.debuff);
      if (!hit) {
        this.addFloat(this.player.x, this.player.y - 18, "해제 대상 없음", "#94a3b8");
        return;
      }
      const db = hit.debuff;
      if (db.outRequired && !this.isOutPosition(hit.x, hit.y)) {
        // Bad dispel inside raid!
        hit.debuff = null;
        this.zones.push({ x: hit.x, y: hit.y, r: 44, timer: 5.5, warn: 0, kind: "bad", label: "오해제 바닥!" });
        this.recordMistake("본진 내 오해제(바닥 폭발)", 18, 14, "본진 내 오해제!");
        this.setBanner("경고! 대상자가 외곽으로 나간 뒤 해제하세요!", "bad", 2.4);
        return;
      }
      hit.debuff = null;
      this.recordSuccess(14, "깔끔한 해제!", hit.x, hit.y);
    }

    damageAdd(add, dmg) {
      add.hp -= dmg;
      this.addFloat(add.x, add.y - 18, `-${dmg}`, "#f59e0b");
      if (add.isCharm && add.hp <= add.maxHp * 0.5) {
        this.recordSuccess(15, "매혹 50% 해제!", add.x, add.y);
        this.adds = this.adds.filter((a) => a.id !== add.id);
        this.selectedTarget = "boss";
        return;
      }
      if (add.hp <= 0) {
        if (add.dropsCleanse) {
          this.cleansePools.push({ x: add.x, y: add.y, r: 28, timer: 12 });
          this.addFloat(add.x, add.y - 16, "정화 바닥 생성!", "#22c55e");
        }
        this.recordSuccess(12, `${add.name} 처치!`, add.x, add.y);
        this.adds = this.adds.filter((a) => a.id !== add.id);
        this.selectedTarget = "boss";
      }
    }

    triggerMechanic(m) {
      this.spawnedMechanics += 1;
      const b = this.bossEntity;
      this.sfx.alert();
      this.setBanner(m.msg, "warn", m.warn || 2.2);

      switch (m.type) {
        case "tank_swap":
          this.swapTimer = m.warn || 2.8;
          this.swapHeavy = !!m.heavy;
          this.swapDebuff = true;
          this.bossStacks = Math.min(12, this.bossStacks + (m.heavy ? 2 : 5));
          break;
        case "void_zone": {
          const n = m.count || 2;
          for (let i = 0; i < n; i++) {
            const tx = i === 0 ? clamp(this.player.x + (Math.random() - 0.5) * 44, 70, W - 70) : clamp(110 + Math.random() * 420, 70, W - 70);
            const ty = i === 0 ? clamp(this.player.y + (Math.random() - 0.5) * 44, 70, H - 70) : clamp(100 + Math.random() * 260, 70, H - 70);
            this.zones.push({ x: tx, y: ty, r: m.radius || 44, timer: (m.warn || 1.6) + 2.0, warn: m.warn || 1.6, kind: "void", label: m.name });
          }
          break;
        }
        case "pull_out":
          this.player.x += (b.x - this.player.x) * 0.55;
          this.player.y += (b.y - this.player.y) * 0.55;
          this.pullForce = { timer: m.warn || 2.2, radius: m.radius || 118 };
          break;
        case "push_wind":
          this.windForce = { dx: 0, dy: 1, timer: (m.warn || 2.4) + 2.0 };
          break;
        case "frontal_cleave": {
          const angle = Math.atan2(this.player.y - b.y, this.player.x - b.x);
          this.cleave = { x: b.x, y: b.y, angle, halfArc: 0.52, radius: 155, timer: m.warn || 2.0, max: m.warn || 2.0 };
          break;
        }
        case "debuff_out_dispel": {
          const target = this.role === "heal" ? this.allies[Math.floor(Math.random() * 2) + 1] : this.player;
          target.debuff = { type: "out", name: m.name, timer: 4.5, max: 4.5, outRequired: true };
          break;
        }
        case "instant_dispel": {
          const target = this.role === "heal" ? this.allies[Math.floor(Math.random() * this.allies.length)] : this.player;
          target.debuff = { type: "instant", name: m.name, timer: m.warn || 2.6, max: m.warn || 2.6, outRequired: false, lethal: !!m.lethal };
          break;
        }
        case "priority_add": {
          const ang = Math.random() * Math.PI * 2;
          const ax = clamp(CX + Math.cos(ang) * 145, 76, W - 76);
          const ay = clamp(CY + Math.sin(ang) * 105, 76, H - 76);
          const add = {
            id: "add_" + (this.addSeq++),
            name: m.addName || "쫄",
            x: ax, y: ay, r: 16,
            hp: m.hp || 80, maxHp: m.hp || 80,
            timer: 8.5,
            dropsCleanse: !!m.dropsCleanse,
            stunBonus: !!m.stunBonus,
            stunTimer: 0
          };
          this.adds.push(add);
          if (this.role === "dps" && this.selectedTarget === "boss") this.selectedTarget = add.id;
          break;
        }
        case "charm_add": {
          const add = {
            id: "add_" + (this.addSeq++),
            name: m.addName || "매혹아군",
            x: clamp(CX + (Math.random() > 0.5 ? 110 : -110), 90, W - 90),
            y: 295, r: 15, hp: m.hp || 75, maxHp: m.hp || 75,
            timer: 7.5, isCharm: true, stunTimer: 0
          };
          this.adds.push(add);
          if (this.role === "dps") this.selectedTarget = add.id;
          break;
        }
        case "interrupt_cast":
          this.castBar = { name: m.name, timer: m.warn || 2.4, max: m.warn || 2.4, type: "interrupt_cast" };
          break;
        case "soak_orb":
          this.orbs.push({
            x: b.x, y: b.y,
            tx: this.player.x, ty: this.player.y,
            r: 18, speed: 62, timer: 4.5, soaked: false
          });
          this.swapTimer = Math.max(this.swapTimer, 3.0);
          break;
        case "soak_zone":
          this.zones.push({
            x: clamp(CX + (Math.random() - 0.5) * 200, 110, W - 110),
            y: clamp(CY + 45 + (Math.random() - 0.5) * 70, 130, H - 90),
            r: 42, timer: m.warn || 2.8, warn: m.warn || 2.8, kind: "soak", label: "소크!"
          });
          break;
        case "darkness_3beat":
          this.darknessTimer = 6.2;
          this.darknessPhase = 1;
          for (let i = 0; i < 2; i++) {
            this.zones.push({
              x: clamp(130 + Math.random() * 380, 90, W - 90),
              y: clamp(100 + Math.random() * 240, 90, H - 90),
              r: 28, timer: 6.2, warn: 1.0, kind: "trap", label: "덫!"
            });
          }
          break;
        case "safe_shelter":
          this.shelters.push({
            x: m.shelter.x, y: m.shelter.y, r: m.shelter.r || 56,
            timer: m.warn || 2.8, label: m.shelterLabel || "안전 구역"
          });
          break;
        case "spread_check":
          this.spreadCheck = { timer: m.warn || 2.2, minDist: m.minDist || 64 };
          break;
        case "tether_hazard":
          this.tethers.push({
            x1: 110 + Math.random() * 110, y1: 110 + Math.random() * 200,
            x2: 410 + Math.random() * 110, y2: 110 + Math.random() * 200,
            timer: (m.warn || 2.0) + 2.2, kind: "hazard"
          });
          break;
        case "tether_break":
          this.tethers.push({
            x1: b.x, y1: b.y,
            x2: clamp(CX + (Math.random() > 0.5 ? 160 : -160), 90, W - 90),
            y2: 310,
            timer: (m.warn || 2.2) + 1.8, kind: "break"
          });
          break;
        case "kite_fixate":
          b.fixateTimer = 4.6;
          break;
        case "shield_swap":
          this.shieldOnBoss = true;
          this.shieldTimer = 4.8;
          break;
        case "burst_window":
          this.burstTimer = 4.5;
          break;
        case "well_stacks":
          this.wellActive = true;
          this.wellStacks = Math.min(24, this.wellStacks + 16);
          if (this.cleansePools.length === 0) {
            this.cleansePools.push({ x: clamp(CX + (Math.random() > 0.5 ? 140 : -140), 90, W - 90), y: 295, r: 30, timer: 10 });
          }
          break;
        case "raid_blast":
          this.raidBlastTimer = m.warn || 2.4;
          this.raidBlastHealed = false;
          break;
      }
    }

    handleClick(lx, ly) {
      if (this.state !== "running") return;
      this.sfx.unlock();
      // Check add click
      for (const a of this.adds) {
        if (dist(lx, ly, a.x, a.y) <= a.r + 12) {
          this.selectedTarget = a.id;
          this.addFloat(a.x, a.y - 20, "타겟!", "#a855f7");
          return;
        }
      }
      // Check ally click when healer
      if (this.role === "heal") {
        for (const a of this.allies) {
          if (dist(lx, ly, a.x, a.y) <= a.r + 14) {
            this.selectedAlly = a.id;
            this.addFloat(a.x, a.y - 18, "대상 지정", "#22c55e");
            return;
          }
        }
      }
      // Otherwise tap-to-move
      this.input.moveTarget = { x: lx, y: ly };
    }

    step(dt) {
      if (this.state !== "running") return;
      dt = Math.min(0.05, Math.max(0.001, dt));
      this.time += dt;
      if (this.shake > 0) this.shake = Math.max(0, this.shake - dt);
      if (this.banner.timer > 0) this.banner.timer = Math.max(0, this.banner.timer - dt);
      if (this.player.defensiveTimer > 0) this.player.defensiveTimer = Math.max(0, this.player.defensiveTimer - dt);
      if (this.player.burstBuff > 0) this.player.burstBuff = Math.max(0, this.player.burstBuff - dt);
      for (let i = 0; i < 3; i++) this.cds[i] = Math.max(0, this.cds[i] - dt);

      // Gentle passive boss HP tick (survival/encounter pacing)
      const dpsTick = this.role === "dps" ? (this.shieldOnBoss ? 0.1 : 1.0) : 0.75;
      this.bossEntity.hp = Math.max(0, this.bossEntity.hp - (100 / this.duration) * dt * dpsTick);

      // Schedule mechanics
      const mechs = this.boss.mechanics;
      for (let i = 0; i < mechs.length; i++) {
        this.mechTimers[i] -= dt;
        if (this.mechTimers[i] <= 0) {
          this.triggerMechanic(mechs[i]);
          this.mechTimers[i] = mechs[i].interval;
        }
      }

      // Player movement
      let vx = 0, vy = 0;
      const k = this.input.keys;
      if (k["ArrowLeft"] || k["KeyA"] || k["a"]) vx -= 1;
      if (k["ArrowRight"] || k["KeyD"] || k["d"]) vx += 1;
      if (k["ArrowUp"] || k["KeyW"] || k["w"]) vy -= 1;
      if (k["ArrowDown"] || k["KeyS"] || k["s"]) vy += 1;
      if (this.input.joyActive && (Math.abs(this.input.joyX) > 0.08 || Math.abs(this.input.joyY) > 0.08)) {
        vx = this.input.joyX;
        vy = this.input.joyY;
        this.input.moveTarget = null;
      } else if (vx !== 0 || vy !== 0) {
        this.input.moveTarget = null;
      } else if (this.input.moveTarget) {
        const dx = this.input.moveTarget.x - this.player.x;
        const dy = this.input.moveTarget.y - this.player.y;
        const d = Math.hypot(dx, dy);
        if (d > 6) {
          vx = dx / d;
          vy = dy / d;
        } else {
          this.input.moveTarget = null;
        }
      }
      const mag = Math.hypot(vx, vy);
      if (mag > 1) { vx /= mag; vy /= mag; }
      this.player.x += vx * this.player.speed * dt;
      this.player.y += vy * this.player.speed * dt;
      if (mag > 0.1) this.player.facing = Math.atan2(vy, vx);

      // Push wind force (cliff check + ice anchor!)
      if (this.windForce) {
        this.windForce.timer -= dt;
        const onIce = this.icePatches.some((p) => dist(this.player.x, this.player.y, p.x, p.y) <= p.r + 6);
        const pushStr = onIce ? 26 : 96;
        this.player.x += this.windForce.dx * pushStr * dt;
        this.player.y += this.windForce.dy * pushStr * dt;
        const st = this.keepInArena(this.player, this.boss.arena === "cliff");
        if (st === "fell") {
          this.recordMistake("울부짖는 바람 절벽 낙사", 45, 22, "절벽 낙사!");
          this.player.x = CX;
          this.player.y = CY;
          this.windForce = null;
        } else if (this.windForce.timer <= 0) {
          this.recordSuccess(12, onIce ? "얼음 앵커 생존!" : "바람 생존!");
          this.windForce = null;
        }
      } else {
        this.keepInArena(this.player, false);
      }

      // Boss fixate kite
      if (this.bossEntity.fixateTimer > 0) {
        this.bossEntity.fixateTimer -= dt;
        const dx = this.player.x - this.bossEntity.x;
        const dy = this.player.y - this.bossEntity.y;
        const d = Math.hypot(dx, dy);
        if (d > 1) {
          this.bossEntity.x += (dx / d) * 62 * dt;
          this.bossEntity.y += (dy / d) * 62 * dt;
        }
        if (d < this.bossEntity.r + this.player.r + 4) {
          this.recordMistake("시선 고정 보스 접촉", 16, 12, "추격 피격!");
          this.bossEntity.fixateTimer = 0;
        } else if (this.bossEntity.fixateTimer <= 0) {
          this.recordSuccess(12, "드리블 성공!");
        }
      }

      // AI Allies gentle movement (step out if carrying outRequired debuff)
      this.allies.forEach((a) => {
        let tx = a.homeX, ty = a.homeY;
        if (a.debuff && a.debuff.outRequired) {
          tx = a.x < CX ? 76 : W - 76;
          ty = 310;
        }
        a.x += (tx - a.x) * Math.min(1, dt * 2.2);
        a.y += (ty - a.y) * Math.min(1, dt * 2.2);
        if (a.debuff) {
          a.debuff.timer -= dt;
          if (a.debuff.timer <= 0) {
            if (this.role === "heal") {
              this.recordMistake(a.debuff.lethal ? "즉사 저주 미해제" : "디버프 미해제", a.debuff.lethal ? 26 : 14, 14, "해제 누락!");
            }
            a.hp = Math.max(12, a.hp - (a.debuff.lethal ? 35 : 16));
            a.debuff = null;
          }
        }
      });

      // Player debuff
      if (this.player.debuff) {
        this.player.debuff.timer -= dt;
        if (this.player.debuff.timer <= 0) {
          const db = this.player.debuff;
          this.player.debuff = null;
          if (db.outRequired) {
            if (this.isOutPosition(this.player.x, this.player.y)) {
              this.recordSuccess(12, "외곽 배출 완벽!");
              this.zones.push({ x: this.player.x, y: this.player.y, r: 30, timer: 4.5, warn: 0, kind: "spent", label: "바닥" });
            } else {
              this.recordMistake("징표/폭탄 본진 배출", 20, 14, "외곽 이탈 실패!");
              this.zones.push({ x: this.player.x, y: this.player.y, r: 44, timer: 4.5, warn: 0, kind: "bad", label: "본진바닥!" });
            }
          } else {
            this.recordMistake(db.name + " 미해제", db.lethal ? 24 : 12, 12, "해제 누락!");
          }
        }
      }

      // Tank swap timer
      if (this.swapTimer > 0) {
        this.swapTimer -= dt;
        if (this.swapTimer <= 0) {
          if (this.role === "tank") {
            this.recordMistake("탱 교대(도발) 지연", this.swapHeavy ? 28 : 18, 15, "교대 지연!");
          } else {
            this.recordSuccess(5, "탱 교대 완료");
          }
          this.swapHeavy = false;
          this.swapDebuff = false;
        }
      }

      // Pull out check
      if (this.pullForce) {
        this.pullForce.timer -= dt;
        if (this.pullForce.timer <= 0) {
          const d = dist(this.player.x, this.player.y, this.bossEntity.x, this.bossEntity.y);
          if (d >= this.pullForce.radius) {
            this.recordSuccess(12, "돌풍 이탈 완벽!");
          } else {
            this.recordMistake("혹한의 돌풍 이탈 실패", 22, 14, "돌풍 피격!");
          }
          this.pullForce = null;
        }
      }

      // Frontal cleave check
      if (this.cleave) {
        this.cleave.timer -= dt;
        if (this.cleave.timer <= 0) {
          const c = this.cleave;
          const d = dist(this.player.x, this.player.y, c.x, c.y);
          let ang = Math.atan2(this.player.y - c.y, this.player.x - c.x) - c.angle;
          while (ang > Math.PI) ang -= Math.PI * 2;
          while (ang < -Math.PI) ang += Math.PI * 2;
          const inCone = d <= c.radius && Math.abs(ang) <= c.halfArc;
          if (inCone && this.role !== "tank") {
            this.recordMistake("전방 베기/일제사격 피격", 22, 14, "전방 피격!");
          } else {
            this.recordSuccess(10, "전방 회피!");
          }
          this.cleave = null;
        }
      }

      // Spread check
      if (this.spreadCheck) {
        this.spreadCheck.timer -= dt;
        if (this.spreadCheck.timer <= 0) {
          const tooClose = this.allies.some((a) => dist(this.player.x, this.player.y, a.x, a.y) < this.spreadCheck.minDist);
          if (tooClose) {
            this.recordMistake("산개 거리 미준수", 18, 12, "너무 붙음!");
          } else {
            this.recordSuccess(10, "산개 유지!");
          }
          this.spreadCheck = null;
        }
      }

      // Cast bar (interrupt)
      if (this.castBar) {
        this.castBar.timer -= dt;
        if (this.castBar.timer <= 0) {
          const c = this.castBar;
          this.castBar = null;
          if (c.type === "interrupt_cast") {
            if (this.role === "tank" || this.role === "dps") {
              this.recordMistake(c.name + " 차단 실패", 20, 15, "차단 누락!");
            } else {
              this.allies.forEach((a) => { a.hp = Math.max(15, a.hp - 18); });
              this.recordMistake("차단 누락 피해", 12, 8, "차단 빠짐!");
            }
          }
        }
      }

      // Void / soak / trap zones
      for (let i = this.zones.length - 1; i >= 0; i--) {
        const z = this.zones[i];
        z.timer -= dt;
        if (z.warn > 0) {
          z.warn = Math.max(0, z.warn - dt);
          if (z.warn === 0 && z.kind === "void") {
            if (dist(this.player.x, this.player.y, z.x, z.y) <= z.r) {
              this.recordMistake(z.label + " 바닥 피격", 20, 13, "바닥 피격!");
            } else {
              this.score += 3;
            }
          }
        }
        if (z.kind === "trap" && dist(this.player.x, this.player.y, z.x, z.y) <= z.r) {
          this.recordMistake("밤의 덫 밟음", 16, 12, "덫 속박!");
          this.zones.splice(i, 1);
          continue;
        }
        if (z.timer <= 0) {
          if (z.kind === "soak") {
            if (dist(this.player.x, this.player.y, z.x, z.y) <= z.r + 6) {
              this.recordSuccess(14, "소크 성공!", z.x, z.y);
            } else {
              this.recordMistake("소크 구역 미진입", 20, 14, "소크 실패!");
            }
          }
          this.zones.splice(i, 1);
        }
      }

      // Orbs
      for (let i = this.orbs.length - 1; i >= 0; i--) {
        const o = this.orbs[i];
        o.timer -= dt;
        const dx = o.tx - o.x, dy = o.ty - o.y;
        const d = Math.hypot(dx, dy);
        if (d > 4) { o.x += (dx / d) * o.speed * dt; o.y += (dy / d) * o.speed * dt; }
        if (dist(this.player.x, this.player.y, o.x, o.y) <= o.r + this.player.r + 8) {
          this.recordSuccess(12, "보주 소크!", o.x, o.y);
          this.orbs.splice(i, 1);
          continue;
        }
        if (o.timer <= 0) {
          if (this.role === "dps" || this.role === "tank") {
            this.recordMistake("비전 구슬 미소크", 18, 12, "구슬 놓침!");
          }
          this.orbs.splice(i, 1);
        }
      }

      // Cleanse pools (Well of Sorrow)
      for (let i = this.cleansePools.length - 1; i >= 0; i--) {
        const p = this.cleansePools[i];
        p.timer -= dt;
        if (this.wellStacks >= 10 && dist(this.player.x, this.player.y, p.x, p.y) <= p.r + this.player.r) {
          this.recordSuccess(16, `${this.wellStacks}중첩 정화!`, p.x, p.y);
          this.wellStacks = 0;
          this.wellActive = false;
          this.cleansePools.splice(i, 1);
          continue;
        }
        if (p.timer <= 0) this.cleansePools.splice(i, 1);
      }

      // Shelters (Anara bridge / Gharalis water / Dellynar wall)
      for (let i = this.shelters.length - 1; i >= 0; i--) {
        const sh = this.shelters[i];
        sh.timer -= dt;
        if (sh.timer <= 0) {
          if (dist(this.player.x, this.player.y, sh.x, sh.y) <= sh.r + 8) {
            this.recordSuccess(16, `${sh.label} 회피 성공!`, sh.x, sh.y);
          } else {
            this.recordMistake(`${sh.label} 미진입`, 26, 16, "안전 구역 실패!");
          }
          this.shelters.splice(i, 1);
        }
      }

      // Tethers
      for (let i = this.tethers.length - 1; i >= 0; i--) {
        const th = this.tethers[i];
        th.timer -= dt;
        if (th.kind === "hazard") {
          const dLine = pointToSegmentDist(this.player.x, this.player.y, th.x1, th.y1, th.x2, th.y2);
          if (dLine < 11) {
            this.recordMistake("전기 연결선 피격", 12, 10, "전기선!");
            this.tethers.splice(i, 1);
            continue;
          }
        }
        if (th.timer <= 0) {
          if (th.kind === "break") {
            if (dist(this.player.x, this.player.y, th.x2, th.y2) > 155) {
              this.recordSuccess(12, "연결선/빨대 끊기!");
            } else {
              this.score = Math.max(0, this.score - 4);
            }
          }
          this.tethers.splice(i, 1);
        }
      }

      // Adds
      for (let i = this.adds.length - 1; i >= 0; i--) {
        const a = this.adds[i];
        if (a.stunTimer > 0) a.stunTimer = Math.max(0, a.stunTimer - dt);
        a.timer -= dt;
        // Allied AI chips away so tank/heal roles can still clear adds cleanly
        if (this.role !== "dps") {
          a.hp -= 12 * dt;
          if (a.isCharm && a.hp <= a.maxHp * 0.5) {
            this.recordSuccess(10, "매혹 해제됨!", a.x, a.y);
            this.adds.splice(i, 1);
            continue;
          }
          if (a.hp <= 0) {
            if (a.dropsCleanse) this.cleansePools.push({ x: a.x, y: a.y, r: 28, timer: 12 });
            this.adds.splice(i, 1);
            continue;
          }
        }
        if (a.timer <= 0) {
          this.recordMistake(`${a.name} 처리 지연`, 20, 14, "쫄 방치!");
          this.adds.splice(i, 1);
          if (this.selectedTarget === a.id) this.selectedTarget = "boss";
        }
      }

      // Timers
      if (this.darknessTimer > 0) this.darknessTimer = Math.max(0, this.darknessTimer - dt);
      if (this.burstTimer > 0) this.burstTimer = Math.max(0, this.burstTimer - dt);
      if (this.shieldTimer > 0) {
        this.shieldTimer -= dt;
        if (this.shieldTimer <= 0) this.shieldOnBoss = false;
      }
      if (this.raidBlastTimer > 0) {
        this.raidBlastTimer -= dt;
        if (this.raidBlastTimer <= 0) {
          this.allies.forEach((a) => { a.hp = Math.max(12, a.hp - (this.raidBlastHealed ? 10 : 28)); });
          if (this.role === "heal" && !this.raidBlastHealed) {
            this.recordMistake("광역 피해 전 공대힐 누락", 16, 12, "광힐 누락!");
          } else if (this.role !== "heal" && this.player.defensiveTimer <= 0) {
            this.player.hp = Math.max(1, this.player.hp - 10);
          }
        }
      }

      // Floating texts
      for (let i = this.floats.length - 1; i >= 0; i--) {
        const f = this.floats[i];
        f.life -= dt;
        f.y -= 28 * dt;
        if (f.life <= 0) this.floats.splice(i, 1);
      }

      // Win / Wipe checks
      if (this.player.hp <= 0) {
        this.finish("wipe");
        return;
      }
      if (this.bossEntity.hp <= 0 || this.time >= this.duration) {
        this.finish("win");
        return;
      }

      this.emitHud();
    }

    getGrade() {
      if (this.state === "wipe") return "F";
      if (this.score >= 155) return "S";
      if (this.score >= 115) return "A";
      if (this.score >= 80) return "B";
      return "C";
    }

    finish(result) {
      this.state = result;
      if (result === "win") this.sfx.win();
      const summary = {
        result,
        bossId: this.boss.id,
        role: this.role,
        grade: this.getGrade(),
        score: Math.round(this.score),
        successCount: this.successCount,
        hitCount: this.hitCount,
        mistakes: { ...this.mistakes },
        time: Math.round(this.time),
        spawnedMechanics: this.spawnedMechanics
      };
      this.emitHud();
      this.onEnd(summary);
    }

    emitHud() {
      this.onHud({
        state: this.state,
        hp: Math.round(this.bossEntity.hp),
        playerHp: Math.round(this.player.hp),
        playerShield: Math.round(this.player.shield),
        timeLeft: Math.max(0, Math.ceil(this.duration - this.time)),
        score: Math.round(this.score),
        cds: [...this.cds],
        banner: this.banner,
        castBar: this.castBar,
        allies: this.allies.map((a) => ({
          id: a.id, name: a.name, role: a.role,
          hp: Math.round(a.hp), debuff: a.debuff ? a.debuff.name : null
        })),
        selectedAlly: this.selectedAlly,
        wellStacks: this.wellStacks,
        swapTimer: this.swapTimer,
        bossStacks: this.bossStacks,
        shieldOnBoss: this.shieldOnBoss,
        burstTimer: this.burstTimer
      });
    }

    render() {
      const ctx = this.ctx;
      if (!ctx) return;
      ctx.save();
      if (this.shake > 0) {
        ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
      }

      const bg = this.isLight ? "#e2e8f0" : "#0b0e14";
      const floor = this.isLight ? "#f8fafc" : "#151a24";
      const rim = this.isLight ? "#94a3b8" : "#2f3848";
      const txt = this.isLight ? "#0f172a" : "#f1f5f9";

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Arena shape
      const ar = this.boss.arena;
      ctx.fillStyle = floor;
      ctx.strokeStyle = ar === "cliff" ? "#ef4444" : rim;
      ctx.lineWidth = 3;
      if (ar === "cliff") {
        ctx.fillStyle = "rgba(239,68,68,0.10)";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = floor;
        ctx.beginPath();
        ctx.ellipse(CX, CY, 210, 148, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.setLineDash([8, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#ef4444";
        ctx.font = "bold 12px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("⚠ 절벽 낙사 즉사", CX, H - 14);
      } else if (ar === "rect" || ar === "water" || ar === "bridge") {
        roundRect(ctx, 42, 34, W - 84, H - 68, 22);
        ctx.fill();
        ctx.stroke();
        if (ar === "water") {
          ctx.fillStyle = "rgba(56,189,248,0.18)";
          roundRect(ctx, 44, 36, W - 88, 92, 18);
          ctx.fill();
          ctx.fillStyle = "#38bdf8";
          ctx.font = "bold 12px system-ui, sans-serif";
          ctx.textAlign = "left";
          ctx.fillText("물가(입수 구역)", 62, 60);
        }
        if (ar === "bridge") {
          ctx.fillStyle = "rgba(34,197,94,0.12)";
          ctx.strokeStyle = "#22c55e";
          ctx.setLineDash([6, 4]);
          roundRect(ctx, CX - 68, H - 96, 136, 56, 10);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = "#22c55e";
          ctx.font = "bold 12px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("다리 밑", CX, H - 48);
        }
      } else {
        ctx.beginPath();
        ctx.ellipse(CX, CY, ar === "sanctum" ? 278 : 264, ar === "sanctum" ? 186 : 178, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Ice patches (Stillwind)
      this.icePatches.forEach((p) => {
        ctx.fillStyle = "rgba(125,211,252,0.22)";
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#38bdf8";
        ctx.font = "bold 10px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("얼음앵커", p.x, p.y + 4);
      });

      // Cleanse pools (Well of Sorrow)
      this.cleansePools.forEach((p) => {
        ctx.fillStyle = "rgba(34,197,94,0.26)";
        ctx.strokeStyle = "#22c55e";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#22c55e";
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("정화 밟기!", p.x, p.y + 4);
      });

      // Safe shelters
      this.shelters.forEach((s) => {
        ctx.fillStyle = "rgba(34,197,94,0.22)";
        ctx.strokeStyle = "#22c55e";
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#22c55e";
        ctx.font = "bold 12px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(s.label, s.x, s.y + 4);
      });

      // Zones
      this.zones.forEach((z) => {
        const fill = z.kind === "soak" ? "rgba(245,158,11,0.22)" : (z.kind === "trap" ? "rgba(168,85,247,0.26)" : "rgba(239,68,68,0.24)");
        const stroke = z.kind === "soak" ? "#f59e0b" : (z.kind === "trap" ? "#a855f7" : "#ef4444");
        ctx.fillStyle = fill;
        ctx.strokeStyle = stroke;
        ctx.lineWidth = z.warn > 0 ? 2 : 3;
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (z.warn > 0) {
          ctx.fillStyle = stroke;
          ctx.font = "bold 11px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`${z.label} ${z.warn.toFixed(1)}`, z.x, z.y + 4);
        }
      });

      // Frontal cleave cone
      if (this.cleave) {
        const c = this.cleave;
        ctx.fillStyle = "rgba(239,68,68,0.28)";
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.arc(c.x, c.y, c.radius, c.angle - c.halfArc, c.angle + c.halfArc);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Pull out ring
      if (this.pullForce) {
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(this.bossEntity.x, this.bossEntity.y, this.pullForce.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#38bdf8";
        ctx.font = "bold 12px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("이 선 밖으로 이탈!", this.bossEntity.x, this.bossEntity.y + this.pullForce.radius + 16);
      }

      // Tethers
      this.tethers.forEach((th) => {
        ctx.strokeStyle = th.kind === "hazard" ? "#c084fc" : "#22c55e";
        ctx.lineWidth = 4;
        ctx.setLineDash([8, 5]);
        ctx.beginPath();
        ctx.moveTo(th.x1, th.y1);
        ctx.lineTo(th.x2, th.y2);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // Council ghost boss
      if (this.councilGhost) {
        ctx.fillStyle = "#ea580c";
        ctx.beginPath();
        ctx.arc(this.councilGhost.x, this.councilGhost.y, this.councilGhost.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = txt;
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(this.councilGhost.label, this.councilGhost.x, this.councilGhost.y + 32);
      }

      // Boss
      const b = this.bossEntity;
      if (this.burstTimer > 0) {
        ctx.strokeStyle = "#22c55e";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r + 10, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (this.shieldOnBoss) {
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r + 9, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = this.boss.bossColor || "#9333ea";
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = this.selectedTarget === "boss" ? "#facc15" : "#ffffff";
      ctx.lineWidth = this.selectedTarget === "boss" ? 3.5 : 2;
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(this.boss.name.slice(0, 4), b.x, b.y + 4);

      // Adds
      this.adds.forEach((a) => {
        ctx.fillStyle = a.isCharm ? "#ec4899" : "#db2777";
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = this.selectedTarget === a.id ? "#facc15" : "#fff";
        ctx.lineWidth = this.selectedTarget === a.id ? 3.5 : 2;
        ctx.stroke();
        // HP bar
        const bw = 36;
        ctx.fillStyle = "rgba(0,0,0,0.65)";
        ctx.fillRect(a.x - bw / 2, a.y - a.r - 10, bw, 5);
        ctx.fillStyle = a.isCharm ? "#f472b6" : "#ef4444";
        ctx.fillRect(a.x - bw / 2, a.y - a.r - 10, bw * Math.max(0, a.hp / a.maxHp), 5);
        ctx.fillStyle = txt;
        ctx.font = "bold 10px system-ui, sans-serif";
        ctx.fillText(a.name, a.x, a.y + a.r + 12);
      });

      // Orbs
      this.orbs.forEach((o) => {
        ctx.fillStyle = "rgba(168,85,247,0.85)";
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#f0abfc";
        ctx.lineWidth = 3;
        ctx.stroke();
      });

      // Allies
      const rColors = { tank: "#3b82f6", dps: "#ef4444", heal: "#22c55e" };
      this.allies.forEach((a) => {
        ctx.fillStyle = rColors[a.role] || "#94a3b8";
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = a.debuff ? "#facc15" : (this.selectedAlly === a.id ? "#22c55e" : "#ffffff");
        ctx.lineWidth = a.debuff ? 3.5 : 1.5;
        ctx.stroke();
        ctx.fillStyle = txt;
        ctx.font = "bold 9px system-ui, sans-serif";
        ctx.fillText(a.name, a.x, a.y + a.r + 11);
      });

      // Player spread ring if spreadCheck active
      if (this.spreadCheck) {
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(this.player.x, this.player.y, this.spreadCheck.minDist, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Player
      ctx.strokeStyle = this.player.defensiveTimer > 0 ? "#38bdf8" : "#facc15";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.player.x, this.player.y, this.player.r + 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = rColors[this.role] || "#f59e0b";
      ctx.beginPath();
      ctx.arc(this.player.x, this.player.y, this.player.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 10px system-ui, sans-serif";
      ctx.fillText("나", this.player.x, this.player.y + 3);

      // Darkness overlay (Sonya)
      if (this.darknessTimer > 0) {
        ctx.fillStyle = "rgba(5, 7, 12, 0.58)";
        ctx.fillRect(0, 0, W, H);
        // Spotlight around player
        const grad = ctx.createRadialGradient(this.player.x, this.player.y, 18, this.player.x, this.player.y, 130);
        grad.addColorStop(0, "rgba(255,255,255,0.22)");
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(this.player.x, this.player.y, 130, 0, Math.PI * 2);
        ctx.fill();
      }

      // Wind arrow overlay
      if (this.windForce) {
        ctx.fillStyle = "rgba(56,189,248,0.85)";
        ctx.font = "bold 16px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("↓ ↓ 울부짖는 바람 (위로 버티기!) ↓ ↓", CX, 46);
      }

      // Virtual joystick visual when active
      if (this.input.joyActive) {
        ctx.strokeStyle = "rgba(250,204,21,0.55)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.input.joyOriginX, this.input.joyOriginY, 34, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "rgba(250,204,21,0.65)";
        ctx.beginPath();
        ctx.arc(this.input.joyOriginX + this.input.joyX * 28, this.input.joyOriginY + this.input.joyY * 28, 13, 0, Math.PI * 2);
        ctx.fill();
      }

      // Floating texts
      this.floats.forEach((f) => {
        ctx.globalAlpha = clamp(f.life / f.max, 0, 1);
        ctx.fillStyle = f.color;
        ctx.font = "bold 12px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(f.text, f.x, f.y);
      });
      ctx.globalAlpha = 1;
      ctx.restore();
    }
  }

  function roundRect(ctx, x, y, w, h, r) {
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

  function pointToSegmentDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const len2 = dx * dx + dy * dy;
    if (len2 === 0) return dist(px, py, x1, y1);
    const t = clamp(((px - x1) * dx + (py - y1) * dy) / len2, 0, 1);
    return dist(px, py, x1 + t * dx, y1 + t * dy);
  }

  RaidMiniGame.WIDTH = W;
  RaidMiniGame.HEIGHT = H;
  RaidMiniGame.ROLE_SKILLS = ROLE_SKILLS;
  RaidMiniGame.SoundFX = SoundFX;

  if (typeof window !== "undefined") window.RaidMiniGame = RaidMiniGame;
  if (typeof module !== "undefined") module.exports = RaidMiniGame;
})(typeof window !== "undefined" ? window : globalThis);
