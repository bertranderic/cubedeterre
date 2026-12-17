const canvas = document.getElementById("canvasJeu");
const ctx = canvas.getContext("2d");
const shareScoreButton = document.getElementById("share-score-button");

// --- CHARGEMENT DES IMAGES ---
const imgBibi = new Image();
imgBibi.src = "images/bibi.png";

const imgEtoile = new Image();
imgEtoile.src = "images/etoile1.png";

// --- CONFIGURATION DU JEU ---
const largeurFenetre = 800;
const hauteurFenetre = 600;
const largeurBibi = 128;
const hauteurBibi = 128;

// Variables de position et mouvements
let left = false;
let right = false;
let xBibi = 0; // Décalage par rapport au centre

let largeurEtoile = 50;  // Valeur par défaut avant chargement complet
let hauteurEtoile = 50;
imgEtoile.onload = () => {
    largeurEtoile = imgEtoile.width;
    hauteurEtoile = imgEtoile.height;
    reinitialiserEtoile();
};

let positionEtoile = [0, -50];

// Paramètres de vitesse et progression
const vitesseInitialeEtoile = 3.0;
let vitesseEtoile = vitesseInitialeEtoile;
let vitesseBibi = 9;
const accelerationContinue = 0.003;

let score = 0;
let vies = 3;
let gameOver = false;

// --- MANAGEMENT DES EFFETS SPÉCIAUX ---
let particules = [];
let dureeTremblement = 0;
let forceTremblement = 0;
let decalageX = 0;
let decalageY = 0;

function creerExplosion(x, y) {
    for (let i = 0; i < 15; i++) {
        particules.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 8,
            vy: -Math.random() * 5 - 1,
            taille: Math.random() * 4 + 6,
            vie: 1.0
        });
    }
}

// --- CRÉATION DU FOND ÉTOILÉ ---
let etoilesFond = [];
for (let i = 0; i < 50; i++) {
    etoilesFond.push({
        x: Math.random() * largeurFenetre,
        y: Math.random() * hauteurFenetre,
        taille: Math.random() * 2 + 1,
        couleur: `rgb(${Math.floor(Math.random() * 35) + 220}, ${Math.floor(Math.random() * 35) + 220}, ${Math.floor(Math.random() * 55) + 200})`
    });
}

function reinitialiserEtoile() {
    positionEtoile[0] = Math.random() * (largeurFenetre - largeurEtoile);
    positionEtoile[1] = -50;
}

function recommencerPartie() {
    score = 0;
    vies = 3;
    vitesseEtoile = vitesseInitialeEtoile;
    vitesseBibi = 9;
    reinitialiserEtoile();
    particules = [];
    gameOver = false;
    xBibi = 0;
    shareScoreButton.hidden = true;
}

// --- GESTION DES TOUCHES (CLAVIER + TACTILE) ---
window.addEventListener("keydown", (e) => {
    if (!gameOver) {
        if (e.key === "ArrowLeft") { left = true; right = false; }
        if (e.key === "ArrowRight") { right = true; left = false; }
    } else if (e.key === " ") {
        recommencerPartie();
    }
});

window.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft") left = false;
    if (e.key === "ArrowRight") right = false;
});

function deplacerBibiVersClientX(clientX) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    const canvasX = ((clientX - rect.left) / rect.width) * largeurFenetre;
    const posCible = Math.max(0, Math.min(largeurFenetre - largeurBibi, canvasX - largeurBibi / 2));
    xBibi = posCible - largeurFenetre / 2;
}

let pointeurActif = false;
canvas.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    if (gameOver) {
        recommencerPartie();
        return;
    }
    pointeurActif = true;
    deplacerBibiVersClientX(e.clientX);
});
canvas.addEventListener("pointermove", (e) => {
    if (!pointeurActif || gameOver) return;
    e.preventDefault();
    deplacerBibiVersClientX(e.clientX);
});
const stopperPointeur = () => { pointeurActif = false; };
canvas.addEventListener("pointerup", stopperPointeur);
canvas.addEventListener("pointercancel", stopperPointeur);

let dernierFrameBibi = 0;

