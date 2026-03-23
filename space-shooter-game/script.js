/**
 * ============================================
 * 太空射击游戏 - 主逻辑
 * Space Shooter Game - Main Logic
 * ============================================
 * 
 * 游戏功能：
 * - 玩家控制战机移动和射击
 * - 6 种武器系统，支持叠加和切换
 * - 敌人和 Boss 战
 * - 道具系统
 * - 难度递增
 */

// ==================== 游戏配置 ====================
const CONFIG = {
    CANVAS_WIDTH: 800,
    CANVAS_HEIGHT: 600,
    FPS: 60,
    PLAYER_SPEED: 5,
    PLAYER_MAX_HEALTH: 100,
    BOSS_LEVEL_INTERVAL: 5, // 每 5 级出现 Boss
};

// ==================== 武器定义 ====================
/**
 * 6 种武器类型：
 * 0: 普通 - 基础单发
 * 1: 双发 - 同时发射两颗子弹
 * 2: 散射 - 扇形发射三颗子弹
 * 3: 激光 - 高伤害穿透激光
 * 4: 导弹 - 追踪导弹
 * 5: 机关枪 - 高速连射
 */
const WEAPONS = [
    { name: '普通', damage: 10, fireRate: 300, color: '#00ff00', speed: 8, spread: 0, count: 1, piercing: false, homing: false },
    { name: '双发', damage: 8, fireRate: 280, color: '#00ffff', speed: 9, spread: 0, count: 2, piercing: false, homing: false },
    { name: '散射', damage: 6, fireRate: 350, color: '#ffff00', speed: 7, spread: 0.3, count: 3, piercing: false, homing: false },
    { name: '激光', damage: 25, fireRate: 500, color: '#ff00ff', speed: 15, spread: 0, count: 1, piercing: true, homing: false },
    { name: '导弹', damage: 20, fireRate: 600, color: '#ff6600', speed: 6, spread: 0, count: 1, piercing: false, homing: true },
    { name: '机关枪', damage: 5, fireRate: 100, color: '#ff0000', speed: 10, spread: 0.1, count: 1, piercing: false, homing: false }
];

// ==================== 游戏状态 ====================
const GameState = {
    START: 'start',
    PLAYING: 'playing',
    PAUSED: 'paused',
    GAMEOVER: 'gameover',
    BOSS_WARNING: 'boss_warning'
};

// ==================== 全局变量 ====================
let canvas, ctx;
let gameState = GameState.START;
let lastTime = 0;
let keys = {};

// 游戏对象
let player;
let bullets = [];
let enemies = [];
let powerups = [];
let particles = [];
let stars = [];

// 游戏数据
let score = 0;
let level = 1;
let coins = 0;
let enemySpawnTimer = 0;
let bossActive = false;
let boss = null;

// ==================== 玩家类 ====================
class Player {
    constructor() {
        this.width = 50;
        this.height = 60;
        this.x = CONFIG.CANVAS_WIDTH / 2 - this.width / 2;
        this.y = CONFIG.CANVAS_HEIGHT - 100;
        this.speed = CONFIG.PLAYER_SPEED;
        this.health = CONFIG.PLAYER_MAX_HEALTH;
        this.maxHealth = CONFIG.PLAYER_MAX_HEALTH;
        this.shield = 0;
        this.shieldMax = 100;
        this.shieldActive = false;
        this.invincible = false;
        this.invincibleTimer = 0;
        
        // 武器系统
        this.unlockedWeapons = [true, false, false, false, false, false]; // 已解锁的武器
        this.weaponLevels = [1, 0, 0, 0, 0, 0]; // 武器等级（重复拾取提升）
        this.activeWeapons = [true, false, false, false, false, false]; // 当前激活的武器
        this.currentWeaponIndex = 0; // 当前选中的武器
        this.lastFireTime = 0;
    }
    
