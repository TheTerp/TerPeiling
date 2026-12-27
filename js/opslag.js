// Kiest waar alles bewaard wordt: in Firebase als dat is ingesteld, en anders in de demo.
// De schermen gebruiken alleen "opslag" en hoeven niet te weten welke van de twee het is.

function opVolgorde(vragen) {
  return Object.values(vragen).sort((a, b) => a.volgorde - b.volgorde);
}

const opslag = INSTELLINGEN.firebase
  ? maakFirebaseOpslag(INSTELLINGEN.firebase)
  : maakDemoOpslag();
