// Déclaration des constantes pour le canvas et son contexte
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// Dimensions du canvas
const WIDTH = canvas.width;
const HEIGHT = canvas.height;

// Chargement des images de fond et des tortues
const image_fond = new Image();
image_fond.src = 'fond.jpg';

const tortue_1_img = new Image();
tortue_1_img.src = 'tortue1.png';

const tortue_2_img = new Image();
tortue_2_img.src = 'tortue2.png';

const tortue_3_img = new Image();
tortue_3_img.src = 'tortue3.png';

// Position initiale des tortues
let v1 = 0;
let v2 = 0;
let v3 = 0;

// Vitesse de déplacement des tortues
const vitesse = [getRandomInt(1, 5), getRandomInt(1, 3), getRandomInt(1, 8)];

// Facteur de vitesse pour l'accélération
const acceleration = 0.3;
let tortue_a_accelerer = null; 

// Variable pour indiquer si la course a commencé
let courseCommencee = false;

// Fonction pour afficher le texte des instructions
function afficherInstructions() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.6)"; // Fond noir semi-transparent pour rendre le texte lisible
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = "#FFFFFF"; // Texte blanc
    ctx.font = "bold 28px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("🐢 LA GRANDE COURSE DES TORTUES 🐢", WIDTH / 2, HEIGHT / 2 - 30);
    
    ctx.font = "20px sans-serif";
    ctx.fillText("Appuyez sur 'P' pour lancer la course !", WIDTH / 2, HEIGHT / 2 + 20);
}

// Chargement des images avant d'afficher le départ
Promise.all([image_fond, tortue_1_img, tortue_2_img, tortue_3_img]).then(() => {
    // Dessiner l'état initial (ligne de départ)
    ctx.drawImage(image_fond, 0, 0, WIDTH, HEIGHT);
    ctx.drawImage(tortue_1_img, v1, 50, 60, 60);
    ctx.drawImage(tortue_2_img, v2, 150, 60, 60);
    ctx.drawImage(tortue_3_img, v3, 250, 60, 60);
    
    // Afficher les instructions par-dessus
    afficherInstructions();
});

// Boucle principale du jeu
function mainLoop() {
    if (!courseCommencee) return;

    // Effacer l'écran
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    // Dessiner le fond
    ctx.drawImage(image_fond, 0, 0, WIDTH, HEIGHT);

    // Dessiner les tortues
    ctx.drawImage(tortue_1_img, v1, 50, 60, 60);
    ctx.drawImage(tortue_2_img, v2, 150, 60, 60);
    ctx.drawImage(tortue_3_img, v3, 250, 60, 60);

    // Mettre à jour les positions
    v1 += vitesse[0];
    v2 += vitesse[1];
    v3 += vitesse[2];

    // Appliquer l'accélération à la tortue sélectionnée
    if (tortue_a_accelerer !== null) {
        vitesse[tortue_a_accelerer] += acceleration;
    }

    // Si une tortue atteint la fin de l'écran
    if (v1 >= WIDTH || v2 >= WIDTH || v3 >= WIDTH) {
        courseCommencee = false;
        
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        ctx.fillStyle = "#FFD700"; // Couleur Or pour le gagnant
        ctx.font = "bold 30px sans-serif";
        ctx.textAlign = "center";

        if (v1 >= WIDTH) {
            ctx.fillText("La tortue 1 a gagné ! 🏆", WIDTH / 2, HEIGHT / 2);
        } else if (v2 >= WIDTH) {
            ctx.fillText("La tortue 2 a gagné ! 🏆", WIDTH / 2, HEIGHT / 2);
        } else if (v3 >= WIDTH) {
            ctx.fillText("La tortue 3 a gagné ! 🏆", WIDTH / 2, HEIGHT / 2);
        }
        return;
    }

    // Continuer la boucle principale
    requestAnimationFrame(mainLoop);
}

// Gestion des événements
document.addEventListener('keydown', function(event) {
    if ((event.key === 'p' || event.key === 'P') && !courseCommencee) {
        courseCommencee = true;
        mainLoop();
    }
});

// Fonction utilitaire pour générer un entier aléatoire
function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}