    /**
     * 更新玩家位置
     */
    update(deltaTime) {
        // WASD 或方向键移动
        if (keys['KeyW'] || keys['ArrowUp']) this.y -= this.speed;
        if (keys['KeyS'] || keys['ArrowDown']) this.y += this.speed;
        if (keys['KeyA'] || keys['ArrowLeft']) this.x -= this.speed;
        if (keys['KeyD'] || keys['ArrowRight']) this.x += this.speed;
        
        // 边界限制
        this.x = Math.max(0, Math.min(CONFIG.CANVAS_WIDTH - this.width, this.x));
        this.y = Math.max(0, Math.min(CONFIG.CANVAS_HEIGHT - this.height, this.y));
        
        // 无敌时间
        if (this.invincible) {
            this.invincibleTimer -= deltaTime;
            if (this.invincibleTimer <= 0) {
                this.invincible = false;
            }
        }
        
        // 射击
        if (keys['Space'] || keys['Enter']) {
            this.fire();
        }
        
        // 护盾恢复
        if (this.shieldActive && this.shield < this.shieldMax) {
            this.shield += 0.1;
        }
    }
    
    /**
     * 发射子弹
     */
    fire() {
        const now = Date.now();
        const weapon = WEAPONS[this.currentWeaponIndex];
        
        // 检查射击冷却
        const fireRate = weapon.fireRate / this.weaponLevels[this.currentWeaponIndex];
        if (now - this.lastFireTime < fireRate) return;
        
        this.lastFireTime = now;
        
        // 计算基础伤害
        let damage = weapon.damage * this.weaponLevels[this.currentWeaponIndex];
        
        // 🌟 激光武器特殊加成：每级额外提升 20% 伤害
        if (this.currentWeaponIndex === 3) {
            damage *= (1 + this.weaponLevels[this.currentWeaponIndex] * 0.2);
        }
        
        // 根据武器类型发射子弹
        for (let i = 0; i < weapon.count; i++) {
            const angle = (i - (weapon.count - 1) / 2) * weapon.spread;
            const vx = Math.sin(angle) * weapon.speed;
            const vy = -Math.cos(angle) * weapon.speed;
            
            bullets.push(new Bullet(
                this.x + this.width / 2,
                this.y,
                vx,
                vy,
                damage,
                weapon.color,
                weapon.piercing,
                weapon.homing
            ));
        }
    }
    
    /**
     * 切换武器
     */
    switchWeapon(index) {
        if (index >= 0 && index < 6 && this.unlockedWeapons[index]) {
            this.currentWeaponIndex = index;
            this.activeWeapons.fill(false);
            this.activeWeapons[index] = true;
            updateWeaponUI();
        }
    }
    
    /**
     * 拾取武器
     */
    collectWeapon(weaponIndex) {
        if (!this.unlockedWeapons[weaponIndex]) {
            // 解锁新武器
            this.unlockedWeapons[weaponIndex] = true;
            this.weaponLevels[weaponIndex] = 1;
            this.currentWeaponIndex = weaponIndex;
            this.activeWeapons.fill(false);
            this.activeWeapons[weaponIndex] = true;
        } else {
            // 提升武器等级
            this.weaponLevels[weaponIndex] = Math.min(5, this.weaponLevels[weaponIndex] + 1);
        }
        updateWeaponUI();
    }
    
    /**
     * 受到伤害
     */
    takeDamage(amount) {
        if (this.invincible) return;
        
        if (this.shieldActive && this.shield > 0) {
            this.shield = Math.max(0, this.shield - amount);
            if (this.shield === 0) {
                this.shieldActive = false;
            }
        } else {
            this.health -= amount;
            this.invincible = true;
            this.invincibleTimer = 1000; // 1 秒无敌时间
            
            if (this.health <= 0) {
                gameOver();
            }
        }
        updatePlayerStats();
    }
    
    /**
     * 恢复生命
     */
    heal(amount) {
        this.health = Math.min(this.maxHealth, this.health + amount);
        updatePlayerStats();
    }
    
    /**
     * 激活护盾
     */
    activateShield() {
        this.shield = this.shieldMax;
        this.shieldActive = true;
        updatePlayerStats();
    }
    
    /**
     * 绘制玩家
     */
    draw() {
        // 无敌闪烁效果
        if (this.invincible && Math.floor(Date.now() / 100) % 2 === 0) {
            ctx.globalAlpha = 0.5;
        }
        
        // 绘制战机主体
        ctx.fillStyle = '#4a9eff';
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 2, this.y);
        ctx.lineTo(this.x + this.width, this.y + this.height);
        ctx.lineTo(this.x + this.width / 2, this.y + this.height - 15);
        ctx.lineTo(this.x, this.y + this.height);
        ctx.closePath();
        ctx.fill();
        
