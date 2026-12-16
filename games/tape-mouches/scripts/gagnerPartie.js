function afficherWinner() {
  var partieGagnerMessage = document.getElementById("partieGagnerMessage");
  var partieGagnerResult = document.getElementById("partieGagnerResult");
  var reloadButtonGagner = document.getElementById("reloadButtonGagner");
  partieGagnerResult.textContent = `${maxMouches} / ${maxMouches} mouches écrasées`;
  MUSIQUE_JEU_AUDIO.pause();

  MUSIQUE_JEU_AUDIO.currentTime = 0;
  GAGNANT_AUDIO.play();
  mouches = [];
  partieGagnerMessage.style.display = "block"; // Afficher le message "Game Over"
  document.getElementById("share-score-win").style.display = "block";
  reloadButtonGagner.style.display = "block"; // Afficher le bouton "Rejouer"
}

document.getElementById("share-score-win").addEventListener("click", function () {
  partagerScore({
    nomJeu: "Tape-mouches",
    score: maxMouches,
    unite: `mouches sur ${maxMouches}`,
    bouton: this
  });
});

function rechargerPage() {
  location.reload();
}