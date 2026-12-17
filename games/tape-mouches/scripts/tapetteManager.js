let tapetteX;
let tapetteY;
let clicX;
let clicY;
var marge;
function sonGrandeTapette(){
  if(powerUpTapette){ 
    POWER_UP_TAPETTE_AUDIO.play()
  }

}
function getCanvasCoords(e) {
  const rect = CANVAS.getBoundingClientRect();
  const scaleX = rect.width ? CANVAS.width / rect.width : 1;
  const scaleY = rect.height ? CANVAS.height / rect.height : 1;
  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top) * scaleY
  };
}

function moveTapette(e) {
  const pos = getCanvasCoords(e);
  tapetteX = pos.x - LARGEUR_TAPETTE / 2;
  tapetteY = pos.y - HAUTEUR_TAPETTE + HAUTEUR_TAPETTE_OFFSET;
}

function gererClic(event) {
  if (event.cancelable) event.preventDefault();
  const pos = getCanvasCoords(event);
  clicX = pos.x;
  clicY = pos.y;
  tapetteX = clicX - LARGEUR_TAPETTE / 2;
  tapetteY = clicY - HAUTEUR_TAPETTE + HAUTEUR_TAPETTE_OFFSET;

  // Zone de tolérance légèrement plus confortable sur tactile
  const toleranceTactile = event.pointerType === "touch" ? 14 : 0;

  for (let i = 0; i < mouches.length; i++) {
    const mouche = mouches[i];
    if (mouche.ecraser) continue;
    const bonus = powerUpTapette ? 30 : 0;
    const pad = bonus + toleranceTactile;
    if (clicX >= mouche.x - pad && clicX <= mouche.x + LARGEUR_MOUCHE + pad &&
        clicY >= mouche.y - pad && clicY <= mouche.y + HAUTEUR_MOUCHE + pad) {
      mouche.ecraser = true;
      TAPE_MOUCHE_AUDIO.currentTime = 0;
      TAPE_MOUCHE_AUDIO.play().catch(() => {});
      return;
    }
  }
}

