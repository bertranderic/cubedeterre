// --- Équivalent de variable.py & pygame_initial.py ---
const LARGEUR_ECRAN = 1480;
const HAUTEUR_ECRAN = 900;
const rad = 0;

const canvas = document.getElementById('planetarium');
const ctx = canvas.getContext('2d');

canvas.width = LARGEUR_ECRAN;
canvas.height = HAUTEUR_ECRAN;

// --- Équivalent de maclass_planete.py ---
class Planete {
    constructor(name, rayon, vitesse, distance_sun, color, angle, x, y) {
        this.name = name;
        this.rayon = rayon;
        this.vitesse = vitesse;
        this.distance_sun = distance_sun;
        this.color = color; // Format attendu : "rgb(r, g, b)"
        this.angle = angle;
        this.x = x;
        this.y = y;
    }

    calcul_pos_XY() {
        this.angle += this.vitesse;
        this.x = LARGEUR_ECRAN / 3 + this.distance_sun * Math.cos(this.angle);
        this.y = (HAUTEUR_ECRAN / 3) * 2 + this.distance_sun * Math.sin(this.angle);
    }

    dessine_planete() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.rayon, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.closePath();
    }
}

// --- Équivalent de main.py (Construction des planètes) ---
const planetes = [
    new Planete("mercure", 1, 0.33, 4.4, "rgb(128, 0, 0)", rad, 0, 0),
    new Planete("venus", 1, -0.21, 9.68, "rgb(34, 139, 34)", rad, 0, 0),
    new Planete("terre", 1, 0.135, 21.3, "rgb(188, 143, 143)", rad, 0, 0),
    new Planete("mars", 1, 0.085, 46.9, "rgb(255, 69, 0)", rad, 0, 0),
    new Planete("jupiters", 70.249, 0.055, 200, "rgb(255, 140, 0)", rad, 0, 0),
    new Planete("saturne", 18.986, 0.035, 300, "rgb(192, 192, 192)", rad, 0, 0),
    new Planete("uranus", 5.131, -0.02, 450, "rgb(30, 144, 255)", rad, 0, 0),
    new Planete("neptune", 3.385, 0.015, 900, "rgb(153, 50, 204)", rad, 0, 0)
];

// Gestion de la pause (Touche 'p' ou toucher l'écran sur mobile)
let enPause = false;
let pauseTimeout = null;

function basculerPause() {
    enPause = !enPause;
    if (pauseTimeout) {
        clearTimeout(pauseTimeout);
        pauseTimeout = null;
    }
    if (enPause) {
        pauseTimeout = setTimeout(() => {
            enPause = false;
            pauseTimeout = null;
        }, 5000);
    }
}

window.addEventListener('keydown', (event) => {
    if (event.key === 'p' || event.key === 'P') {
        basculerPause();
    }
});

canvas.addEventListener('click', basculerPause);

const etoiles = [];
for (let i = 0; i < 150; i++) {
    etoiles.push({
        x: Math.random() * LARGEUR_ECRAN,
        y: Math.random() * HAUTEUR_ECRAN,
        taille: Math.random() * 1.5
    });
}

// --- Boucle d'animation principale ---
function animate() {
    // Si la pause est active, on gèle l'animation sans effacer l'écran
    if (!enPause) {
        // Nettoyage de l'écran avec la couleur de fond (syst.fill)
        ctx.fillStyle = "rgba(15, 15, 15, 0.15)";
        ctx.fillRect(0, 0, LARGEUR_ECRAN, HAUTEUR_ECRAN);
        // Dessiner le fond d'étoiles
        ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
        etoiles.forEach(e => {
        ctx.fillRect(e.x, e.y, e.taille, e.taille);
        });
        // Dessin du Soleil
        ctx.beginPath();
        ctx.arc(LARGEUR_ECRAN / 3, (HAUTEUR_ECRAN / 3) * 2, 3, 0, Math.PI * 2);
        ctx.fillStyle = "rgb(255, 255, 0)";
        ctx.fill();
        ctx.closePath();

        // Mise à jour et dessin de chaque planète
        planetes.forEach(p => {
            p.calcul_pos_XY();
            p.dessine_planete();
        });
    }

    // Demande au navigateur de relancer la fonction dès que possible (~60 FPS)
    requestAnimationFrame(animate);
}

// Lancement de l'animation
animate();