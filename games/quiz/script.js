const bonnesReponses = [
    "Léonard de Vinci",
    "Impressionnisme",
    "Rome",
    "Vincent van Gogh",
    "Wassily Kandinsky",
];
const questions = Array.from(document.querySelectorAll(".question-card"));
const directive = document.querySelector(".directive");
const boutonValider = document.getElementById("submit-quiz");
const resultat = document.getElementById("quiz-result");
const scoreFinal = document.getElementById("result-score");
const shareScoreButton = document.getElementById("share-score-button");
let dernierScore = 0;

function valider() {
    if (boutonValider.disabled) return;

    let score = 0;
    questions.forEach((question, index) => {
        const selection = question.querySelector("input:checked");
        const bonneReponse = selection && selection.value === bonnesReponses[index];
        if (bonneReponse) score += 1;
        question.style.borderColor = bonneReponse ? "#6ee7a8" : "#ff8585";
        question.style.backgroundColor = bonneReponse
            ? "rgba(36, 132, 82, 0.5)"
            : "rgba(143, 38, 48, 0.48)";
        question.querySelectorAll("input").forEach((input) => {
            input.disabled = true;
        });
    });

    boutonValider.disabled = true;
    dernierScore = score;
    directive.textContent = `${score}/5 bonnes réponses.`;
    scoreFinal.textContent = `${score} sur 5`;
    resultat.hidden = false;
}

shareScoreButton.addEventListener("click", function () {
    partagerScore({ nomJeu: "Quiz sur l'art", score: dernierScore, unite: "bonnes réponses sur 5", bouton: this });
});

document.getElementById("play-again").addEventListener("click", () => {
    questions.forEach((question) => {
        question.style.borderColor = "";
        question.style.backgroundColor = "";
        question.querySelectorAll("input").forEach((input, index) => {
            input.disabled = false;
            input.checked = index === 0;
        });
    });
    boutonValider.disabled = false;
    dernierScore = 0;
    directive.innerHTML = 'Clique sur <strong>Valider le quiz</strong> pour afficher ton résultat.';
    resultat.hidden = true;
});
