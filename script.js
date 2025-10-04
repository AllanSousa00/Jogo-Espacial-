const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const gameOverText = document.getElementById("gameOver");
const restartBtn = document.getElementById("restartBtn");

// Carregar imagens
let playerImg = new Image();
playerImg.src = 'nave-espacial.png';
let enemyImg = new Image();
enemyImg.src = 'Gemini_Generated_Image_34ptfl34ptfl34pt.png';

// Personagem
let player = {
  x: 230,
  y: 350,
  width: 200,
  height: 200,
  speed: 5,
  hitboxPadding: 80
};

// Listas
let bullets = [];
let enemies = [];

// Controle de pontuação
let score = 0;
let gameOver = false;

// Teclas pressionadas
let keys = {};

window.addEventListener("keydown", function(e) {
  keys[e.key] = true;
  if (e.key === " " && !gameOver) {
    shoot();
  }
});

window.addEventListener("keyup", function(e) {
  keys[e.key] = false;
});

restartBtn.addEventListener("click", restartGame);

// Função de atirar
function shoot() {
  let bullet = {
    x: player.x + player.width / 2 - 3,
    y: player.y,
    width: 6,
    height: 15,
    color: "red",
    speed: 7
  };
  bullets.push(bullet);
}

// Criar inimigos
function spawnEnemy() {
  if (gameOver) return;
  let enemy = {
    x: Math.random() * (canvas.width - 200),
    y: -200,
    width: 200,
    height: 200,
    speed: 2 + Math.random() * 3,
    hitboxPadding: 80
  };
  enemies.push(enemy);
}

setInterval(spawnEnemy, 2000);

// Colisão
function isColliding(a, b) {
  let aPadding = a.hitboxPadding || 0;
  let bPadding = b.hitboxPadding || 0;
  let aX = a.x + aPadding;
  let aY = a.y + aPadding;
  let aW = a.width - 2 * aPadding;
  let aH = a.height - 2 * aPadding;
  let bX = b.x + bPadding;
  let bY = b.y + bPadding;
  let bW = b.width - 2 * bPadding;
  let bH = b.height - 2 * bPadding;
  return (
    aX < bX + bW &&
    aX + aW > bX &&
    aY < bY + bH &&
    aY + aH > bY
  );
}

// Atualizar posição
function update() {
  if (gameOver) return;

  if (keys["w"])    player.y -= player.speed;
  if (keys["s"])  player.y += player.speed;
  if (keys["a"])  player.x -= player.speed;
  if (keys["d"]) player.x += player.speed;

  // Impedir sair da tela
  if (player.x < 0) player.x = 0;
  if (player.y < 0) player.y = 0;
  if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;
  if (player.y + player.height > canvas.height) player.y = canvas.height - player.height;

  // Atualizar tiros
  for (let i = 0; i < bullets.length; i++) {
    bullets[i].y -= bullets[i].speed;
    if (bullets[i].y + bullets[i].height < 0) {
      bullets.splice(i, 1);
      i--;
    }
  }

  // Atualizar inimigos
  for (let i = 0; i < enemies.length; i++) {
    enemies[i].y += enemies[i].speed;
    if (enemies[i].y > canvas.height) {
      enemies.splice(i, 1);
      i--;
    }
  }

  // Colisão tiros com inimigos
  for (let i = 0; i < bullets.length; i++) {
    for (let j = 0; j < enemies.length; j++) {
      if (isColliding(bullets[i], enemies[j])) {
        bullets.splice(i, 1);
        enemies.splice(j, 1);
        score += 10;
        scoreElement.textContent = score;
        i--;
        break;
      }
    }
  }

  // Colisão inimigos com jogador
  for (let j = 0; j < enemies.length; j++) {
    if (isColliding(player, enemies[j])) {
      endGame();
    }
  }
}

// Fim do jogo
function endGame() {
  gameOver = true;
  gameOverText.style.display = "block";
}

// Desenhar
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Jogador
  ctx.drawImage(playerImg, player.x, player.y, player.width, player.height);

  // Tiros
  bullets.forEach(bullet => {
    ctx.fillStyle = bullet.color;
    ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
  });

  // Inimigos
  enemies.forEach(enemy => {
    ctx.drawImage(enemyImg, enemy.x, enemy.y, enemy.width, enemy.height);
  });
}

// Reiniciar jogo
function restartGame() {
  score = 0;
  scoreElement.textContent = score;
  gameOver = false;
  gameOverText.style.display = "none";
  bullets = [];
  enemies = [];
  player.x = 230;
  player.y = 350;
  gameLoop();
}

// Loop
function gameLoop() {
  update();
  draw();
  if (!gameOver) requestAnimationFrame(gameLoop);
}

gameLoop();