        // 绘制机翼
        ctx.fillStyle = '#2a7eff';
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 2, this.y + 20);
        ctx.lineTo(this.x + this.width + 10, this.y + this.height);
        ctx.lineTo(this.x + this.width / 2, this.y + this.height - 10);
        ctx.lineTo(this.x - 10, this.y + this.height);
        ctx.closePath();
        ctx.fill();
        
        // 绘制驾驶舱
        ctx.fillStyle = '#88ccff';
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2, this.y + 25, 8, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制引擎火焰
        ctx.fillStyle = '#ff6600';
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 2 - 10, this.y + this.height - 5);
        ctx.lineTo(this.x + this.width / 2, this.y + this.height + 15 + Math.random() * 10);
        ctx.lineTo(this.x + this.width / 2 + 10, this.y + this.height - 5);
        ctx.closePath();
        ctx.fill();
        
        // 护盾效果
        if (this.shieldActive) {
            ctx.strokeStyle = '#4444ff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width, 0, Math.PI * 2);
            ctx.stroke();
        }
        
        ctx.globalAlpha = 1;
    }
}

// ==================== 子弹类 ====================
class Bullet {
    constructor(x, y, vx, vy, damage, color, piercing = false, homing = false) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.damage = damage;
        this.color = color;
        this.radius = 5;
        this.piercing = piercing;
        this.homing = homing;
        this.markedForDeletion = false;
        this.target = null;
    }
    
    update() {
        // 追踪导弹逻辑
        if (this.homing && enemies.length > 0) {
            if (!this.target || this.target.markedForDeletion) {
                // 寻找最近的敌人
                let minDist = Infinity;
                for (const enemy of enemies) {
                    const dist = Math.hypot(enemy.x - this.x, enemy.y - this.y);
                    if (dist < minDist) {
                        minDist = dist;
                        this.target = enemy;
                    }
                }
            }
            
            if (this.target) {
                // 调整方向追踪目标
                const angle = Math.atan2(this.target.y - this.y, this.target.x - this.x);
                const speed = Math.hypot(this.vx, this.vy);
                this.vx = Math.cos(angle) * speed * 0.5 + this.vx * 0.5;
                this.vy = Math.sin(angle) * speed * 0.5 + this.vy * 0.5;
            }
        }
        
        this.x += this.vx;
        this.y += this.vy;
        
        // 边界检查
        if (this.x < 0 || this.x > CONFIG.CANVAS_WIDTH || this.y < 0 || this.y > CONFIG.CANVAS_HEIGHT) {
            this.markedForDeletion = true;
        }
    }
    
    draw() {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // 激光效果
        if (this.piercing) {
            ctx.shadowBlur = 10;
            ctx.shadowColor = this.color;
        }
    }
}

// ==================== 敌人类 ====================
class Enemy {
    constructor(type = 'basic') {
        this.type = type;
        this.markedForDeletion = false;
        
        // 根据类型设置属性
        // 🌟 速度梯度：每 3 级提升一次难度
        const speedBoost = Math.floor(level / 3) * 0.3;
        
        switch (type) {
            case 'basic':
                this.width = 40;
                this.height = 40;
                this.health = 20 + level * 5;
                this.speed = 2 + speedBoost;
                this.score = 10;
                this.color = '#ff4444';
                break;
            case 'fast':
                this.width = 30;
                this.height = 30;
                this.health = 10 + level * 3;
                this.speed = 4 + speedBoost;
                this.score = 15;
                this.color = '#ff8800';
                break;
            case 'tank':
                this.width = 60;
                this.height = 60;
                this.health = 50 + level * 10;
                this.speed = 1 + speedBoost * 0.5;
                this.score = 30;
                this.color = '#8844ff';
                break;
        }
        
        this.x = Math.random() * (CONFIG.CANVAS_WIDTH - this.width);
        this.y = -this.height;
        this.vx = (Math.random() - 0.5) * 2;
    }
    
    update() {
        this.x += this.vx;
        this.y += this.speed;
        
        // 边界反弹
        if (this.x <= 0 || this.x >= CONFIG.CANVAS_WIDTH - this.width) {
            this.vx *= -1;
        }
        
        // 超出屏幕
        if (this.y > CONFIG.CANVAS_HEIGHT) {
            this.markedForDeletion = true;
        }
    }
    
