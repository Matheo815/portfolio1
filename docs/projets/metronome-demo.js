function initialiserMetronome() {
  const tempo = document.querySelector("#metronome-tempo");
  if (!tempo) return;

  const valeur = document.querySelector("#metronome-valeur");
  const periode = document.querySelector("#metronome-periode");
  const lancer = document.querySelector("#metronome-lancer");
  const pulsation = document.querySelector("#metronome-pulsation");
  const etat = document.querySelector("#metronome-etat");
  const son = document.querySelector("#metronome-son");
  const formatPeriode = new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const messageActif = "Métronome en marche.";
  const messageSansAudio = "Le son est indisponible. Le métronome reste visuel.";

  let actif = false;
  let timerPulsation;
  let timerVisuel;
  let dernierePulsation = null;
  let audio;
  let oscillateurActif;
  let demandeAudio = 0;

  function intervalle() {
    return 60_000 / tempo.valueAsNumber;
  }

  function afficherTempo() {
    valeur.textContent = `${tempo.valueAsNumber} BPM`;
    periode.textContent = `${formatPeriode.format(intervalle() / 1000)} s`;
  }

  async function activerSon() {
    const demande = ++demandeAudio;
    const ContexteAudio = window.AudioContext || window.webkitAudioContext;
    if (!ContexteAudio) {
      etat.textContent = messageSansAudio;
      return;
    }

    try {
      audio ??= new ContexteAudio();
      if (audio.state !== "running") await audio.resume();
      if (demande === demandeAudio && etat.textContent === messageSansAudio) {
        etat.textContent = messageActif;
      }
    } catch {
      if (demande === demandeAudio) etat.textContent = messageSansAudio;
    }
  }

  function jouerClic() {
    if (!son.checked || audio?.state !== "running") return;

    const oscillateur = audio.createOscillator();
    const volume = audio.createGain();
    const debut = audio.currentTime;
    const fin = debut + 0.06;
    oscillateur.type = "triangle";
    oscillateur.frequency.value = 980;
    volume.gain.setValueAtTime(0.0001, debut);
    volume.gain.exponentialRampToValueAtTime(0.15, debut + 0.003);
    volume.gain.exponentialRampToValueAtTime(0.0001, fin);
    oscillateur.connect(volume);
    volume.connect(audio.destination);
    oscillateur.addEventListener("ended", () => {
      oscillateur.disconnect();
      volume.disconnect();
      if (oscillateurActif === oscillateur) oscillateurActif = undefined;
    }, { once: true });
    oscillateur.start(debut);
    oscillateur.stop(fin);
    oscillateurActif = oscillateur;
  }

  function couperSon() {
    demandeAudio += 1;
    oscillateurActif?.stop();
    oscillateurActif = undefined;
  }

  function planifier(cible) {
    clearTimeout(timerPulsation);
    timerPulsation = setTimeout(() => {
      if (!actif) return;

      const maintenant = performance.now();
      const duree = intervalle();
      // Repartir de l’heure réelle après un retard important, sans rattraper les pulsations.
      dernierePulsation = maintenant - cible > duree / 2 ? maintenant : cible;
      pulsation.classList.add("is-beat");
      clearTimeout(timerVisuel);
      timerVisuel = setTimeout(() => pulsation.classList.remove("is-beat"), 105);
      jouerClic();
      planifier(dernierePulsation + duree);
    }, Math.max(0, cible - performance.now()));
  }

  function demarrer() {
    actif = true;
    lancer.textContent = "Arrêter";
    etat.textContent = messageActif;
    if (son.checked) activerSon();
    planifier(performance.now());
  }

  function arreter() {
    actif = false;
    dernierePulsation = null;
    clearTimeout(timerPulsation);
    clearTimeout(timerVisuel);
    couperSon();
    pulsation.classList.remove("is-beat");
    lancer.textContent = "Démarrer";
    etat.textContent = "Métronome arrêté.";
  }

  tempo.addEventListener("input", () => {
    afficherTempo();
    if (actif && dernierePulsation !== null) planifier(dernierePulsation + intervalle());
  });
  lancer.addEventListener("click", () => {
    if (actif) arreter();
    else demarrer();
  });
  son.addEventListener("change", () => {
    if (!actif) return;
    if (son.checked) {
      activerSon();
    } else {
      couperSon();
      if (etat.textContent === messageSansAudio) etat.textContent = messageActif;
    }
  });
  window.addEventListener("pagehide", () => {
    if (actif) arreter();
  });
  afficherTempo();
}

initialiserMetronome();
