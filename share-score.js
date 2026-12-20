/**
 * Partage le score d'un jeu avec repli automatique vers le presse-papiers.
 * @param {Object} options - { nomJeu, score, unite, url, bouton }
 */
async function partagerScore({
  nomJeu = document.title,
  score = 0,
  unite = "points",
  url = window.location.href,
  bouton = null
} = {}) {
  const texte = `🎮 J'ai fait ${score} ${unite} sur ${nomJeu} ! Peux-tu me battre ? 👉 ${url}`;

  const suivrePartage = (methode) => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: "share_score",
      game_name: nomJeu,
      score: String(score),
      share_method: methode
    });
  };

  // 1. Partage natif (Mobile / navigateurs compatibles)
  if (navigator.share) {
    try {
      await navigator.share({
        title: nomJeu,
        text: texte,
        url: url
      });
      suivrePartage("native_share");
      return;
    } catch (err) {
      // Si l'utilisateur annule le menu de partage, on ne fait rien
      if (err.name === "AbortError") return;
    }
  }

  // 2. Repli sur ordinateur : copie dans le presse-papiers
  try {
    await navigator.clipboard.writeText(texte);
    suivrePartage("clipboard");
    afficherConfirmation(bouton);
  } catch (err) {
    // Secours ultime pour anciens navigateurs ou contextes non-HTTPS
    prompt("Copie ton score pour défier tes amis :", texte);
  }
}

function afficherConfirmation(bouton) {
  if (!bouton) return;
  const texteOriginal = bouton.textContent;
  bouton.textContent = "✅ Score copié !";
  bouton.disabled = true;

  setTimeout(() => {
    bouton.textContent = texteOriginal;
    bouton.disabled = false;
  }, 2000);
}