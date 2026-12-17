const canvas = document.getElementById("game-board"); 
const ctx = canvas.getContext("2d");

// === SONS ===
// Remplace les noms de fichiers par les tiens dans le dossier sounds/
const sonBriqueTouchée  = new Audio("sounds/brique_touch.mp3");   // Brique touchée (2 PV)
const sonBriqueDétruite = new Audio("sounds/brique_destroy.mp3"); // Brique détruite (0 PV)
const sonRaquette       = new Audio("sounds/paddle.mp3");          // Rebond sur la raquette
const sonMur            = new Audio("sounds/wall.mp3");            // Rebond sur un mur
const sonViePerdue      = new Audio("sounds/vie_perdue.mp3");      // Vie perdue
const sonGameOver       = new Audio("sounds/game_over.mp3");       // Game over
const sonVictoire       = new Audio("sounds/victoire.mp3");        // Victoire

function jouer(son) {
    son.currentTime = 0;
    son.play().catch(() => {}); // Ignore l'échec si le fichier est absent
}

const sprites = [];
let imgPaddle; 
let imgPaddlePlus100;
let imgPaddlePlasmaRouge;
let imgPaddlePlasmaVert;
let imgBoule; 
let configurationsLignes = []; 
let jeuLance = false; 
let imagesChargees = 0;
let niveau = 1;
let sequenceClavier = "";
let paddlePosX = 300;
let imgPaddleInitial;
let boulePosX = 340;
let bouleVitesseX = 3;
let bouleVitesseY = -3;
let boulePosY = 350; 
let vies = 3;
let score = 0;
let briquesDetruites = 0;
let victoireAffichee = false;
let partieTerminee = false;
const vitesseInitiale = 3;
const bonusVitesseParBrique = 0.03;
const vitesseMax = 8;
const departX = 0;
const departY = 0;
const espaceEntreBriques = 0;
const totalSpritesBriques = 18;
const totalImages = totalSpritesBriques + 5; // 18 briques + 4 raquettes + 1 boule

function appliquerVitesseSelonBriques() {
    const vitesseCible = Math.min(vitesseMax, vitesseInitiale + briquesDetruites * bonusVitesseParBrique);
    const norme = Math.hypot(bouleVitesseX, bouleVitesseY);

    if (norme < 0.001) {
        bouleVitesseX = vitesseCible;
        bouleVitesseY = -vitesseCible;
        return;
    }

    bouleVitesseX = (bouleVitesseX / norme) * vitesseCible;
    bouleVitesseY = (bouleVitesseY / norme) * vitesseCible;
}

function ajouterAleatoireDirectionNiveau2() {
    if (niveau !== 2) return;

    const vitesseActuelle = Math.hypot(bouleVitesseX, bouleVitesseY);
    const signeY = (bouleVitesseY >= 0) ? 1 : -1;

    // Petit bruit horizontal pour casser les trajectoires trop repetitives.
    bouleVitesseX += (Math.random() - 0.5) * 1.2;

    // Evite une trajectoire quasi verticale ou quasi horizontale.
    const minX = vitesseActuelle * 0.25;
    const maxX = vitesseActuelle * 0.92;
    if (Math.abs(bouleVitesseX) < minX) {
        bouleVitesseX = minX * (bouleVitesseX >= 0 ? 1 : -1);
    }
    if (Math.abs(bouleVitesseX) > maxX) {
        bouleVitesseX = maxX * (bouleVitesseX >= 0 ? 1 : -1);
    }

    const reste = Math.max(0, vitesseActuelle * vitesseActuelle - bouleVitesseX * bouleVitesseX);
    bouleVitesseY = Math.sqrt(reste) * signeY;
}

