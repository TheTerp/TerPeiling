// STEMSCHERM (index.html): dit zien de deelnemers op hun telefoon.

let vraag = null;          // de vraag die nu actief is
let mijnStem = null;       // wat ik al heb geantwoord, of null
let aanpassen = false;     // ben ik een eerder antwoord aan het veranderen?
let stopMijnStem = () => {};

function teken() {
  const scherm = zoek("#scherm");
  scherm.replaceChildren();

  if (!vraag) {
    scherm.append(
      maak("h1", {}, "Je bent erbij"),
      maak("p", { className: "uitleg" }, "Zodra er een vraag open staat, verschijnt die hier vanzelf.")
    );
    return;
  }

  scherm.append(maak("h1", {}, vraag.tekst));

  if (mijnStem && !aanpassen) {
    scherm.append(
      maak("p", { className: "bedankt" }, "Je antwoord is verstuurd."),
      maak("p", { className: "mijn-antwoord" }, mijnStem.map(leesbaar).join(", ")),
      maak("button", { className: "knop", onclick: () => { aanpassen = true; teken(); } }, "Antwoord aanpassen")
    );
    return;
  }

  // Elke soort vraag heeft een eigen invulformulier.
  if (vraag.soort === "keuze") tekenKeuze(scherm);
  if (vraag.soort === "schaal") tekenSchaal(scherm);
  if (vraag.soort === "woordwolk") tekenTekstvelden(scherm, 3, 25);
  if (vraag.soort === "open") tekenTekstvelden(scherm, 1, 200);
  scherm.append(maak("p", { id: "fout", className: "fout" }));
}

// Bij meerkeuze bewaren we het nummer van de optie. Hier maken we er weer tekst van.
function leesbaar(antwoord) {
  return vraag.soort === "keuze" ? vraag.opties[antwoord] || "" : String(antwoord);
}

function tekenKeuze(scherm) {
  const lijst = maak("div", { className: "keuzes" });
  vraag.opties.forEach(function (optie, nummer) {
    lijst.append(maak("button", { className: "keuze", onclick: () => verstuur([nummer]) }, optie));
  });
  scherm.append(lijst);
}

function tekenSchaal(scherm) {
  const rij = maak("div", { className: "schaal" });
  for (let cijfer = 1; cijfer <= 5; cijfer++) {
    rij.append(maak("button", { className: "keuze", onclick: () => verstuur([cijfer]) }, String(cijfer)));
  }
  scherm.append(rij, maak("div", { className: "schaal-uitleg" },
    maak("span", {}, "1: " + (vraag.links || "laag")),
    maak("span", {}, "5: " + (vraag.rechts || "hoog"))
  ));
}

function tekenTekstvelden(scherm, aantal, maximum) {
  const formulier = maak("form", { className: "formulier" });
  const velden = [];
  for (let nummer = 0; nummer < aantal; nummer++) {
    const veld = maak(aantal === 1 ? "textarea" : "input", {
      maxLength: maximum,
      value: (mijnStem && mijnStem[nummer]) || "",
      ariaLabel: aantal === 1 ? "Je antwoord" : "Woord " + (nummer + 1),
      placeholder: aantal === 1 ? "Typ je antwoord" : "Woord " + (nummer + 1) + (nummer > 0 ? " (hoeft niet)" : "")
    });
    velden.push(veld);
    formulier.append(veld);
  }
  formulier.append(maak("button", { className: "knop hoofdknop" }, "Versturen"));
  formulier.onsubmit = function (gebeurtenis) {
    gebeurtenis.preventDefault(); // anders laadt de browser de pagina opnieuw
    const antwoorden = velden.map(veld => veld.value.trim()).filter(tekst => tekst !== "");
    if (antwoorden.length === 0) {
      zoek("#fout").textContent = "Vul eerst iets in.";
      return;
    }
    verstuur(antwoorden);
  };
  scherm.append(formulier);
}

async function verstuur(antwoorden) {
  try {
    await opslag.stem(vraag.id, antwoorden);
    aanpassen = false;
    teken();
  } catch (fout) {
    const melding = zoek("#fout");
    if (melding) melding.textContent = "Versturen is niet gelukt. Probeer het nog een keer.";
  }
}

function nieuweVraag(nieuw) {
  stopMijnStem();
  stopMijnStem = () => {};
  vraag = nieuw;
  mijnStem = null;
  aanpassen = false;
  teken();
  if (vraag) {
    stopMijnStem = opslag.luisterMijnStem(vraag.id, function (stem) {
      // Niets veranderd? Dan niet opnieuw tekenen, want dat zou getypte tekst wissen.
      if (JSON.stringify(stem) === JSON.stringify(mijnStem)) return;
      mijnStem = stem;
      teken();
    });
  }
}

toonDemoLabel();
zoek("#naam").textContent = INSTELLINGEN.naam;
opslag.meedoen()
  .then(() => opslag.luisterActief(nieuweVraag))
  .catch(function () {
    zoek("#scherm").replaceChildren(maak("h1", {}, "Verbinden is niet gelukt"),
      maak("p", { className: "uitleg" }, "Controleer je internet en laad de pagina opnieuw."));
  });