    takeDamage(amount) {
        this.health -= amount;
        if (this.health <= 0) {
            this.markedForDeletion = true;
            score += this.score;
            updateScore();
            
            // 生成爆炸粒子
            createExplosion(this.x + this.width / 2, this.y + this.height / 2, this.color);
            
            // 概率掉落道具
            if (Math.random() < 0.3) {
                spawnPowerup(this.x, this.y);
            }
            
            // 概率掉落金币
            if (Math.random() < 0.5) {
                coins += Math.floor(Math.random() * 3) + 1;
                updateCoins();
            }
        }
    }
    
    draw() {
        ctx.fillStyle = this.color;
        
        // 绘制敌机
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 2, this.y + this.height);
        ctx.lineTo(this.x + this.width, this.y);
        ctx.lineTo(this.x + this.width / 2, this.y + 15);
        ctx.lineTo(this.x, this.y);
        ctx.closePath();
        ctx.fill();
        
        // 绘制驾驶舱
        ctx.fillStyle = '#ffaaaa';
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 4, 0, Math.PI * 2);
        ctx.fill();
    }
}

// ==================== Boss 类 ====================
class Boss extends Enemy {
    constructor(level) {
        super('boss');
        this.level = level;
        this.width = 150;
        this.height = 120;
        this.health = 200 + level * 50;
        this.maxHealth = this.health;
        this.speed = 1;
        this.score = 500;
        this.color = '#ff0000';
        this.x = CONFIG.CANVAS_WIDTH / 2 - this.width / 2;
        this.y = -this.height;
        this.phase = 'entering'; // entering, fighting
        this.attackTimer = 0;
        this.moveDirection = 1;
    }
    
    update() {
        if (this.phase === 'entering') {
            this.y += this.speed;
            if (this.y >= 50) {
                this.phase = 'fighting';
            }
        } else {
            // 左右移动
            this.x += this.speed * this.moveDirection;
            if (this.x <= 0 || this.x >= CONFIG.CANVAS_WIDTH - this.width) {
                this.moveDirection *= -1;
            }
            
            // 攻击
            this.attackTimer++;
            if (this.attackTimer > 60) {
                this.attack();
                this.attackTimer = 0;
            }
        }
    }
    
    attack() {
        // Boss 发射子弹
        for (let i = 0; i < 5; i++) {
            const angle = (i - 2) * 0.3;
            bullets.push(new Bullet(
                this.x + this.width / 2,
                this.y + this.height,
                Math.sin(angle) * 3,
                Math.cos(angle) * 3 + 2,
                10,
                '#ff0000'
            ));
        }
    }
    
    draw() {
        ctx.fillStyle = this.color;
        
        // 绘制 Boss 主体
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 2, this.y + this.height);
        ctx.lineTo(this.x + this.width, this.y + 30);
        ctx.lineTo(this.x + this.width * 0.8, this.y);
        ctx.lineTo(this.x + this.width * 0.2, this.y);
        ctx.lineTo(this.x, this.y + 30);
        ctx.closePath();
        ctx.fill();
        
        // 绘制 Boss 眼睛
        ctx.fillStyle = '#ffff00';
        ctx.beginPath();
        ctx.arc(this.x + this.width * 0.3, this.y + this.height * 0.5, 15, 0, Math.PI * 2);
        ctx.arc(this.x + this.width * 0.7, this.y + this.height * 0.5, 15, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制血条
        const healthPercent = this.health / this.maxHealth;
        ctx.fillStyle = '#333';
        ctx.fillRect(this.x, this.y - 20, this.width, 10);
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(this.x, this.y - 20, this.width * healthPercent, 10);
    }
}

// ==================== 道具类 ====================
class Powerup {
    constructor(type, x, y) {
        this.type = type;
        this.x = x;
        this.y = y;
        this.width = 30;
        this.height = 30;
        this.speed = 2;
        this.markedForDeletion = false;
        
        // 道具类型定义
        switch (type) {
            case 'weapon':
                this.weaponIndex = Math.floor(Math.random() * 6);
                this.color = '#ffd700';
                this.text = 'W' + (this.weaponIndex + 1);
                break;
            case 'health':
                this.color = '#00ff00';
                this.text = '+';
                break;
            case 'shield':
                this.color = '#0088ff';
                this.text = '🛡';
                break;
            case 'coin':
                this.color = '#ffd700';
                this.text = '$';
                break;
        }
    }
    