function dessinerEffetBalleNiveau3() {
    if (niveau !== 3) return;

    const centreX = boulePosX + 10;
    const centreY = boulePosY + 10;

    // Flamme simple autour de la balle.
    for (let i = 0; i < 10; i++) {
        const angle = (Math.PI * 2 * i) / 10;
        const rayon = 13 + Math.random() * 4;
        const fx = centreX + Math.cos(angle) * rayon;
        const fy = centreY + Math.sin(angle) * rayon;

        ctx.beginPath();
        ctx.fillStyle = (i % 2 === 0) ? "rgba(255, 80, 0, 0.55)" : "rgba(255, 180, 0, 0.45)";
        ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
        ctx.fill();
    }

}

function dessinerEffetBalleNiveau4() {
    if (niveau !== 4) return;

    const centreX = boulePosX + 10;
    const centreY = boulePosY + 10;

    // Plasma vert autour de la balle.
    for (let i = 0; i < 12; i++) {
        const angle = (Math.PI * 2 * i) / 12;
        const rayon = 13 + Math.random() * 5;
        const px = centreX + Math.cos(angle) * rayon;
        const py = centreY + Math.sin(angle) * rayon;

        ctx.beginPath();
        ctx.fillStyle = (i % 2 === 0) ? "rgba(40, 255, 120, 0.55)" : "rgba(120, 255, 180, 0.45)";
        ctx.arc(px, py, 2.4, 0, Math.PI * 2);
        ctx.fill();
    }
}

function dessinerBadgeX2Niveau3() {
    if (niveau !== 3) return;

    const centreX = boulePosX + 10;
    const centreY = boulePosY + 10;
    ctx.fillStyle = "#ff2020";
    ctx.textAlign = "center";
    ctx.font = "bold 8px 'Press Start 2P', monospace";
    ctx.fillText("x2", centreX, centreY + 3);
}

function dessinerBadgeX3Niveau4() {
    if (niveau !== 4) return;

    const centreX = boulePosX + 10;
    const centreY = boulePosY + 10;
    ctx.fillStyle = "#1dff72";
    ctx.textAlign = "center";
    ctx.font = "bold 8px 'Press Start 2P', monospace";
    ctx.fillText("x3", centreX, centreY + 3);
}

