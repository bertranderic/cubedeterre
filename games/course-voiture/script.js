// Récupération du canvas et de son contexte 2D
let canvas = document.getElementById("plateau-jeu");
const shareScoreButton = document.getElementById("share-score-button");
let ctx = canvas.getContext("2d");

// Chargement des images
let img_auto = new Image();
let img_route = new Image();
let img_obstacle = new Image();
let img_bonus = new Image();

let list_obstacle = ["../../../assets/images/img_voiture/auto_jaune.png", "../../../assets/images/img_voiture/auto_bleu.png", "../../../assets/images/img_voiture/auto_verte.png"];
img_auto.src = "../../../assets/images/img_voiture/auto.png";
img_route.src = "../../../assets/images/img_voiture/route.png";
img_bonus.src ="../../../assets/images/img_voiture/bonus.png";

// Positions initiales des obstacles et des bonus
let xx_position_obstacle = [125, 240];
let yy_obstacle = 25;

let xx_position_bonus = [125, 240];
let yy_bonus = 50;

// Position initiale de la voiture du joueur
let xx_auto = 240;
let yy_auto = 500;

let xx_bonus;
let xx_obstacle;

// Vitesse des obstacles et état de déplacement de la voiture
let vitesse_obstacle = 10;
let auto_droite = false;

// Points et tours
let points = 0;
let tours = 0;

let seconde = 5;

let animationID;
let lastFrameTime = 0;

// Préchargement des images d'obstacles pour éviter un rechargement réseau à chaque voiture
const imgsObstacles = list_obstacle.map((src) => {
    const im = new Image();
    im.src = src;
    return im;
});
img_obstacle = imgsObstacles[Math.floor(Math.random() * imgsObstacles.length)];
xx_obstacle = xx_position_obstacle[Math.floor(Math.random() * 2)];

// Fonction pour gérer la fin de jeu
function gameOver() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = "30px Arial";
    ctx.fillStyle = "black";
    ctx.textAlign = "center";
    ctx.fillText("Partie Terminée", canvas.width / 2, canvas.height / 2);
    document.getElementById("final-score").textContent = `Score final : ${points} points`;
    document.getElementById("game-over-screen").hidden = false;
}

document.getElementById("restart-button").addEventListener("click", function () {
    window.location.reload();
});
shareScoreButton.addEventListener("click", function () {
    partagerScore({ nomJeu: "Course voiture", score: points, unite: "points", bouton: this });
});

// Fonction pour gérer le déplacement aléatoire des obstacles
function hasardObstacle(delta) {
    yy_obstacle += vitesse_obstacle * delta;
    if (yy_obstacle > canvas.height) {
        img_obstacle = imgsObstacles[Math.floor(Math.random() * imgsObstacles.length)];
        xx_obstacle = xx_position_obstacle[Math.floor(Math.random() * 2)];
        points += 1;
        yy_obstacle = 25;
        vitesse_obstacle += 0.5;
    }
    if (img_obstacle.complete && img_obstacle.naturalWidth > 0) {
        ctx.drawImage(img_obstacle, xx_obstacle, yy_obstacle, 45, 75);
    }
}

// Fonction pour gérer les bonus
function bonus(delta) {
    tours += delta;
    if (xx_bonus === undefined && tours >= 100) {
        xx_bonus = xx_position_bonus[Math.floor(Math.random() * 2)];
    } else if (tours >= 400) {
        if (xx_bonus === undefined) xx_bonus = xx_position_bonus[Math.floor(Math.random() * 2)];
        yy_bonus += 8 * delta;
        if (img_bonus.complete && img_bonus.naturalWidth > 0) {
            ctx.drawImage(img_bonus, xx_bonus, yy_bonus, 64, 64);
        }
        if (yy_bonus > canvas.height + 10) {
            yy_bonus = 50;
            tours = 0;
            xx_bonus = undefined;
        }
    }
}

function capture_bonus(){
    if (xx_auto + 45 > xx_bonus && xx_auto < xx_bonus + 64 && yy_auto + 75 > yy_bonus && yy_auto < yy_bonus + 64){
        points += 10;
        yy_bonus = 0;
        tours = 0;
    }
}

// Fonction pour afficher le score
function scorePoint() {
    ctx.font = "25px Arial";
    ctx.fillStyle = "white";
    ctx.fillText("Points : " + points, 10, 30);
}

// Fonction de minuteur de début de partie
function minuteur() {
    if(seconde >= 0){ 
        ctx.drawImage(img_route, 0, 0, canvas.width, canvas.height);
        ctx.font = "50px Arial";
        ctx.fillStyle = "black";
        ctx.fillText(seconde, canvas.width/2 - 25, canvas.height/2);
    }
    seconde -= 1;
}


// Fonction pour détecter les collisions avec les obstacles
function collisionObstacle() {
    if (xx_auto + 45 > xx_obstacle && xx_auto < xx_obstacle + 45 && yy_auto + 75 > yy_obstacle && yy_auto < yy_obstacle + 75) {
        gameOver();
        ctx.font = "25px Arial";
        ctx.fillStyle = "white";
        ctx.fillText("Vous avez marqué " + points + " points", canvas.width/2, canvas.height/2 + 35);
        cancelAnimationFrame(animationID);
        return true;
    }
    return false;
}

// Fonction d'initialisation du jeu (normalisée à 60 FPS pour écrans 60/90/120 Hz)
function init(timestamp) {
    const delta = lastFrameTime ? Math.min((timestamp - lastFrameTime) / 16.6667, 2.5) : 1;
    lastFrameTime = timestamp || performance.now();

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (img_route.complete && img_route.naturalWidth > 0) ctx.drawImage(img_route, 0, 0, canvas.width, canvas.height);
    if (img_auto.complete && img_auto.naturalWidth > 0) ctx.drawImage(img_auto, xx_auto, yy_auto, 45, 75);
    hasardObstacle(delta);
    bonus(delta);
    capture_bonus();
    scorePoint();

    if (auto_droite && xx_auto < 280) {
        xx_auto = Math.min(280, xx_auto + 5 * delta);
    } else if (!auto_droite && xx_auto > 120) {
        xx_auto = Math.max(120, xx_auto - 5 * delta);
    }

    if (collisionObstacle()) {
        return;
    }

    animationID = requestAnimationFrame(init);
}

// Gestion des événements clavier
document.addEventListener("keydown", function(event) {
    if (event.key === "ArrowRight") {
        event.preventDefault();
        auto_droite = true;
    }
});

document.addEventListener("keyup", function(event) {
    if (event.key === "ArrowRight") {
        auto_droite = false;
    }
});

// Gestion tactile (bouton mobile + maintien direct sur le canvas)
const mobileLaneBtn = document.getElementById("mobile-lane-btn");
function activerVoieDroite(e) {
    e.preventDefault();
    auto_droite = true;
    if (mobileLaneBtn) mobileLaneBtn.classList.add("active");
}
function relacherVoieDroite() {
    auto_droite = false;
    if (mobileLaneBtn) mobileLaneBtn.classList.remove("active");
}
[canvas, mobileLaneBtn].filter(Boolean).forEach((el) => {
    el.addEventListener("pointerdown", activerVoieDroite);
    el.addEventListener("pointerup", relacherVoieDroite);
    el.addEventListener("pointercancel", relacherVoieDroite);
    el.addEventListener("pointerleave", relacherVoieDroite);
});
window.addEventListener("blur", relacherVoieDroite);

const timerId = setInterval(() => {
    minuteur();
    if (seconde < 0) clearInterval(timerId);
}, 1000);

setTimeout(() => {
    requestAnimationFrame(init);
}, 6000);