    update() {
        this.y += this.speed;
        if (this.y > CONFIG.CANVAS_HEIGHT) {
            this.markedForDeletion = true;
        }
    }
    
    draw() {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 2, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#000';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.text, this.x + this.width / 2, this.y + this.height / 2);
    }
}

// ==================== 粒子类 ====================
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = Math.random() * 5 + 2;
        this.speedX = (Math.random() - 0.5) * 10;
        this.speedY = (Math.random() - 0.5) * 10;
        this.life = 1;
        this.decay = Math.random() * 0.02 + 0.02;
    }
    
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.life -= this.decay;
        this.speedY += 0.2; // 重力
    }
    
    draw() {
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }
}

// ==================== 背景星星 ====================
class Star {
    constructor() {
        this.reset();
        this.y = Math.random() * CONFIG.CANVAS_HEIGHT;
    }
    
    reset() {
        this.x = Math.random() * CONFIG.CANVAS_WIDTH;
        this.y = -5;
        this.size = Math.random() * 2 + 0.5;
        this.speed = Math.random() * 2 + 0.5;
        this.brightness = Math.random() * 0.5 + 0.5;
    }
    
    update() {
        this.y += this.speed;
        if (this.y > CONFIG.CANVAS_HEIGHT) {
            this.reset();
        }
    }
    