function dessinerFondParNiveau() {
    // Fonds unis par niveau.
    let couleurFond = "#0b1f3a";
    if (niveau === 2) {
        couleurFond = "#2b1846";
    } else if (niveau === 3) {
        couleurFond = "#4a1f2d";
    } else if (niveau === 4) {
        // Dernier niveau: clignotement bleu/rouge.
        const t = performance.now() / 1000;
        const phase = Math.sin(t * 10);
        couleurFond = (phase >= 0) ? "#003cff" : "#d90429";
    }

    ctx.fillStyle = couleurFond;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Léger voile pour garder une bonne lisibilité des briques et de la balle.
    ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// 1. CHARGEMENT DES IMAGES
function chargerLesSprites() {
    // A. Chargement des briques (sprites-1.png a sprites-18.png)
    for (let j = 1; j <= totalSpritesBriques; j++) {
        const img = new Image();
        img.src = `images/sprites-${j}.png`; 
        
        img.onload = function() {
            verifierChargement();
        };
        
        sprites.push(img);
    }

    // B. Chargement de la raquette
    imgPaddle = new Image();
    imgPaddle.src = `images/sprites-orange.png`;
    imgPaddle.onload = function() {
        imgPaddleInitial = imgPaddle;
        verifierChargement();
    };

    // B2. Chargement de la raquette du niveau 2 (+100)
    imgPaddlePlus100 = new Image();
    imgPaddlePlus100.src = `images/sprites-plus_100.png`;
    imgPaddlePlus100.onload = function() {
        verifierChargement();
    };

    // B3. Chargement de la raquette du niveau 3
    imgPaddlePlasmaRouge = new Image();
    imgPaddlePlasmaRouge.src = `images/sprites-plasmas_rouge.png`;
    imgPaddlePlasmaRouge.onload = function() {
        verifierChargement();
    };

    // B4. Chargement de la raquette du niveau 4
    imgPaddlePlasmaVert = new Image();
    imgPaddlePlasmaVert.src = `images/sprites-plamas_vert.png`;
    imgPaddlePlasmaVert.onload = function() {
        verifierChargement();
    };

    // C. Chargement de la boule
    imgBoule = new Image();
    imgBoule.src = `images/sprites_boule.png`;
    imgBoule.onload = function() {
        verifierChargement();
    };
}

// Fonction utilitaire pour centraliser la vérification du chargement
function verifierChargement() {
    imagesChargees++;
    if (imagesChargees === totalImages) {
        console.log("Tous les sprites (briques + raquette) sont chargés ! Prêt à jouer (Appuyez sur Y).");
        configureLignes();
    }
}

// 2. CONFIGURATION DES LIGNES
let briques = [];
function configureLignes() {   
    if (niveau === 4) {
        // Niveau final: 16 colonnes x 6 rangees avec la derniere tuile.
        configurationsLignes = [
            { spriteBaseIndex: 16, y: 0 },
            { spriteBaseIndex: 16, y: 15 },
            { spriteBaseIndex: 16, y: 30 },
            { spriteBaseIndex: 16, y: 45 },
            { spriteBaseIndex: 16, y: 60 },
            { spriteBaseIndex: 16, y: 75 }
        ];
    } else {
        const decalageSprite = (niveau === 1) ? 0 : (niveau === 2 ? 6 : 12);
        configurationsLignes = [
            { spriteBaseIndex: decalageSprite + 0, y: 0 },
            { spriteBaseIndex: decalageSprite + 2, y: 15 },
            { spriteBaseIndex: decalageSprite + 2, y: 30 },
            { spriteBaseIndex: decalageSprite + 4, y: 45 },
            { spriteBaseIndex: decalageSprite + 4, y: 60 },
            { spriteBaseIndex: decalageSprite + 4, y: 75 }
        ];
    }

    for (let k = 0; k < 16; k++) {
        briques[k] = [];
        for (let l = 0; l < configurationsLignes.length; l++) {
            const deuxCoups = (niveau === 3) || (niveau === 4) || (l === 1 || l === 2);
            briques[k][l] = { 
                // Niveau 3 et 4: toutes les briques ont 2 PV. Sinon, seules les lignes du milieu ont 2 PV.
                vie: deuxCoups ? 2 : 1 
            };
        }
    }
}

function toutesLesBriquesDetruites() {
    for (let k = 0; k < 16; k++) {
        for (let l = 0; l < configurationsLignes.length; l++) {
            if (briques[k][l].vie > 0) return false;
        }
    }
    return true;
}

function passerNiveau2() {
    niveau = 2;
    imgPaddle = imgPaddlePlus100;
    configureLignes();

    // Replacer la balle pour démarrer proprement le niveau 2
    boulePosX = paddlePosX + 25 - 10;
    boulePosY = 360;
    bouleVitesseX = vitesseInitiale;
    bouleVitesseY = -vitesseInitiale;
    appliquerVitesseSelonBriques();
}

function passerNiveau3() {
    niveau = 3;
    imgPaddle = imgPaddlePlasmaRouge;
    configureLignes();

    // Replacer la balle pour demarrer proprement le niveau 3
    boulePosX = paddlePosX + 25 - 10;
    boulePosY = 360;
    bouleVitesseX = vitesseInitiale;
    bouleVitesseY = -vitesseInitiale;
    appliquerVitesseSelonBriques();
}

function passerNiveau4() {
    niveau = 4;
    imgPaddle = imgPaddlePlasmaVert;
    configureLignes();

    // Replacer la balle pour demarrer proprement le niveau 4
    boulePosX = paddlePosX + 25 - 10;
    boulePosY = 360;
    bouleVitesseX = vitesseInitiale;
    bouleVitesseY = -vitesseInitiale;
    appliquerVitesseSelonBriques();
}

function passerNiveauSuivant() {
    if (niveau === 1) {
        passerNiveau2();
        return;
    }
    if (niveau === 2) {
        passerNiveau3();
        return;
    }
    if (niveau === 3) {
        passerNiveau4();
    }
}

function calculerScoreFinal() {
    const bonusVies = vies * 1000;
    return {
        bonusVies,
        total: score + bonusVies
    };
}

function afficherEcranVictoire() {
    if (victoireAffichee) return;
    victoireAffichee = true;
    partieTerminee = true;
    jeuLance = false;
    const ecranAccueil = document.getElementById("start-screen");
    const canvasElement = document.getElementById("game-board");
    const ecranVictoire = document.getElementById("victory-screen");
    const scoreVictoire = document.getElementById("victory-score");
    const scoreFinal = calculerScoreFinal();

    if (scoreVictoire) {
        scoreVictoire.innerHTML = "Score : " + score
            + "<br>Bonus vies : " + vies + " x 1000 = " + scoreFinal.bonusVies
            + "<br>Total : " + scoreFinal.total;
    }

    if (ecranAccueil) {
        ecranAccueil.style.display = "none";
    }
    if (canvasElement) {
        canvasElement.style.display = "none";
    }
    if (ecranVictoire) {
        ecranVictoire.style.display = "flex";
    }
    const ecranGameOver = document.getElementById("game-over-screen");
    if (ecranGameOver) ecranGameOver.style.display = "none";

    jouer(sonVictoire);
}

function reinitialiserPartie() {
    jeuLance = false;
    partieTerminee = false;
    victoireAffichee = false;
    niveau = 1;
    sequenceClavier = "";
    paddlePosX = 300;
    boulePosX = 340;
    boulePosY = 350;
    bouleVitesseX = vitesseInitiale;
    bouleVitesseY = -vitesseInitiale;
    vies = 3;
    score = 0;
    briquesDetruites = 0;
    imgPaddle = imgPaddleInitial;
    configureLignes();
}

function demarrerNouvellePartie() {
    reinitialiserPartie();
    document.getElementById("start-screen").style.display = "none";
    document.getElementById("victory-screen").style.display = "none";
    document.getElementById("game-over-screen").style.display = "none";
    canvas.style.display = "block";
    jeuLance = true;
    boucleDeJeu();
}

document.getElementById("victory-restart").addEventListener("click", demarrerNouvellePartie);
document.getElementById("game-over-restart").addEventListener("click", demarrerNouvellePartie);
document.querySelectorAll(".share-score-button").forEach((button) => {
    button.addEventListener("click", function () {
        const scorePartage = this.closest("#victory-screen")
            ? calculerScoreFinal().total
            : score;
        partagerScore({ nomJeu: "Casse-brique", score: scorePartage, unite: "points", bouton: this });
    });
});

function lancerDepuisEcranAccueil() {
    if (jeuLance || imagesChargees < totalImages) return;
    if (partieTerminee) {
        demarrerNouvellePartie();
        return;
    }
    document.getElementById("start-screen").style.display = "none";
    const ecranVictoire = document.getElementById("victory-screen");
    if (ecranVictoire) ecranVictoire.style.display = "none";
    victoireAffichee = false;
    partieTerminee = false;
    document.getElementById("game-board").style.display = "block";
    jeuLance = true;
    boucleDeJeu();
}

const startGameBtn = document.getElementById("start-game");
if (startGameBtn) startGameBtn.addEventListener("click", lancerDepuisEcranAccueil);
document.getElementById("start-screen").addEventListener("click", lancerDepuisEcranAccueil);

// 3. ÉCOUTEUR DE TOUCHES (Lancement du jeu)
document.addEventListener("keydown", function(event) {
    const touche = event.key.toLowerCase();
    if (touche.length === 1) {
        sequenceClavier = (sequenceClavier + touche).slice(-4);
        if (sequenceClavier === "abba") {
            if (imagesChargees < totalImages) return;
            // Cheat: ABBA montre directement l'ecran final hors partie,
            // et en niveau 4 pendant la partie.
            if (!jeuLance || niveau === 4) {
                afficherEcranVictoire();
            } else {
                passerNiveauSuivant();
            }
            sequenceClavier = "";
        }
    }

    if ((event.key === "y" || event.key === "Y") && !jeuLance) {
        lancerDepuisEcranAccueil();
    }
});

// GESTION DE LA SOURIS ET DU TACTILE SYNCHRONISÉE (Canvas 700px)
function deplacerRaquetteClientX(clientX) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    const scaleX = canvas.width / rect.width;
    const sourisX = (clientX - rect.left) * scaleX;
    paddlePosX = Math.max(0, Math.min(canvas.width - 50, sourisX - 25));
}

