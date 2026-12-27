// HULPJES die op alle schermen gebruikt worden.

// De vier soorten vragen. De sleutel (links) wordt opgeslagen, de tekst (rechts) zie je op het scherm.
const SOORTEN = {
  woordwolk: "Woordwolk",
  keuze: "Meerkeuze",
  schaal: "Schaal van 1 tot 5",
  open: "Open antwoord"
};

// Zoekt een onderdeel op de pagina, bijvoorbeeld zoek("#vraag").
function zoek(naam) {
  return document.querySelector(naam);
}

// Maakt een nieuw stukje pagina, bijvoorbeeld:
//   maak("button", { className: "knop", onclick: opslaan }, "Opslaan")
// Tekst gaat er altijd als gewone tekst in. Zo kan niemand via een antwoord code op je scherm zetten.
function maak(soort, eigenschappen, ...inhoud) {
  const element = document.createElement(soort);
  Object.assign(element, eigenschappen);
  element.append(...inhoud);
  return element;
}

// Het adres van het stemscherm: dezelfde map als deze pagina, maar dan index.html.
function stemAdres() {
  return new URL("index.html", location.href).href;
}

// Laat het label "Demomodus" zien als er nog geen database is ingesteld.
function toonDemoLabel() {
  document.querySelectorAll(".demo-label").forEach(function (label) {
    label.hidden = !opslag.isDemo;
  });
}
