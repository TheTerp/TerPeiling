// WOORDWOLK
// Stap 1: tel hoe vaak elk woord voorkomt.
// Stap 2: geef vaker genoemde woorden een groter formaat.
// Stap 3: zoek voor elk woord een vrije plek, vanaf het midden in een spiraal naar buiten.

function telWoorden(stemmen) {
  const aantallen = {};
  stemmen.forEach(function (woorden) {
    // Een Set haalt dubbele woorden van dezelfde persoon weg, zodat iedereen even zwaar telt.
    const uniek = new Set(woorden.map(woord => String(woord).trim().toLowerCase()));
    uniek.forEach(function (woord) {
      if (woord) aantallen["#" + woord] = (aantallen["#" + woord] || 0) + 1;
    });
  });
  // Het # hierboven voorkomt problemen met woorden die in JavaScript al iets betekenen.
  return Object.entries(aantallen)
    .map(([sleutel, aantal]) => ({ woord: sleutel.slice(1), aantal }))
    .sort((a, b) => b.aantal - a.aantal || a.woord.localeCompare(b.woord));
}

const meetlint = document.createElement("canvas").getContext("2d");

// Probeert alle woorden te plaatsen. Geeft null terug als het niet past.
function verdeelWoorden(woorden, breedte, hoogte, grootste) {
  const meeste = woorden[0].aantal;
  const geplaatst = [];

  for (const { woord, aantal } of woorden) {
    const formaat = Math.max(12, grootste * (0.35 + 0.65 * (aantal / meeste)));
    meetlint.font = "700 " + formaat + "px " + getComputedStyle(document.body).fontFamily;
    const b = meetlint.measureText(woord).width + formaat * 0.35;
    const h = formaat * 1.2;

    let plek = null;
    for (let hoek = 0; hoek < 400 && !plek; hoek += 0.15) {
      const afstand = hoek * 3;
      const x = breedte / 2 + Math.cos(hoek) * afstand * (breedte / hoogte) - b / 2;
      const y = hoogte / 2 + Math.sin(hoek) * afstand - h / 2;
      const binnenBeeld = x >= 0 && y >= 0 && x + b <= breedte && y + h <= hoogte;
      const botst = geplaatst.some(g => x < g.x + g.b && x + b > g.x && y < g.y + g.h && y + h > g.y);
      if (binnenBeeld && !botst) plek = { woord, aantal, formaat, x, y, b, h };
      if (afstand > hoogte) break;
    }
    if (!plek) return null;
    geplaatst.push(plek);
  }
  return geplaatst;
}

function tekenWoordwolk(vak, stemmen) {
  const woorden = telWoorden(stemmen).slice(0, 60);
  if (woorden.length === 0) {
    vak.replaceChildren();
    return;
  }

  // Begin groot en maak alles steeds iets kleiner tot het past.
  let grootste = Math.min(vak.clientHeight / 3, 130);
  let verdeling = null;
  while (!verdeling && grootste > 12) {
    verdeling = verdeelWoorden(woorden, vak.clientWidth, vak.clientHeight, grootste);
    grootste *= 0.88;
  }
  if (!verdeling) return;

  // Hergebruik woorden die er al staan, zodat ze soepel naar hun nieuwe plek schuiven.
  const bestaand = new Map([...vak.children].map(element => [element.dataset.woord, element]));
  const meeste = woorden[0].aantal;
  verdeling.forEach(function (plek) {
    let element = bestaand.get(plek.woord);
    bestaand.delete(plek.woord);
    if (!element) {
      element = maak("span", { className: "wolkwoord" }, plek.woord);
      element.dataset.woord = plek.woord;
      vak.append(element);
    }
    element.title = plek.woord + ": " + plek.aantal + " keer";
    element.style.left = plek.x + "px";
    element.style.top = plek.y + "px";
    element.style.width = plek.b + "px";
    element.style.lineHeight = plek.h + "px";
    element.style.fontSize = plek.formaat + "px";
    element.classList.toggle("veel", meeste > 1 && plek.aantal === meeste);
  });
  bestaand.forEach(element => element.remove());
}