    draw() {
        ctx.fillStyle = `rgba(255, 255, 255, ${this.brightness})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

// ==================== 游戏函数 ====================

/**
 * 初始化游戏
 */
function init() {
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    canvas.width = CONFIG.CANVAS_WIDTH;
    canvas.height = CONFIG.CANVAS_HEIGHT;
    
    // 创建背景星星
    for (let i = 0; i < 100; i++) {
        stars.push(new Star());
    }
    
    // 绑定事件
    setupEventListeners();
    
    // 初始化 UI
    initWeaponUI();
}

/**
 * 设置事件监听
 */
function setupEventListeners() {
    // 键盘事件
    window.addEventListener('keydown', (e) => {
        keys[e.code] = true;
        
        // 武器切换
        if (e.code >= 'Digit1' && e.code <= 'Digit6') {
            const index = parseInt(e.code.replace('Digit', '')) - 1;
            if (player) {
                player.switchWeapon(index);
            }
        }
        
        // 暂停
        if (e.code === 'Escape' && gameState === GameState.PLAYING) {
            pauseGame();
        } else if (e.code === 'Escape' && gameState === GameState.PAUSED) {
            resumeGame();
        }
    });
    
    window.addEventListener('keyup', (e) => {
        keys[e.code] = false;
    });
    
    // 按钮事件
    document.getElementById('start-btn').addEventListener('click', startGame);
    document.getElementById('resume-btn').addEventListener('click', resumeGame);
    document.getElementById('restart-btn').addEventListener('click', restartGame);
    document.getElementById('gameover-restart-btn').addEventListener('click', restartGame);
}

/**
 * 初始化武器 UI
 */
function initWeaponUI() {
    const slotsContainer = document.getElementById('weapon-slots');
    slotsContainer.innerHTML = '';
    
    for (let i = 0; i < 6; i++) {
        const slot = document.createElement('div');
        slot.className = 'weapon-slot locked';
        slot.id = `weapon-slot-${i}`;
        slot.innerHTML = `
            <span class="weapon-key">${i + 1}</span>
            <span class="weapon-name">${WEAPONS[i].name}</span>
            <span class="weapon-level" id="weapon-level-${i}"></span>
        `;
        slotsContainer.appendChild(slot);
    }
}

/**
 * 更新武器 UI
 */
function updateWeaponUI() {
    if (!player) return;
    
    for (let i = 0; i < 6; i++) {
        const slot = document.getElementById(`weapon-slot-${i}`);
        const levelSpan = document.getElementById(`weapon-level-${i}`);
        
        if (player.unlockedWeapons[i]) {
            slot.classList.remove('locked');
            slot.classList.add('unlocked');
            levelSpan.textContent = 'Lv.' + player.weaponLevels[i];
            
            if (player.currentWeaponIndex === i) {
                slot.classList.add('active');
            } else {
                slot.classList.remove('active');
            }
        } else {
            slot.classList.add('locked');
            slot.classList.remove('unlocked', 'active');
            levelSpan.textContent = '';
        }
    }
}

/**
 * 更新分数显示
 */
function updateScore() {
    document.getElementById('score').textContent = score;
    
    // 检查升级
    const newLevel = Math.floor(score / 500) + 1;
    if (newLevel > level) {
        levelUp(newLevel);
    }
}

/**
 * 更新金币显示
 */
function updateCoins() {
    document.getElementById('coins').textContent = coins;
}

/**
 * 更新玩家状态 UI
 */
function updatePlayerStats() {
    if (!player) return;
    
    const healthPercent = (player.health / player.maxHealth) * 100;
    document.getElementById('health-fill').style.width = healthPercent + '%';
    document.getElementById('health-text').textContent = `${Math.floor(player.health)}/${player.maxHealth}`;
    
    const shieldPercent = (player.shield / player.shieldMax) * 100;
    document.getElementById('shield-fill').style.width = shieldPercent + '%';
    document.getElementById('shield-text').textContent = player.shieldActive ? Math.floor(player.shield) + '%' : '关闭';
}

/**
 * 生成道具
 */
function spawnPowerup(x, y) {
    const rand = Math.random();
    let type;
    
    if (rand < 0.4) {
        type = 'weapon';
    } else if (rand < 0.6) {
        type = 'health';
    } else if (rand < 0.8) {
        type = 'shield';
    } else {
        type = 'coin';
    }
    
    powerups.push(new Powerup(type, x, y));
}

/**
 * 创建爆炸效果
 */
function createExplosion(x, y, color) {
    for (let i = 0; i < 20; i++) {
        particles.push(new Particle(x, y, color));
    }
}

/**
 * 等级提升
 */
function levelUp(newLevel) {
    level = newLevel;
    document.getElementById('level').textContent = level;
    
    // 检查 Boss 战
    if (level % CONFIG.BOSS_LEVEL_INTERVAL === 0 && !bossActive) {
        spawnBoss();
    }
}

/**
 * 生成 Boss
 */
function spawnBoss() {
    bossActive = true;
    boss = new Boss(level);
    
    // 显示 Boss 警告
    const warning = document.getElementById('boss-warning');
    warning.classList.remove('hidden');
    gameState = GameState.BOSS_WARNING;
    
    setTimeout(() => {
        warning.classList.add('hidden');
        gameState = GameState.PLAYING;
    }, 3000);
}

/**
 * 碰撞检测
 */
function checkCollisions() {
    // 子弹与敌人碰撞
    for (const bullet of bullets) {
        for (const enemy of enemies) {
            if (bullet.x > enemy.x && bullet.x < enemy.x + enemy.width &&
                bullet.y > enemy.y && bullet.y < enemy.y + enemy.height) {
                enemy.takeDamage(bullet.damage);
                if (!bullet.piercing) {
                    bullet.markedForDeletion = true;
                }
                break;
            }
        }
        
        // 子弹与 Boss 碰撞
        if (boss && bullet.x > boss.x && bullet.x < boss.x + boss.width &&
            bullet.y > boss.y && bullet.y < boss.y + boss.height) {
            boss.takeDamage(bullet.damage);
            if (!bullet.piercing) {
                bullet.markedForDeletion = true;
            }
            
            if (boss.markedForDeletion) {
                bossActive = false;
                boss = null;
                score += 1000;
                updateScore();
                createExplosion(CONFIG.CANVAS_WIDTH / 2, 100, '#ff0000');
            }
        }
    }
    
    // 玩家与敌人碰撞
    if (player && !player.invincible) {
        for (const enemy of enemies) {
            if (player.x < enemy.x + enemy.width && player.x + player.width > enemy.x &&
                player.y < enemy.y + enemy.height && player.y + player.height > enemy.y) {
                player.takeDamage(20);
                enemy.markedForDeletion = true;
                createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, enemy.color);
            }
        }
        
        // 玩家与 Boss 碰撞
        if (boss && player.x < boss.x + boss.width && player.x + player.width > boss.x &&
            player.y < boss.y + boss.height && player.y + player.height > boss.y) {
            player.takeDamage(30);
        }
    }
    
    // 玩家与道具碰撞
    if (player) {
        for (const powerup of powerups) {
            if (player.x < powerup.x + powerup.width && player.x + player.width > powerup.x &&
                player.y < powerup.y + powerup.height && player.y + player.height > powerup.y) {
                // 拾取道具
                switch (powerup.type) {
                    case 'weapon':
                        player.collectWeapon(powerup.weaponIndex);
                        break;
                    case 'health':
                        player.heal(30);
                        break;
                    case 'shield':
                        player.activateShield();
                        break;
                    case 'coin':
                        coins += 5;
                        updateCoins();
                        break;
                }
                powerup.markedForDeletion = true;
            }
        }
    }
}

/**
 * 生成敌人
 */
function spawnEnemy() {
    if (bossActive) return;
    
    enemySpawnTimer++;
    const spawnRate = Math.max(30, 100 - level * 5);
    
    if (enemySpawnTimer > spawnRate) {
        enemySpawnTimer = 0;
        
        const rand = Math.random();
        let type = 'basic';
        if (rand < 0.2) {
            type = 'fast';
        } else if (rand < 0.3) {
            type = 'tank';
        }
        
        enemies.push(new Enemy(type));
    }
}

/**
 * 开始游戏
 */
function startGame() {
    player = new Player();
    score = 0;
    level = 1;
    coins = 0;
    bullets = [];
    enemies = [];
    powerups = [];
    particles = [];
    bossActive = false;
    boss = null;
    
    updateScore();
    updateCoins();
    updatePlayerStats();
    updateWeaponUI();
    
    document.getElementById('start-screen').classList.add('hidden');
    gameState = GameState.PLAYING;
    
    lastTime = Date.now();
    gameLoop();
}

/**
 * 重新开始游戏
 */
function restartGame() {
    document.getElementById('gameover-screen').classList.add('hidden');
    document.getElementById('pause-screen').classList.add('hidden');
    startGame();
}

/**
 * 暂停游戏
 */
function pauseGame() {
    gameState = GameState.PAUSED;
    document.getElementById('pause-screen').classList.remove('hidden');
}

/**
 * 继续游戏
 */
function resumeGame() {
    gameState = GameState.PLAYING;
    document.getElementById('pause-screen').classList.add('hidden');
    lastTime = Date.now();
    gameLoop();
}

/**
 * 游戏结束
 */
function gameOver() {
    gameState = GameState.GAMEOVER;
    document.getElementById('final-score').textContent = score;
    document.getElementById('final-level').textContent = level;
    document.getElementById('gameover-screen').classList.remove('hidden');
}

/**
 * 游戏主循环
 */
function gameLoop() {
    if (gameState !== GameState.PLAYING) return;
    
    const now = Date.now();
    const deltaTime = now - lastTime;
    lastTime = now;
    
    // 清空画布
    ctx.fillStyle = '#0a0a2e';
    ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
    
    // 更新和绘制星星
    for (const star of stars) {
        star.update();
        star.draw();
    }
    
    // 更新游戏对象
    if (player) {
        player.update(deltaTime);
        player.draw();
    }
    
    // 更新子弹
    bullets.forEach(bullet => {
        bullet.update();
        bullet.draw();
    });
    bullets = bullets.filter(b => !b.markedForDeletion);
    
    // 更新敌人
    enemies.forEach(enemy => {
        enemy.update();
        enemy.draw();
    });
    enemies = enemies.filter(e => !e.markedForDeletion);
    
    // 更新 Boss
    if (boss) {
        boss.update();
        boss.draw();
    }
    
    // 更新道具
    powerups.forEach(powerup => {
        powerup.update();
        powerup.draw();
    });
    powerups = powerups.filter(p => !p.markedForDeletion);
    
    // 更新粒子
    particles.forEach(particle => {
        particle.update();
        particle.draw();
    });
    particles = particles.filter(p => p.life > 0);
    
    // 碰撞检测
    checkCollisions();
    
    // 生成敌人
    spawnEnemy();
    
    // 继续循环
    requestAnimationFrame(gameLoop);
}

// ==================== 启动游戏 ====================
window.addEventListener('load', init);
