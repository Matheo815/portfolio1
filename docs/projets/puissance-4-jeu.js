function initialiserPuissance4() {
  const jeu = document.querySelector("#puissance4-jeu");
  if (!jeu) return;

  const grille = jeu.querySelector("#jeu-grille");
  const etat = jeu.querySelector("#jeu-etat");
  const rejouer = jeu.querySelector("#jeu-rejouer");
  const boutons = [...jeu.querySelectorAll(".jeu-colonne")];
  const nombreLignes = 6;
  const nombreColonnes = 7;
  const directions = [[0, 1], [1, 0], [1, 1], [1, -1]];
  const plateau = Array.from({ length: nombreLignes }, () => Array(nombreColonnes).fill(null));
  const cases = Array.from({ length: nombreLignes * nombreColonnes }, (_, index) => {
    const element = document.createElement("span");
    element.className = "jeu-case";
    element.dataset.colonne = String(index % nombreColonnes);
    element.setAttribute("aria-hidden", "true");
    return element;
  });
  grille.replaceChildren(...cases);

  let joueur = "rouge";
  let coupsJoues = 0;
  let partieTerminee = false;

  function annoncerTour() {
    etat.textContent = `Au tour du joueur ${joueur}.`;
  }

  function actualiserColonnes() {
    jeu.dataset.tour = joueur;
    for (const bouton of boutons) {
      const colonne = Number(bouton.dataset.colonne);
      const occupants = plateau.map(ligne => ligne[colonne]).filter(Boolean).reverse();
      const placesLibres = nombreLignes - occupants.length;
      const description = occupants.length
        ? `Pions de bas en haut, ${occupants.join(", ")}.`
        : "Colonne vide.";
      bouton.setAttribute("aria-label", `Colonne ${colonne}. ${description}`);
      bouton.setAttribute("aria-disabled", String(partieTerminee || placesLibres === 0));
    }
  }

  function trouverAlignements(ligne, colonne) {
    const gagnantes = new Set();
    for (const [directionLigne, directionColonne] of directions) {
      const alignement = [ligne * nombreColonnes + colonne];
      for (const sens of [-1, 1]) {
        const pasLigne = directionLigne * sens;
        const pasColonne = directionColonne * sens;
        let ligneVoisine = ligne + pasLigne;
        let colonneVoisine = colonne + pasColonne;
        while (plateau[ligneVoisine]?.[colonneVoisine] === joueur) {
          alignement.push(ligneVoisine * nombreColonnes + colonneVoisine);
          ligneVoisine += pasLigne;
          colonneVoisine += pasColonne;
        }
      }
      if (alignement.length >= 4) {
        for (const index of alignement) gagnantes.add(index);
      }
    }
    return gagnantes;
  }

  function jouer(colonne) {
    if (partieTerminee) return;

    const ligne = plateau.findLastIndex(rang => rang[colonne] === null);
    if (ligne === -1) {
      etat.textContent = `La colonne ${colonne} est pleine. Au tour du joueur ${joueur}.`;
      return;
    }

    plateau[ligne][colonne] = joueur;
    cases[ligne * nombreColonnes + colonne].dataset.pion = joueur;
    coupsJoues += 1;
    const gagnantes = trouverAlignements(ligne, colonne);

    if (gagnantes.size > 0) {
      partieTerminee = true;
      for (const index of gagnantes) cases[index].classList.add("jeu-gagnant");
      etat.textContent = `Victoire du joueur ${joueur}.`;
    } else if (coupsJoues === cases.length) {
      partieTerminee = true;
      etat.textContent = "Match nul. La grille est pleine.";
    } else {
      joueur = joueur === "rouge" ? "jaune" : "rouge";
      annoncerTour();
    }
    actualiserColonnes();
  }

  function nouvellePartie() {
    joueur = "rouge";
    coupsJoues = 0;
    partieTerminee = false;
    for (const ligne of plateau) ligne.fill(null);
    for (const element of cases) {
      delete element.dataset.pion;
      element.classList.remove("jeu-gagnant");
    }
    actualiserColonnes();
    annoncerTour();
  }

  for (const bouton of boutons) {
    bouton.addEventListener("click", () => jouer(Number(bouton.dataset.colonne)));
  }
  grille.addEventListener("click", evenement => {
    const element = evenement.target.closest(".jeu-case");
    if (element) jouer(Number(element.dataset.colonne));
  });
  rejouer.addEventListener("click", nouvellePartie);
  nouvellePartie();
}

initialiserPuissance4();
