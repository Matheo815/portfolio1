function initialiserRobotSansArduino() {
  const curseur = document.querySelector("#robot-ecart");
  if (!curseur) return;

  const modele = document.querySelector("#robot-modele");
  const correction = document.querySelector("#robot-correction");
  const recentrer = document.querySelector("#robot-recentrer");
  const cotes = ["gauche", "droit"].map(cote => ({
    direction: cote === "droit" ? "droite" : cote,
    capteur: document.querySelector(`#robot-capteur-${cote}`),
    moteur: document.querySelector(`#robot-moteur-${cote}`),
  }));
  let intervalleRecentrage;

  function afficherEtat() {
    const ecart = curseur.valueAsNumber;
    modele.style.setProperty("--ecart-robot", `${ecart}px`);
    recentrer.disabled = ecart === 0 || intervalleRecentrage !== undefined;
    const direction = ecart === 0 ? null : ecart > 0 ? "gauche" : "droite";

    for (const cote of cotes) {
      if (!direction) {
        cote.capteur.textContent = "Aligné";
        cote.moteur.textContent = "Même vitesse";
      } else if (cote.direction === direction) {
        cote.capteur.textContent = "Ligne détectée";
        cote.moteur.textContent = "Plus lent";
      } else {
        cote.capteur.textContent = "Hors de la ligne";
        cote.moteur.textContent = "Plus rapide";
      }
    }

    correction.textContent = direction
      ? `Le robot tourne à ${direction} pour revenir au centre de la ligne.`
      : "Capteurs alignés. Le robot avance tout droit.";
  }

  function arreterRecentrage() {
    clearInterval(intervalleRecentrage);
    intervalleRecentrage = undefined;
  }

  curseur.addEventListener("input", () => {
    arreterRecentrage();
    afficherEtat();
  });
  recentrer.addEventListener("click", () => {
    if (recentrer.disabled) return;

    recentrer.disabled = true;
    intervalleRecentrage = setInterval(() => {
      const ecart = curseur.valueAsNumber;
      const prochainEcart = ecart - Math.sign(ecart);
      curseur.value = String(prochainEcart);
      if (prochainEcart === 0) arreterRecentrage();
      afficherEtat();
    }, 140);
  });
  window.addEventListener("pagehide", arreterRecentrage);
  afficherEtat();
}

initialiserRobotSansArduino();
