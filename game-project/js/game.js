/* ============================================================
   2D ADVENTURE - Phaser 3 (HTML5)
   Cấu trúc chuẩn, dễ mở rộng cho dự án lớn sau này.
   Chạy trực tiếp trên trình duyệt qua CDN, không cần cài đặt.
   ============================================================ */

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  parent: 'game-container',
  backgroundColor: '#0f172a',
  scene: [BootScene, MenuScene, PlayScene, GameOverScene],
  physics: {
    default: 'arcade',
    arcade: { gravity: { y: 0 }, debug: false }
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  }
};

const game = new Phaser.Game(config);

// Trạng thái game toàn cục
let score = 0;
let lives = 3;
let gameOverFlag = false;

/* ------------------------------------------------------------
   BOOT SCENE: Tạo texture placeholder (không cần file ảnh bên ngoài)
   ------------------------------------------------------------ */
class BootScene extends Phaser.Scene {
  preload() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });

    // Player (xanh dương)
    g.fillStyle(0x3b82f6, 1);
    g.fillCircle(16, 16, 14);
    g.generateTexture('player', 32, 32);

    // Tường (xám)
    g.clear();
    g.fillStyle(0x64748b, 1);
    g.fillRect(0, 0, 40, 40);
    g.generateTexture('wall', 40, 40);

    // Cổng đích (xanh lá)
    g.clear();
    g.fillStyle(0x22c55e, 1);
    g.fillRect(0, 0, 40, 40);
    g.generateTexture('goal', 40, 40);

    // Đồng coin (vàng)
    g.clear();
    g.fillStyle(0xfbbf24, 1);
    g.fillCircle(8, 8, 8);
    g.generateTexture('coin', 16, 16);

    // Quái vật (hồng)
    g.clear();
    g.fillStyle(0xec4899, 1);
    g.fillCircle(16, 16, 14);
    g.generateTexture('enemy', 32, 32);
  }

  create() {
    this.scene.start('MenuScene');
  }
}

/* ------------------------------------------------------------
   MENU SCENE: Màn hình chính
   ------------------------------------------------------------ */
