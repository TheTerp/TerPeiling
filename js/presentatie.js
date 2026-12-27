// PRESENTATIESCHERM (presentatie.html): dit zet je op het grote scherm.

let vragen = [];
let vraag = null;
let stemmen = [];
let verborgen = false;
let gestart = false;
let stopStemmen = () => {};

function teken() {
  document.body.classList.toggle("wachten", !vraag);
  zoek("#vraag").textContent = vraag ? vraag.tekst : "Doe mee met je telefoon";
  zoek("#aantal").textContent = !vraag ? "" : stemmen.length === 1 ? "1 deelnemer heeft geantwoord" : stemmen.length + " deelnemers hebben geantwoord";
  zoek("#verberg").textContent = verborgen ? "Uitslag tonen" : "Uitslag verbergen";
  zoek("#verberg").disabled = !vraag;
  zoek("#sluit").disabled = !vraag;

  const plek = vraag ? vragen.findIndex(v => v.id === vraag.id) : -1;
  zoek("#vorige").disabled = plek <= 0;
  zoek("#volgende").disabled = plek >= vragen.length - 1;
  zoek("#volgende").textContent = vraag ? "Volgende" : "Start met vraag 1";

  tekenUitslag();
}

function tekenUitslag() {
  const vak = zoek("#uitslag");
  const soort = vraag && !verborgen && stemmen.length > 0 ? vraag.soort : "leeg";

  // De woordwolk schuift bestaande woorden, dus die maken we niet eerst leeg.
  if (soort !== "woordwolk" || vak.className !== "uitslag-woordwolk") vak.replaceChildren();
  vak.className = "uitslag-" + soort;

  if (soort === "leeg" && vraag) {
    vak.append(maak("p", {}, verborgen ? "De uitslag is nog verborgen." : "Nog geen antwoorden."));
  }
  if (soort === "woordwolk") tekenWoordwolk(vak, stemmen);
  if (soort === "keuze") tekenKeuze(vak);
  if (soort === "schaal") tekenSchaal(vak);
  if (soort === "open") {
    stemmen.forEach(stem => vak.append(maak("p", { className: "kaartje" }, String(stem[0]))));
  }
}

function tekenKeuze(vak) {
  vraag.opties.forEach(function (optie, nummer) {
    const aantal = stemmen.filter(stem => stem[0] === nummer).length;
    const procent = Math.round((aantal / stemmen.length) * 100);
    const balk = maak("div", { className: "balk" });
    balk.style.width = procent + "%";
    vak.append(maak("div", { className: "keuzerij", title: optie + ": " + aantal + " van " + stemmen.length },
      maak("span", { className: "optie" }, optie),
      maak("div", { className: "baan" }, balk),
      maak("span", { className: "getal" }, aantal + " (" + procent + "%)")
    ));
  });
}

function tekenSchaal(vak) {
  const cijfers = stemmen.map(stem => stem[0]).filter(cijfer => cijfer >= 1 && cijfer <= 5);
  if (cijfers.length === 0) return;
  const gemiddelde = cijfers.reduce((som, cijfer) => som + cijfer, 0) / cijfers.length;
  const aantallen = [1, 2, 3, 4, 5].map(cijfer => cijfers.filter(c => c === cijfer).length);
  const meeste = Math.max(...aantallen);

  const kolommen = maak("div", { className: "kolommen" });
  aantallen.forEach(function (aantal, nummer) {
    const staaf = maak("div", { className: "staaf" });
    staaf.style.height = (aantal / meeste) * 100 + "%";
    kolommen.append(maak("div", { className: "kolom", title: "Cijfer " + (nummer + 1) + ": " + aantal + " keer" },
      maak("div", { className: "ruimte" }, maak("span", { className: "getal" }, String(aantal)), staaf),
      maak("strong", {}, String(nummer + 1))
    ));
  });

  vak.append(
    maak("div", { className: "gemiddelde" },
      maak("strong", {}, gemiddelde.toLocaleString("nl-NL", { minimumFractionDigits: 1, maximumFractionDigits: 1 })),
      maak("span", {}, "gemiddeld")),
    maak("div", { className: "verdeling" }, kolommen,
      maak("div", { className: "schaal-uitleg" },
        maak("span", {}, vraag.links || "laag"),
        maak("span", {}, vraag.rechts || "hoog")))
  );
}

// ---------- Bediening ----------

function gaNaar(verschuiving) {
  const plek = vraag ? vragen.findIndex(v => v.id === vraag.id) : -1;
  const doel = vragen[plek + verschuiving];
  if (doel) opslag.zetActief(doel.id);
}

zoek("#vorige").onclick = () => gaNaar(-1);
zoek("#volgende").onclick = () => gaNaar(1);
zoek("#sluit").onclick = () => opslag.zetActief(null);
zoek("#verberg").onclick = () => { verborgen = !verborgen; teken(); };
zoek("#volscherm").onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
window.addEventListener("keydown", function (toets) {
  if (!gestart) return;
  if (toets.key === "ArrowLeft") gaNaar(-1);
  if (toets.key === "ArrowRight") gaNaar(1);
});
window.addEventListener("resize", teken);

function nieuweVraag(nieuw) {
  stopStemmen();
  stopStemmen = () => {};
  vraag = nieuw;
  stemmen = [];
  teken();
  if (vraag) {
    stopStemmen = opslag.luisterStemmen(vraag.id, function (nieuweStemmen) {
      stemmen = nieuweStemmen;
      teken();
    });
  }
}

function tekenQrCode() {
  const code = qrcode(0, "M"); // 0 = kies zelf het formaat, M = blijft leesbaar bij wat schade
  code.addData(stemAdres());
  code.make();
  zoek("#qr").innerHTML = code.createSvgTag({ scalable: true, margin: 2 });
  zoek("#adres").textContent = stemAdres().replace(/^https?:\/\//, "").replace(/index\.html$/, "");
  zoek("#adres").href = stemAdres();
  if (opslag.isDemo) zoek("#adres").textContent = "Open het stemscherm in een nieuw tabblad";
  zoek("#qr").hidden = opslag.isDemo; // in de demo kan een telefoon toch niet meedoen
}

toonDemoLabel();
opslag.luisterBeheerder(function (status) {
  zoek("#geen-toegang").hidden = status.beheerder;
  zoek("#podium").hidden = !status.beheerder;
  if (status.beheerder && !gestart) {
    gestart = true;
    tekenQrCode();
    opslag.luisterVragen(function (nieuw) { vragen = nieuw; teken(); });
    opslag.luisterActief(nieuweVraag);
  }
});