canvas.addEventListener("mousemove", function(event) {
    deplacerRaquetteClientX(event.clientX);
});
canvas.addEventListener("pointerdown", function(event) {
    if (event.cancelable) event.preventDefault();
    deplacerRaquetteClientX(event.clientX);
});
canvas.addEventListener("pointermove", function(event) {
    if (event.pointerType === "touch" && event.cancelable) event.preventDefault();
    deplacerRaquetteClientX(event.clientX);
});
canvas.addEventListener("touchmove", function(event) {
    if (!event.touches.length) return;
    if (event.cancelable) event.preventDefault();
    deplacerRaquetteClientX(event.touches[0].clientX);
}, { passive: false });

// 4. BOUCLE DE JEU
function boucleDeJeu() {
    if (!jeuLance) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    dessinerFondParNiveau();
    ctx.imageSmoothingEnabled = false; 

    const largeurBrique = sprites[0].width / 4 + 0.7;
    const hauteurBrique = sprites[0].height / 4;

    // --- 1. MISE À JOUR ET DESSIN DES BRIQUES ---
    // --- 1. MISE À JOUR ET DESSIN DES BRIQUES ---
    for (let k = 0; k < 16; k++) {
        let positionXCalculee = departX + k * (largeurBrique + espaceEntreBriques);
            
        for (let l = 0; l < configurationsLignes.length; l++) {
            let config = configurationsLignes[l];
            let brique = briques[k][l];

            if (brique.vie > 0) {
                let indexFinal = config.spriteBaseIndex;
                
                // Affiche la variante fissuree pour les briques qui avaient 2 PV et n'en ont plus qu'1.
                const briqueEtaitADeuxCoups = (niveau === 3) || (niveau === 4) || (l === 1 || l === 2);
                if (briqueEtaitADeuxCoups && brique.vie === 1) { 
                    indexFinal = config.spriteBaseIndex + 1;
                }

                let spriteADessiner = sprites[indexFinal] || sprites[0];

                ctx.drawImage(spriteADessiner, positionXCalculee, config.y, largeurBrique, hauteurBrique);

                // COLLISION BOULE <-> BRIQUE
                if (
                    boulePosX + 20 > positionXCalculee && 
                    boulePosX < positionXCalculee + largeurBrique &&
                    boulePosY + 20 > config.y && 
                    boulePosY < config.y + hauteurBrique
                ) {
                    bouleVitesseY = -bouleVitesseY; // Rebond automatique
                    ajouterAleatoireDirectionNiveau2();
                    brique.vie -= 1;               // Retrait d'un point de vie

                    if (brique.vie === 0) {
                        let pointsGagnes = 0;
                        if (niveau >= 2) {
                            pointsGagnes = 100;
                        } else {
                            pointsGagnes = (l === 0) ? 2 : 1;
                        }
                        if (niveau === 3) pointsGagnes *= 2;
                        if (niveau === 4) pointsGagnes *= 3;
                        score += pointsGagnes;
                        briquesDetruites += 1;
                        appliquerVitesseSelonBriques();
                        jouer(sonBriqueDétruite);
                    } else {
                        jouer(sonBriqueTouchée);
                    }
                }
            } 
        }
    }

    // --- 2. MOUVEMENT ET REBONDS SUR LES MURS ---
    boulePosX += bouleVitesseX;
    boulePosY += bouleVitesseY;

    // Murs gauche et droite
    if (boulePosX <= 0 || boulePosX + 20 >= canvas.width) {
        bouleVitesseX = -bouleVitesseX;
        ajouterAleatoireDirectionNiveau2();
        jouer(sonMur);
    }
    // Plafond
    if (boulePosY <= 0) {
        bouleVitesseY = -bouleVitesseY;
        ajouterAleatoireDirectionNiveau2();
        jouer(sonMur);
    }
    // Sol : perte d'une vie
    if (boulePosY + 20 >= canvas.height) {
        vies -= 1;
        if (vies <= 0) {
            partieTerminee = true;
            document.getElementById("game-over-score").textContent = `Score final : ${score} · Niveau atteint : ${niveau}`;
            document.getElementById("game-board").style.display = "none";
            document.getElementById("game-over-screen").style.display = "flex";
            jouer(sonGameOver);
            jeuLance = false;
            return;
        }
        jouer(sonViePerdue);
        // Réinitialiser la balle au milieu de la raquette
        boulePosX = paddlePosX + 25 - 10;
        boulePosY = 360;
        bouleVitesseX = vitesseInitiale;
        bouleVitesseY = -vitesseInitiale;
        appliquerVitesseSelonBriques();
    }

    // Passage au niveau 2 quand toutes les briques du niveau 1 sont detruites
    if (niveau === 1 && toutesLesBriquesDetruites()) {
        passerNiveauSuivant();
    }

    // Passage au niveau 3 (dernier niveau) quand toutes les briques du niveau 2 sont detruites
    if (niveau === 2 && toutesLesBriquesDetruites()) {
        passerNiveauSuivant();
    }

    // Passage au niveau 4 (dernier niveau) quand toutes les briques du niveau 3 sont detruites
    if (niveau === 3 && toutesLesBriquesDetruites()) {
        passerNiveauSuivant();
    }

    // Fin du jeu: victoire apres nettoyage complet du niveau 4
    if (niveau === 4 && toutesLesBriquesDetruites()) {
        afficherEcranVictoire();
        return;
    }

    // --- 3. COLLISION BOULE <-> RAQUETTE ---
    if (
        boulePosX + 20 > paddlePosX && 
        boulePosX < paddlePosX + 50 &&
        boulePosY + 20 > 385 && 
        boulePosY < 385 + 15
    ) {
        // Sécurité pour éviter que la boule reste coincée dans la raquette en remontant
        if (bouleVitesseY > 0) {
            bouleVitesseY = -bouleVitesseY;
            ajouterAleatoireDirectionNiveau2();
            jouer(sonRaquette);
        }
    }

    // --- 5. DESSIN DE LA RAQUETTE ET DE LA BOULE ---
    ctx.drawImage(imgPaddle, paddlePosX, 385, 50, 15);
    dessinerEffetBalleNiveau3();
    dessinerEffetBalleNiveau4();
    ctx.drawImage(imgBoule, boulePosX, boulePosY, 20, 20);
    dessinerBadgeX2Niveau3();
    dessinerBadgeX3Niveau4();

    // --- 6. AFFICHAGE SCORE ET VIES (HUD EN BAS A GAUCHE) ---
    // Panneau localise en bas a gauche du canvas.
    const hudX = 6;
    const hudY = canvas.height - 52;
    ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
    ctx.fillRect(hudX - 4, hudY - 12, 235, 56);

    ctx.font = "10px 'Press Start 2P', monospace";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    ctx.fillText("Score : " + score, hudX, hudY);

    // Coeurs pour les vies
    let coeurs = "";
    for (let i = 0; i < vies; i++) coeurs += "\u2665 ";
    ctx.fillText("Vies : " + coeurs.trim(), hudX, hudY + 16);

    // Affichage du niveau
    ctx.fillText("Niveau : " + niveau, hudX, hudY + 32);
    if (niveau === 3) {
        ctx.fillStyle = "#ff2020";
        ctx.fillText("X2 = 200 / destruction", hudX, hudY + 48);
    } else if (niveau === 4) {
        ctx.fillStyle = "#1dff72";
        ctx.fillText("X3 = 300 / destruction", hudX, hudY + 48);
    }

    requestAnimationFrame(boucleDeJeu);
}

// Lancement de l'initialisation au chargement du script
chargerLesSprites();