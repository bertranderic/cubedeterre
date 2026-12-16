var canvas = document.getElementById("myCanvas");
var ctx = canvas.getContext("2d");

var canvas2 = document.getElementById("myCanvas2");
var ctx2 = canvas2.getContext("2d");
var timerDot = document.getElementById("timer-dot");

var bouton = document.getElementById("bouton-jouer");

let longeur = 125;
let col;
let row;
let display = 0;
let col_2 = [];
let row_2 = [];
let image_pige = [];
let game_over = 0;
let temps = 0;
let timerId = null;
let coups = 0;
let partieCommencee = false;
let cartesVerrouillees = true;
let cartesTrouvees = new Set();
let attenteErreur = null;
let apercuCartesId = null;
const resultOverlay = document.getElementById("result-overlay");
const resultDetails = document.getElementById("result-details");
const shareScoreButton = document.getElementById("share-score-button");

var mes_images = [
    new Image(),
    new Image(),
    new Image(),
    new Image(),
    new Image(),
    new Image(),
    new Image(),
    new Image(),
    new Image(),
    new Image(),
    new Image(),
    new Image(),
    new Image(),
    new Image(),
    new Image(),
    new Image(),
];

mes_images[0].src = "../../assets/images/img_paire/vaiseau_2_75.png";
mes_images[1].src = "../../assets/images/img_paire/vaiseau_3_75.png";
mes_images[2].src = "../../assets/images/img_paire/vaiseau_4_75.png";
mes_images[3].src = "../../assets/images/img_paire/vaiseau_5_75.png";
mes_images[4].src = "../../assets/images/img_paire/vaiseau_6_75.png";
mes_images[5].src = "../../assets/images/img_paire/vaiseau_7_75.png";
mes_images[6].src = "../../assets/images/img_paire/vaiseau_8_75.png";
mes_images[7].src = "../../assets/images/img_paire/vaiseau_9_75.png";
mes_images[8].src = "../../assets/images/img_paire/vaiseau_2_75.png";
mes_images[9].src = "../../assets/images/img_paire/vaiseau_3_75.png";
mes_images[10].src = "../../assets/images/img_paire/vaiseau_4_75.png";
mes_images[11].src = "../../assets/images/img_paire/vaiseau_5_75.png";
mes_images[12].src = "../../assets/images/img_paire/vaiseau_6_75.png";
mes_images[13].src = "../../assets/images/img_paire/vaiseau_7_75.png";
mes_images[14].src = "../../assets/images/img_paire/vaiseau_8_75.png";
mes_images[15].src = "../../assets/images/img_paire/vaiseau_9_75.png";

function dessinerGrille() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            ctx.strokeStyle = "rgb(249, 163, 44)";
            ctx.strokeRect(i * longeur, j * longeur, longeur, longeur);
        }
    }
}

function dessinerTemps(valeur) {
    const minutes = Math.floor(valeur / 60).toString().padStart(2, "0");
    const secondes = (valeur % 60).toString().padStart(2, "0");
    const tempsFormate = minutes + ":" + secondes;

    ctx2.clearRect(0, 0, canvas2.width, canvas2.height);
    ctx2.fillStyle = "#06112a";
    ctx2.fillRect(0, 0, canvas2.width, canvas2.height);

    ctx2.strokeStyle = "rgba(99, 231, 195, 0.35)";
    ctx2.lineWidth = 2;
    ctx2.strokeRect(1, 1, canvas2.width - 2, canvas2.height - 2);

    ctx2.fillStyle = "rgba(56, 234, 190, 0.16)";
    ctx2.fillRect(10, 12, canvas2.width - 20, canvas2.height - 24);

    ctx2.fillStyle = "#93ffe0";
    ctx2.font = "700 44px Orbitron";
    ctx2.textAlign = "center";
    ctx2.textBaseline = "middle";
    ctx2.fillText(tempsFormate, canvas2.width / 2, canvas2.height / 2 + 1);
}

function setTimerState(running) {
    if (!timerDot) {
        return;
    }
    timerDot.classList.toggle("running", running);
}

function miseAJourMinuteur() {
    dessinerTemps(temps);
    temps++;
}

function arreterMinuteur() {
    if (timerId !== null) {
        clearInterval(timerId);
        timerId = null;
    }
    setTimerState(false);
}

function demarrerMinuteur() {
    arreterMinuteur();
    setTimerState(true);
    timerId = setInterval(miseAJourMinuteur, 1000);
}

