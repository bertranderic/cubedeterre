function afficherGameOver() {
  var gameOverMessage = document.getElementById("gameOverMessage");
  var gameOverResult = document.getElementById("gameOverResult");
  var reloadButton = document.getElementById("reloadButton");
  gameOverResult.textContent = `Score : ${mouchesEcrasees.length} / ${maxMouches} mouches écrasées`;
  mouches = [];
  gameOverMessage.style.display = "block"; // Afficher le message "Game Over"
  document.getElementById("share-score-game-over").style.display = "block";
  reloadButton.style.display = "block"; // Afficher le bouton "Rejouer"
}

document.getElementById("share-score-game-over").addEventListener("click", function () {
  partagerScore({
    nomJeu: "Tape-mouches",
    score: mouchesEcrasees.length,
    unite: `mouches sur ${maxMouches}`,
    bouton: this
  });
});

function rechargerPage() {
  location.reload();
}