// --- BOUCLE DE JEU PRINCIPALE (normalisée à 60 FPS) ---
function majJeu(timestamp) {
    const delta = dernierFrameBibi ? Math.min((timestamp - dernierFrameBibi) / 16.6667, 2.5) : 1;
    dernierFrameBibi = timestamp || performance.now();

    // 1. Calcul du tremblement d'écran
    decalageX = 0;
    decalageY = 0;
    if (dureeTremblement > 0) {
        decalageX = Math.floor((Math.random() - 0.5) * forceTremblement * 2);
        decalageY = Math.floor((Math.random() - 0.5) * forceTremblement * 2);
        dureeTremblement = Math.max(0, dureeTremblement - delta);
    }

    // Effacer le fond (Couleur bleu nuit : rgb(19, 41, 75))
    ctx.fillStyle = "rgb(19, 41, 75)";
    ctx.fillRect(0, 0, largeurFenetre, hauteurFenetre);

    // Sauvegarder le contexte pour appliquer le tremblement sur tout le dessin
    ctx.save();
    ctx.translate(decalageX, decalageY);

    // Dessiner le fond étoilé
    ctx.fillStyle = "white";
    etoilesFond.forEach(ef => {
        ctx.fillStyle = ef.couleur;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, ef.taille, 0, Math.PI * 2);
        ctx.fill();
    });

    if (!gameOver) {
        // Accélération du jeu
        vitesseEtoile += accelerationContinue * delta;
        vitesseBibi += accelerationContinue * 0.5 * delta;

        // Déplacement de Bibi
        let posBibiX = largeurFenetre / 2 + xBibi;
        let posBibiY = hauteurFenetre - hauteurBibi;

        if (left && posBibiX > 0) {
            xBibi -= vitesseBibi * delta;
        } else if (right && posBibiX < largeurFenetre - largeurBibi) {
            xBibi += vitesseBibi * delta;
        }
        posBibiX = Math.max(0, Math.min(largeurFenetre - largeurBibi, largeurFenetre / 2 + xBibi));

        // Déplacement de l'étoile
        positionEtoile[1] += vitesseEtoile * delta;

        // Définition des boîtes de collision (AABB)
        let rectFiletBibi = { x: posBibiX, y: posBibiY, width: largeurBibi, height: 40 };
        let rectEtoile = { x: positionEtoile[0], y: positionEtoile[1], width: largeurEtoile, height: hauteurEtoile };

        let recommencerEtoile = false;

        // Vérification de collision
        if (rectFiletBibi.x < rectEtoile.x + rectEtoile.width &&
            rectFiletBibi.x + rectFiletBibi.width > rectEtoile.x &&
            rectFiletBibi.y < rectEtoile.y + rectEtoile.height &&
            rectFiletBibi.y + rectFiletBibi.height > rectEtoile.y) {
            
            score++;
            creerExplosion(positionEtoile[0] + largeurEtoile / 2, positionEtoile[1] + hauteurEtoile / 2);
            recommencerEtoile = true;
        }
        // Étoile ratée
        else if (positionEtoile[1] > hauteurFenetre) {
            vies--;
            dureeTremblement = 15;
            forceTremblement = 8;
            recommencerEtoile = true;
            if (vies <= 0) {
                gameOver = true;
                shareScoreButton.hidden = false;
            }
        }

        if (recommencerEtoile && !gameOver) {
            reinitialiserEtoile();
        }

        // Dessiner l'étoile et Bibi
        ctx.drawImage(imgEtoile, positionEtoile[0], positionEtoile[1]);
        ctx.drawImage(imgBibi, posBibiX, posBibiY);

        // Gestion et dessin des particules
        for (let i = particules.length - 1; i >= 0; i--) {
            let p = particules[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.1; // Gravité
            p.taille -= 0.15;

            if (p.taille <= 0) {
                particules.splice(i, 1);
            } else {
                ctx.fillStyle = "rgb(255, 215, 0)"; // Couleur Jaune Or
                ctx.fillRect(p.x, p.y, p.taille, p.taille);
            }
        }
    } else {
        // --- ÉCRAN GAME OVER ---
        ctx.fillStyle = "rgb(220, 20, 60)"; // Rouge
        ctx.font = "bold 50px Arial";
        ctx.textAlign = "center";
        ctx.fillText("GAME OVER", largeurFenetre / 2, hauteurFenetre / 2 - 20);

        ctx.fillStyle = "white";
        ctx.font = "bold 26px Arial";
        ctx.fillText("Touche l'écran ou ESPACE pour rejouer", largeurFenetre / 2, hauteurFenetre / 2 + 40);
    }

    // Restaurer le contexte (annule le tremblement pour l'interface fixe)
    ctx.restore();

    // --- INTERFACE (SCORE ET VIES) ---
    ctx.textAlign = "left";
    ctx.font = "bold 30px Arial";
    ctx.fillStyle = "rgb(255, 215, 0)"; // Jaune score
    ctx.fillText("Étoiles: " + score, 20, 40);

    ctx.fillStyle = "rgb(220, 20, 60)"; // Rouge vies
    ctx.fillText("Vies: " + vies, largeurFenetre - 140, 40);

    // Demander le prochain rafraîchissement d'écran
    requestAnimationFrame(majJeu);
}

shareScoreButton.addEventListener("click", function () {
    partagerScore({ nomJeu: "Bibi attrape les étoiles", score, unite: "étoiles", bouton: this });
});

// Lancer le jeu une fois les éléments prêts
requestAnimationFrame(majJeu);