function resetMinuteur() {
    temps = 0;
    dessinerTemps(0);
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

function reinitialiserPartie() {
    arreterMinuteur();
    game_over = 0;
    display = 0;
    coups = 0;
    partieCommencee = false;
    cartesVerrouillees = true;
    cartesTrouvees.clear();
    if (attenteErreur !== null) {
        clearTimeout(attenteErreur);
        attenteErreur = null;
    }
    if (apercuCartesId !== null) {
        clearTimeout(apercuCartesId);
        apercuCartesId = null;
    }
    col_2.length = 0;
    row_2.length = 0;
    image_pige.length = 0;

    dessinerGrille();
    shuffleArray(mes_images);
    resetMinuteur();
    resultOverlay.hidden = true;
    bouton.textContent = "Mélanger les cartes et jouer";
}

reinitialiserPartie();

// Quand on clique sur le bouton, on melange les cartes et on lance la partie.
bouton.addEventListener("click", function () {
    let x = 0;
    let y = 0;

    reinitialiserPartie();
    partieCommencee = true;
    demarrerMinuteur();
    bouton.textContent = "Recommencer la partie";

    for (let i = 0; i < mes_images.length; i++) {
        ctx.drawImage(mes_images[i], x, y, 125, 125);
        x += 125;
        if (x >= 500) {
            x = 0;
            y += 125;
        }
    }

    apercuCartesId = setTimeout(function () {
        apercuCartesId = null;
        if (!partieCommencee) return;
        dessinerGrille();
        cartesVerrouillees = false;
    }, 1000);
});
document.getElementById("result-replay").addEventListener("click", function () {
    bouton.click();
});
shareScoreButton.addEventListener("click", function () {
    partagerScore({ nomJeu: "Jeu des paires", score: coups, unite: "coups", bouton: this });
});

// Quand on clique sur une carte.
canvas.addEventListener("click", function (event) {
    if (!partieCommencee || cartesVerrouillees || game_over === 16 || display >= 2) return;
    const rect = canvas.getBoundingClientRect();
    let x = (event.clientX - rect.left) * canvas.width / rect.width;
    let y = (event.clientY - rect.top) * canvas.height / rect.height;

    col = Math.floor(x / longeur);
    row = Math.floor(y / longeur);

    if (col >= 0 && col < 4 && row >= 0 && row < 4) {
        const index = row * 4 + col;
        if (cartesTrouvees.has(index) || (col_2[0] === col && row_2[0] === row)) return;
        ctx.drawImage(mes_images[index], col * longeur, row * longeur, longeur, longeur);

        col_2.push(col);
        row_2.push(row);
        image_pige.push(mes_images[index]);
        display += 1;

        if (display == 2) {
            coups += 1;
            cartesVerrouillees = true;
            if (image_pige[0].isEqualNode(image_pige[1])) {
                game_over += 2;
                cartesTrouvees.add(row_2[0] * 4 + col_2[0]);
                cartesTrouvees.add(row_2[1] * 4 + col_2[1]);
                col_2.length = 0;
                row_2.length = 0;
                image_pige.length = 0;
                display = 0;

                if (game_over == 16) {
                    arreterMinuteur();
                    partieCommencee = false;
                    resultDetails.textContent = `${coups} coups · ${Math.floor(temps / 60).toString().padStart(2, "0")}:${(temps % 60).toString().padStart(2, "0")}`;
                    resultOverlay.hidden = false;
                    bouton.textContent = "Rejouer";
                }
                if (game_over < 16) cartesVerrouillees = false;
            } else {
                attenteErreur = setTimeout(function () {
                    ctx.clearRect(col_2[0] * 125, row_2[0] * 125, 125 - 1, 125 - 1);
                    ctx.clearRect(col_2[1] * 125, row_2[1] * 125, 125 - 1, 125 - 1);
                    ctx.strokeStyle = "rgb(249, 163, 44)";
                    ctx.strokeRect(col_2[0] * 125, row_2[0] * 125, 125, 125);
                    ctx.strokeRect(col_2[1] * 125, row_2[1] * 125, 125, 125);

                    col_2.length = 0;
                    row_2.length = 0;
                    image_pige.length = 0;
                    display = 0;
                    cartesVerrouillees = false;
                    attenteErreur = null;
                }, 1000);
            }
        }
    }
});
