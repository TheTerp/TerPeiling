// BEHEERSCHERM (beheer.html): hier maak en beheer je de vragen.

let vragen = [];
let actieveId = null;
let bewerkId = null;   // id van de vraag die je wijzigt, of null bij een nieuwe vraag
let gestart = false;

// ---------- De lijst met vragen ----------

function tekenLijst() {
  const lijst = zoek("#lijst");
  lijst.replaceChildren();

  if (vragen.length === 0) {
    lijst.append(maak("p", { className: "uitleg" }, "Er zijn nog geen vragen. Maak hiernaast je eerste vraag."));
  }

  vragen.forEach(function (vraag, plek) {
    const isActief = vraag.id === actieveId;
    lijst.append(maak("article", { className: isActief ? "vraag actief" : "vraag" },
      maak("p", { className: "soort" }, SOORTEN[vraag.soort] + (isActief ? " · nu open" : "")),
      maak("h3", {}, vraag.tekst),
      maak("div", { className: "knoppen" },
        maak("button", { className: "knop", onclick: () => doe(opslag.zetActief(isActief ? null : vraag.id)) }, isActief ? "Sluiten" : "Openzetten"),
        maak("button", { className: "knop", onclick: () => beginBewerken(vraag) }, "Wijzigen"),
        maak("button", { className: "knop", onclick: () => wis(vraag) }, "Stemmen wissen"),
        maak("button", { className: "knop", onclick: () => verwijder(vraag) }, "Verwijderen"),
        maak("button", { className: "knop", disabled: plek === 0, ariaLabel: "Omhoog", onclick: () => wissel(plek, plek - 1) }, "↑"),
        maak("button", { className: "knop", disabled: plek === vragen.length - 1, ariaLabel: "Omlaag", onclick: () => wissel(plek, plek + 1) }, "↓")
      )
    ));
  });
}

function wis(vraag) {
  if (confirm("Alle stemmen op deze vraag wissen?")) doe(opslag.wisStemmen(vraag.id));
}

function verwijder(vraag) {
  if (!confirm("Deze vraag en alle stemmen erop verwijderen?")) return;
  if (bewerkId === vraag.id) leegFormulier();
  doe(opslag.verwijderVraag(vraag.id));
}

// Verwisselt twee vragen van plek.
function wissel(plekA, plekB) {
  const a = vragen[plekA];
  const b = vragen[plekB];
  doe(Promise.all([
    opslag.bewaarVraag({ ...a, volgorde: b.volgorde }),
    opslag.bewaarVraag({ ...b, volgorde: a.volgorde })
  ]));
}

// Wacht tot opslaan klaar is en meldt het als er iets misgaat.
async function doe(belofte) {
  try {
    await belofte;
    zoek("#melding").textContent = "";
    return true;
  } catch (fout) {
    zoek("#melding").textContent = "Opslaan is niet gelukt: " + fout.message;
    return false;
  }
}

// ---------- Het formulier ----------

function toonPassendeVelden() {
  const soort = zoek("#soort").value;
  zoek("#keuze-velden").hidden = soort !== "keuze";
  zoek("#schaal-velden").hidden = soort !== "schaal";
}

function beginBewerken(vraag) {
  bewerkId = vraag.id;
  zoek("#formulier-titel").textContent = "Vraag wijzigen";
  zoek("#soort").value = vraag.soort;
  zoek("#tekst").value = vraag.tekst;
  zoek("#opties").value = (vraag.opties || []).join("\n");
  zoek("#links").value = vraag.links || "";
  zoek("#rechts").value = vraag.rechts || "";
  zoek("#annuleren").hidden = false;
  zoek("#wis-waarschuwing").hidden = false;
  toonPassendeVelden();
  zoek("#tekst").focus();
}

function leegFormulier() {
  bewerkId = null;
  zoek("#formulier").reset();
  zoek("#formulier-titel").textContent = "Nieuwe vraag";
  zoek("#annuleren").hidden = true;
  zoek("#wis-waarschuwing").hidden = true;
  toonPassendeVelden();
}

