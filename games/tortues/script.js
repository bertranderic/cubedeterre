// Déclaration des constantes pour le canvas et son contexte
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// Dimensions du canvas
const WIDTH = canvas.width;
const HEIGHT = canvas.height;

// Chargement fiable des images (Promise réelle)
function chargerImage(src) {
    return new Promise((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => resolve(img);
        img.onerror = () => resolve(img);
        img.src = src;
    });
}

let image_fond;
let tortue_1_img;
let tortue_2_img;
let tortue_3_img;
let imagesPretes = false;

// Position initiale des tortues
let v1 = 0;
let v2 = 0;
let v3 = 0;

// Vitesse de déplacement des tortues (calibrée à 60 FPS)
const vitesse = [getRandomInt(1, 5), getRandomInt(1, 3), getRandomInt(1, 8)];

// Facteur de vitesse pour l'accélération
const acceleration = 0.3;
let tortue_a_accelerer = null;

// Variable pour indiquer si la course a commencé
let courseCommencee = false;
let courseTerminee = false;
let dernierTemps = 0;
const startButton = document.getElementById('start-race');

// Fonction pour afficher le texte des instructions
function afficherInstructions() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 28px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("🐢 LA GRANDE COURSE DES TORTUES 🐢", WIDTH / 2, HEIGHT / 2 - 30);

    ctx.font = "22px sans-serif";
    ctx.fillText("Touche la piste ou appuie sur 'P' pour lancer !", WIDTH / 2, HEIGHT / 2 + 24);
}

function dessinerScene() {
    if (image_fond && image_fond.complete && image_fond.naturalWidth > 0) {
        ctx.drawImage(image_fond, 0, 0, WIDTH, HEIGHT);
    } else {
        ctx.fillStyle = "#0f1f3f";
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }
    if (tortue_1_img && tortue_1_img.naturalWidth > 0) ctx.drawImage(tortue_1_img, v1, 50, 60, 60);
    if (tortue_2_img && tortue_2_img.naturalWidth > 0) ctx.drawImage(tortue_2_img, v2, 150, 60, 60);
    if (tortue_3_img && tortue_3_img.naturalWidth > 0) ctx.drawImage(tortue_3_img, v3, 250, 60, 60);
}

// Chargement des images avant d'afficher le départ
Promise.all([
    chargerImage('fond.jpg'),
    chargerImage('tortue1.png'),
    chargerImage('tortue2.png'),
    chargerImage('tortue3.png')
]).then(([fond, t1, t2, t3]) => {
    image_fond = fond;
    tortue_1_img = t1;
    tortue_2_img = t2;
    tortue_3_img = t3;
    imagesPretes = true;
    dessinerScene();
    if (!courseCommencee && !courseTerminee) {
        afficherInstructions();
    }
});

// Boucle principale du jeu (normalisée au temps écoulé pour écrans 60/90/120 Hz)
function mainLoop(timestamp) {
    if (!courseCommencee) return;

    const delta = dernierTemps ? Math.min((timestamp - dernierTemps) / 16.6667, 2.5) : 1;
    dernierTemps = timestamp;

    const positionsAvant = [v1, v2, v3];

    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    dessinerScene();

    // Mettre à jour les positions
    v1 += vitesse[0] * delta;
    v2 += vitesse[1] * delta;
    v3 += vitesse[2] * delta;

    if (tortue_a_accelerer !== null) {
        vitesse[tortue_a_accelerer] += acceleration * delta;
    }

    // Si une tortue atteint la fin de l'écran
    const positions = [v1, v2, v3];
    const arrivees = positions
        .map((position, index) => ({
            index,
            fraction: (WIDTH - positionsAvant[index]) / (position - positionsAvant[index]),
        }))
        .filter((arrivee) => positions[arrivee.index] >= WIDTH);

    if (arrivees.length > 0) {
        courseCommencee = false;

        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        ctx.fillStyle = "#FFD700";
        ctx.font = "bold 30px sans-serif";
        ctx.textAlign = "center";

        arrivees.sort((a, b) => a.fraction - b.fraction);
        const fractionGagnante = arrivees[0].fraction;
        const gagnants = arrivees.filter(
            (arrivee) => Math.abs(arrivee.fraction - fractionGagnante) < 1e-6
        );
        const nomsGagnants = gagnants.map(({ index }) => `tortue ${index + 1}`);
        const message = gagnants.length > 1
            ? `Égalité : ${nomsGagnants.join(" et ")} !`
            : `La ${nomsGagnants[0]} remporte la course !`;
        ctx.fillText(message, WIDTH / 2, HEIGHT / 2);
        afficherGagnant(message);
        return;
    }

    requestAnimationFrame(mainLoop);
}

function lancerCourse() {
    if (!imagesPretes || courseCommencee || courseTerminee) return;
    courseCommencee = true;
    dernierTemps = 0;
    if (startButton) startButton.hidden = true;
    requestAnimationFrame(mainLoop);
}

function afficherGagnant(message) {
    courseTerminee = true;
    if (startButton) startButton.hidden = true;
    document.getElementById("race-winner").textContent = message;
    document.getElementById("race-result").hidden = false;
}

document.getElementById("share-score-button").addEventListener("click", function () {
    partagerScore({ nomJeu: "Course de tortues", score: document.getElementById("race-winner").textContent, unite: "", bouton: this });
});

document.getElementById("restart-race").addEventListener("click", function () {
    window.location.reload();
});

if (startButton) {
    startButton.addEventListener("click", lancerCourse);
}
canvas.addEventListener("click", lancerCourse);

// Gestion des événements clavier
document.addEventListener('keydown', function(event) {
    if (event.key === 'p' || event.key === 'P') {
        lancerCourse();
    }
});

// Fonction utilitaire pour générer un entier aléatoire
function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}