class MenuScene extends Phaser.Scene {
  create() {
    const { width, height } = this.scale;

    this.add.text(width / 2, height / 2 - 70, '2D ADVENTURE', {
      fontSize: '52px', color: '#fff', fontStyle: 'bold'
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 - 10, 'Phaser 3 · Dự án game lớn', {
      fontSize: '18px', color: '#94a3b8'
    }).setOrigin(0.5);

    const btn = this.add.text(width / 2, height / 2 + 50, 'BẮT ĐẦU CHƠI', {
      fontSize: '26px', color: '#fff', backgroundColor: '#3b82f6',
      padding: { x: 30, y: 14 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    btn.on('pointerdown', () => {
      score = 0;
      lives = 3;
      gameOverFlag = false;
      this.scene.start('PlayScene');
    });
  }
}

/* ------------------------------------------------------------
   PLAY SCENE: Chơi game chính
   ------------------------------------------------------------ */
class PlayScene extends Phaser.Scene {
  constructor() {
    super('PlayScene');
    this.tileSize = 40;

    // Bản đồ: 0 = cỏ, 1 = tường, 2 = cổng đích
    this.map = [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
      [1,0,1,0,1,0,1,1,1,0,1,0,1,1,1,1,1,0,0,1],
      [1,0,1,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,0,1],
      [1,0,1,1,1,1,1,0,1,1,1,1,1,0,1,1,1,1,0,1],
      [1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1,0,1],
      [1,1,1,1,1,0,1,1,1,0,1,1,1,1,1,0,1,1,0,1],
      [1,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,1,0,0,1],
      [1,0,1,0,1,1,1,1,1,1,1,0,1,1,1,1,1,0,1,1],
      [1,0,1,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,1],
      [1,0,1,1,1,1,1,0,1,0,1,1,1,0,1,1,1,1,0,1],
      [1,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,0,1],
      [1,0,1,1,1,0,1,1,1,1,1,0,1,1,1,1,1,0,1,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,1],
    ];
  }

  create() {
    // Nhóm vật lý
    this.walls = this.physics.add.staticGroup();
    this.coins = this.physics.add.group();
    this.enemies = this.physics.add.group();
    this.goal = this.physics.add.staticGroup();

    // Xây bản đồ từ mảng
    for (let r = 0; r < this.map.length; r++) {
      for (let c = 0; c < this.map[r].length; c++) {
        const x = c * this.tileSize + 20;
        const y = r * this.tileSize + 20;
        const tile = this.map[r][c];

        if (tile === 1) {
          this.walls.create(x, y, 'wall');
        } else if (tile === 2) {
          this.goal.create(x, y, 'goal');
        } else if (tile === 0 && Math.random() < 0.2) {
          this.coins.create(x, y, 'coin');
        }
      }
    }
    this.walls.refreshBody();

    // Người chơi
    this.player = this.physics.add.sprite(80, 80, 'player');
    this.player.setCollideWorldBounds(true);
    this.player.body.setSize(20, 20).setOffset(6, 6);
    this.player.setDrag(120);
    this.player.setMaxVelocity(200);

    // Va chạm
    this.physics.add.collider(this.player, this.walls);

    // Thu coin
    this.physics.add.overlap(this.player, this.coins, (p, c) => {
      c.destroy();
      score += 10;
      this.updateUI();
    });

    // Đến đích
    this.physics.add.overlap(this.player, this.goal, () => {
      this.physics.pause();
      gameOverFlag = true;
      this.time.delayedCall(500, () => {
        this.scene.start('GameOverScene', { win: true, score, lives });
      });
    });

    // Quái vật di chuyển tự động
    this.enemies.create(200, 160, 'enemy').setVelocity(60, 0).setBounce(1, 1).setCollideWorldBounds(true);
    this.enemies.create(500, 300, 'enemy').setVelocity(0, 50).setBounce(1, 1).setCollideWorldBounds(true);
    this.enemies.create(700, 450, 'enemy').setVelocity(-50, 0).setBounce(1, 1).setCollideWorldBounds(true);

    this.physics.add.collider(this.enemies, this.walls);
    this.physics.add.overlap(this.player, this.enemies, (p, e) => {
      if (this.hurtLock) return;
      this.hurtPlayer();
    });

    // Đầu vào
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys('W,A,S,D');

    // Camera theo nhân vật
    this.cameras.main.startFollow(this.player);
    this.cameras.main.setBounds(0, 0, 20 * this.tileSize, 15 * this.tileSize);

    // UI (không cuộn theo camera)
    this.scoreText = this.add.text(16, 16, 'Điểm: 0', {
      fontSize: '20px', color: '#fff', stroke: '#000', strokeThickness: 4
    }).setScrollFactor(0);

    this.livesText = this.add.text(16, 46, 'Mạng: 3', {
      fontSize: '20px', color: '#fff', stroke: '#000', strokeThickness: 4
    }).setScrollFactor(0);

    this.hurtLock = false;
  }

  update() {
    if (gameOverFlag) return;

    const speed = 180;
    this.player.setVelocity(0);

    if (this.cursors.left.isDown || this.wasd.A.isDown) {
      this.player.setVelocityX(-speed);
    } else if (this.cursors.right.isDown || this.wasd.D.isDown) {
      this.player.setVelocityX(speed);
    }

    if (this.cursors.up.isDown || this.wasd.W.isDown) {
      this.player.setVelocityY(-speed);
    } else if (this.cursors.down.isDown || this.wasd.S.isDown) {
      this.player.setVelocityY(speed);
    }

    // Xoay nhân vật theo hướng di chuyển
    const { x: vx, y: vy } = this.player.body.velocity;
    if (vx !== 0 || vy !== 0) {
      this.player.setAngle(Math.atan2(vy, vx) * 180 / Math.PI);
    }
  }

  hurtPlayer() {
    this.hurtLock = true;
    lives--;
    this.updateUI();

    this.cameras.main.shake(100, 0.015);
    this.player.setVelocity(-120, -120);

    this.time.delayedCall(1000, () => {
      this.hurtLock = false;
      if (lives <= 0) {
        this.physics.pause();
        gameOverFlag = true;
        this.time.delayedCall(500, () => {
          this.scene.start('GameOverScene', { win: false, score, lives });
        });
      }
    });
  }

  updateUI() {
    this.scoreText.setText(`Điểm: ${score}`);
    this.livesText.setText(`Mạng: ${lives}`);
  }
}

/* ------------------------------------------------------------
   GAME OVER SCENE: Kết game (thắng / thua)
   ------------------------------------------------------------ */
class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOverScene');
  }

  init(data) {
    this.data = data;
  }

  create() {
    const { width, height } = this.scale;

    this.add.text(width / 2, height / 2 - 70, this.data.win ? 'THẮNG!' : 'THUA!', {
      fontSize: '64px', color: this.data.win ? '#22c55e' : '#ef4444', fontStyle: 'bold'
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2, `Điểm: ${this.data.score}\nMạng còn: ${this.data.lives}`, {
      fontSize: '24px', color: '#fff'
    }).setOrigin(0.5).setAlign('center');

    const btn = this.add.text(width / 2, height / 2 + 100, 'CHƠI LẠI', {
      fontSize: '26px', color: '#fff', backgroundColor: '#3b82f6',
      padding: { x: 30, y: 14 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    btn.on('pointerdown', () => {
      score = 0;
      lives = 3;
      gameOverFlag = false;
      this.scene.start('PlayScene');
    });
  }
}