async function slaOp(gebeurtenis) {
  gebeurtenis.preventDefault();
  const oud = vragen.find(vraag => vraag.id === bewerkId);
  const laatste = vragen[vragen.length - 1];

  const nieuw = {
    id: oud ? oud.id : "v" + Date.now(),
    volgorde: oud ? oud.volgorde : (laatste ? laatste.volgorde + 1 : 1),
    soort: zoek("#soort").value,
    tekst: zoek("#tekst").value.trim()
  };
  if (nieuw.tekst === "") {
    zoek("#melding").textContent = "Vul eerst de vraag in.";
    return;
  }
  if (nieuw.soort === "keuze") {
    // Elke regel in het tekstvak is een optie. Lege regels slaan we over.
    nieuw.opties = zoek("#opties").value.split("\n").map(regel => regel.trim()).filter(regel => regel !== "");
    if (nieuw.opties.length < 2 || nieuw.opties.length > 8) {
      zoek("#melding").textContent = "Vul 2 tot 8 opties in, elke optie op een eigen regel.";
      return;
    }
  }
  if (nieuw.soort === "schaal") {
    nieuw.links = zoek("#links").value.trim();
    nieuw.rechts = zoek("#rechts").value.trim();
  }

  // Oude stemmen kloppen niet meer als de soort of de opties veranderen.
  const andereAntwoorden = oud &&
    (oud.soort !== nieuw.soort || JSON.stringify(oud.opties) !== JSON.stringify(nieuw.opties));

  if (andereAntwoorden && !await doe(opslag.wisStemmen(nieuw.id))) return;
  if (await doe(opslag.bewaarVraag(nieuw))) leegFormulier();
}

// ---------- Inloggen ----------

function toonToegang(status) {
  zoek("#inlog").hidden = status.beheerder;
  zoek("#beheer").hidden = !status.beheerder;
  zoek("#uitloggen").hidden = opslag.isDemo || !status.id;
  if (!status.beheerder && status.id) {
    zoek("#inlog-melding").textContent =
      "Je bent ingelogd, maar nog geen beheerder. Zet deze code in Firebase onder \"beheerders\": " + status.id;
  }
  if (status.beheerder && !gestart) {
    gestart = true;
    opslag.luisterVragen(function (nieuw) { vragen = nieuw; tekenLijst(); });
    opslag.luisterActief(function (vraag) { actieveId = vraag ? vraag.id : null; tekenLijst(); });
  }
}

// Wat er mis kan gaan bij het inloggen, met de foutcodes die Firebase gebruikt.
const INLOGFOUTEN = {
  "auth/popup-closed-by-user": "Het inlogvenster is gesloten voordat je klaar was.",
  "auth/popup-blocked": "Je browser hield het inlogvenster tegen. Sta pop-ups toe voor deze site.",
  "auth/unauthorized-domain": "Zet dit adres in Firebase bij Authorized domains: " + location.hostname,
  "auth/operation-not-allowed": "Zet Google aan in Firebase bij Authentication > Sign-in method."
};

zoek("#inloggen").onclick = async function () {
  zoek("#inlog-melding").textContent = "";
  try {
    await opslag.inloggen();
  } catch (fout) {
    zoek("#inlog-melding").textContent = INLOGFOUTEN[fout.code] || "Inloggen is niet gelukt: " + fout.message;
  }
};
zoek("#uitloggen").onclick = async function () {
  await opslag.uitloggen();
  location.reload();
};

// ---------- Start ----------

Object.entries(SOORTEN).forEach(([sleutel, naam]) => zoek("#soort").append(maak("option", { value: sleutel }, naam)));
zoek("#soort").onchange = toonPassendeVelden;
zoek("#formulier").onsubmit = slaOp;
zoek("#annuleren").onclick = leegFormulier;
zoek("#naam").textContent = INSTELLINGEN.naam;
toonDemoLabel();
toonPassendeVelden();
opslag.luisterBeheerder(toonToegang);
