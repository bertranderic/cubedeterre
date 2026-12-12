const canvas = document.getElementById('oracleCanvas');
const ctx = canvas.getContext('2d');
const drawBtn = document.getElementById('draw-btn');
const predictionDiv = document.getElementById('prediction');

// --- CONFIGURATION ---
const CANVAS_SIZE = 300;
const ROBOT_COUNT = 32;

// Tableau pour stocker les 32 images préchargées en mémoire
const robotImages = [];
let loadedImagesCount = 0;

// Désactiver le lissage pour garder tes robots Pixel Art bien nets
ctx.imageSmoothingEnabled = false;

// Préchargement automatique des 32 images individuelles
for (let i = 1; i <= ROBOT_COUNT; i++) {
    const img = new Image();
    // Utilisation de ton chemin d'accès exact : robots/robot (1).png, etc.
    img.src = `robots/robot (${i}).png`; 
    
    img.onload = () => {
        loadedImagesCount++;
        // Une fois que la première image est prête, on l'affiche par défaut
        if (i === 1) {
            drawRobot(1);
        }
    };
    
    img.onerror = () => {
        console.error(`Impossible de charger l'image : robots/robot (${i}).png. Vérifie le nom du fichier.`);
    };

    robotImages[i] = img; // On garde l'index de 1 à 32 pour correspondre à tes fichiers
}

// Fonction pour dessiner un robot spécifique (de 1 à 32)
function drawRobot(number) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const img = robotImages[number];
    
    // Si l'image est bien chargée, on la dessine au centre du canvas
    if (img && img.complete) {
        // Optionnel : change la taille ici si tu veux forcer une dimension d'affichage (ex: 192x192)
        const displayWidth = 192; 
        const displayHeight = 192;
        
        const x = (canvas.width - displayWidth) / 2;
        const y = (canvas.height - displayHeight) / 2;
        
        ctx.drawImage(img, x, y, displayWidth, displayHeight);
    }
}

// Boucle d'animation (effet machine à sous)
function animateOracle(endTime, currentSpeed) {
    // Choisit un nombre aléatoire entre 1 et 32
    const randomRobotNumber = Math.floor(Math.random() * ROBOT_COUNT) + 1;
    drawRobot(randomRobotNumber);

    if (Date.now() < endTime) {
        let nextSpeed = currentSpeed * 1.1; // Ralentissement progressif
        setTimeout(() => animateOracle(endTime, nextSpeed), nextSpeed);
    } else {
        // Fin de l'animation, on affiche le résultat
        isAnimating = false;
        drawBtn.disabled = false;
        
        // On récupère la prédiction (les index de ton tableau de textes vont de 0 à 31)
        const result = robotDatabase[randomRobotNumber - 1]; 
        predictionDiv.innerHTML = `<strong>🤖 ${result.name} (Robot #${randomRobotNumber}) :</strong> "${result.text}"`;
    }
}

// Logique du bouton
let isAnimating = false;
drawBtn.addEventListener('click', () => {
    if (isAnimating || loadedImagesCount === 0) return;

    isAnimating = true;
    drawBtn.disabled = true;
    predictionDiv.textContent = "Analyse des flux quantiques en cours...";

    const duration = 2000; // Animation de 2 secondes
    const endTime = Date.now() + duration;

    animateOracle(endTime, 40);
});