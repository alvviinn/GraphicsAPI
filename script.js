const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const highEl = document.getElementById('highScore');
const livesEl = document.getElementById('lives');
const pauseMenu = document.getElementById('pause-menu');

canvas.width = 500;
canvas.height = 600;


const characterImg = new Image();
characterImg.src = 'image_1.png'; 

let isImageLoaded = false;
characterImg.onload = () => {
    isImageLoaded = true;
};

// APPLICATION STAGE 
let highScore = localStorage.getItem('catcherHighVertical') || 0;
highEl.innerText = highScore; 

//(State & Logic)
let score = 0;
let lives = 3;
let isPaused = false;
let gameRunning = true;
let frameCount = 0;

// Image dimensions for rendering
const player = {
    x: 225,
    y: 530,
    w: 50, 
    h: 60, 
    speed: 7
};

let coins = [];
let keys = {};

window.addEventListener('keydown', e => {
    keys[e.code] = true;
    // Input Logic for Pause state toggle
    if (e.code === 'KeyP') togglePause();
});
window.addEventListener('keyup', e => keys[e.code] = false);

function togglePause() {
    isPaused = !isPaused;
    pauseMenu.classList.toggle('hidden', !isPaused);
}

function update() {
    if (isPaused || !gameRunning) return;

    // Movement Logic
    if (keys['ArrowLeft'] && player.x > 0) player.x -= player.speed;
    if (keys['ArrowRight'] && player.x < canvas.width - player.w) player.x += player.speed;

    // Difficulty scaling,Spawn rate and speed
    let spawnRate = Math.max(20, 70 - Math.floor(frameCount / 600));
    if (frameCount % spawnRate === 0) {
        coins.push({
            x: Math.random() * (canvas.width - 20),
            y: -20,
            speed: 1.5 + (frameCount / 5000)
        });
    }

    // Collision & Life Logic
    for (let i = coins.length - 1; i >= 0; i--) {
        let c = coins[i];
        c.y += c.speed;

        //Collision detection logic
        if (c.y + 15 > player.y && c.x > player.x - 10 && c.x < player.x + player.w + 10) {
            score += 10;
            scoreEl.innerText = score;
            coins.splice(i, 1);

            //Correct High Score Logic
           
            if (score > highScore) {
                highScore = score;
                highEl.innerText = highScore;
                localStorage.setItem('catcherHighVertical', highScore);
            }
        } 
        else if (c.y > canvas.height) {
            lives--;
            livesEl.innerText = lives;
            coins.splice(i, 1);
            if (lives <= 0) gameOver();
        }
    }
    frameCount++;
}

function gameOver() {
    gameRunning = false;
    alert("Game Over! Score: " + score);
    location.reload();
}

function render() {
    //Clearing the frame buffer
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!isImageLoaded) {
        ctx.fillStyle = 'gray';
        ctx.fillRect(player.x, player.y, player.w, player.h);
    } else {
        //  GEOMETRY & RASTERIZATION STAGE 
        ctx.drawImage(characterImg, player.x, player.y, player.w, player.h);
    }

    //Rendering Coins (Geometry + Rasterization)
    coins.forEach(c => {
        ctx.beginPath();
        ctx.arc(c.x, c.y, 12, 0, Math.PI * 2);
        ctx.fillStyle = "gold";
        ctx.fill();
        ctx.strokeStyle = "rgba(0,0,0,0.5)";
        ctx.stroke();
    });

    update();
    requestAnimationFrame(render);
}

render();