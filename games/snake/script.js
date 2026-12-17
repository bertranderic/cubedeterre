const canvas = document.getElementById("game-board");
const ctx = canvas.getContext('2d');
const spanScore = document.getElementById("score");
const spanHightScore = document.getElementById("hight_score");
const shareScoreButton = document.getElementById("share-score-button");
let direction = "";
let pendingDirection = "";
const gridSize = 20; 

let snakeBody = [
    { x: 100, y: 100 }
];

let apple = {
    x: 40, 
    y: 40,
    width: gridSize,
    height: gridSize
};

const cols = 25;
const rows = 25;

let score = 0
const cookieName = "high_score";
let gameOver = false;

/**
 * Gère la création et la mise à jour du record dans les cookies
 * @param {number} nouveauScore - Le score actuel à comparer
 */
function updateHighScore(nouveauScore) {
    // 1. Fonction interne pour récupérer la valeur du cookie
    const getCookie = (name) => {
        const value = `; ${document.cookie}`;
        const parts = value.split(`; ${name}=`);
        if (parts.length === 2) return parts.pop().split(';').shift();
        return null;
    };

    // 2. Fonction interne pour sauvegarder le cookie (1 an)
    const setHighScoreCookie = (valeur) => {
        const date = new Date();
        date.setFullYear(date.getFullYear() + 1);
        document.cookie = `${cookieName}=${valeur}; expires=${date.toUTCString()}; path=/; SameSite=Lax`;
    };

    const cookieValue = getCookie(cookieName);

    if (cookieValue === null) {
        // CAS 1 : Le cookie n'existe pas encore
        setHighScoreCookie(nouveauScore);
        console.log("Premier record enregistré : " + nouveauScore);
    
    } else {
        // CAS 2 : On compare avec l'ancien record
        const ancienScore = parseInt(cookieValue, 10);
        
        if (nouveauScore > ancienScore) {
            setHighScoreCookie(nouveauScore);
            console.log(`Nouveau record ! Passage de ${ancienScore} à ${nouveauScore}`);
            
        } else {
            console.log(`Score actuel (${nouveauScore}) inférieur au record (${ancienScore}).`);
        
        }
    }
}


function refreshPage(){
    snakeBody = [{ x: 100, y: 100 }];
    direction = "";
    pendingDirection = "";
    score = 0;
    gameOver = false;
    spanScore.textContent = score;
    apple = { x: 40, y: 40, width: gridSize, height: gridSize };
    document.getElementById("game-over-screen").hidden = true;
    clearInterval(gameInterval);
    gameInterval = setInterval(gameLoop, 200);
} 

function drawGameOver() {
    if (gameOver) return;
    gameOver = true;
    clearInterval(gameInterval);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "red";
    ctx.font = "bold 48px Arial";
    ctx.textAlign = "center";
    ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2);
    document.getElementById("final-score").textContent = `Score : ${score} pomme${score === 1 ? "" : "s"}`;
    document.getElementById("game-over-screen").hidden = false;
}


function drawSnake() {
    snakeBody.forEach((segment, index) => {
        ctx.fillStyle = (index === 0) ? 'darkgreen' : 'green'; 
        ctx.fillRect(segment.x, segment.y, gridSize, gridSize);
        
        ctx.strokeStyle = 'black';
        ctx.strokeRect(segment.x, segment.y, gridSize, gridSize);
    });
}

function drawApple(){
    ctx.fillStyle = 'red'; 
    ctx.fillRect(apple.x, apple.y, gridSize, gridSize);
}



function setDirection(nouvelleDir) {
    if (gameOver) return;
    const base = direction || pendingDirection;
    if (nouvelleDir === "right" && base !== "left") pendingDirection = "right";
    if (nouvelleDir === "left" && base !== "right") pendingDirection = "left";
    if (nouvelleDir === "up" && base !== "down") pendingDirection = "up";
    if (nouvelleDir === "down" && base !== "up") pendingDirection = "down";
}

window.addEventListener('keydown', (event) => {
    if (gameOver) {
        if (event.key === "Enter") refreshPage();
        return;
    }
    if (["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(event.key)) {
        event.preventDefault();
    }
    if (event.key === "ArrowRight") setDirection("right");
    if (event.key === "ArrowLeft") setDirection("left");
    if (event.key === "ArrowUp") setDirection("up");
    if (event.key === "ArrowDown") setDirection("down");
});

// Contrôles tactiles : boutons D-pad
document.querySelectorAll(".dpad-btn").forEach((btn) => {
    const dir = btn.dataset.dir;
    btn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        setDirection(dir);
    });
});

// Contrôles tactiles : glissement (swipe) sur le plateau
let touchStartX = 0;
let touchStartY = 0;
canvas.addEventListener("touchstart", (e) => {
    if (!e.touches.length) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
}, { passive: true });

canvas.addEventListener("touchend", (e) => {
    if (!e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
    if (Math.abs(dx) > Math.abs(dy)) {
        setDirection(dx > 0 ? "right" : "left");
    } else {
        setDirection(dy > 0 ? "down" : "up");
    }
}, { passive: true });

function gameLoop() {
    if (gameOver) return;
    if (pendingDirection) {
        direction = pendingDirection;
    }
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let headX = snakeBody[0].x;
    let headY = snakeBody[0].y;

    if (direction === "right") headX += gridSize;
    if (direction === "left")  headX -= gridSize;
    if (direction === "up")    headY -= gridSize;
    if (direction === "down")  headY += gridSize;

    const newHead = { x: headX, y: headY };

    if (direction !== "") {
       if (headX === apple.x && headY === apple.y) {
            apple.x = Math.floor(Math.random() * cols) * gridSize;
            apple.y = Math.floor(Math.random() * rows) * gridSize;

            score += 1
            spanScore.textContent = score;
            updateHighScore(score);
            spanHightScore.textContent = getCookieValue(cookieName);
            
        } else {
            
            snakeBody.pop();
        }
        
        snakeBody.unshift(newHead);
    }

    if (headX < 0){
        drawGameOver();
        return;
    } 
    if (headX >= canvas.width){
        drawGameOver();
        return;
    } 
    if (headY < 0){
        drawGameOver();
        return;
    } 
    if (headY >= canvas.height){
        drawGameOver();
        return;
    } 
    
    for (let i = 1; i < snakeBody.length; i++) {
        if (newHead.x === snakeBody[i].x && newHead.y === snakeBody[i].y) {
            drawGameOver();
            return;
        }
    }
    drawApple();
    drawSnake();
}


function getCookieValue(name) {
    // Construire le motif de recherche
    const match = document.cookie.match(new RegExp('(?:^|; )' + 
        name.replace(/([.$?*|{}()[\]\\/+^])/g, '\\$1') + '=([^;]*)'));
    
    // Retourner la valeur décodée ou null
    return match ? decodeURIComponent(match[1]) : null;
}

spanScore.textContent = score;
spanHightScore.textContent = getCookieValue(cookieName);
let gameInterval = setInterval(gameLoop, 200);
document.getElementById("restart-button").addEventListener("click", refreshPage);
shareScoreButton.addEventListener("click", function () {
    partagerScore({ nomJeu: "Snake", score, unite: "pommes", bouton: this });
});
