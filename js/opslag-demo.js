// OPSLAG IN DEMOMODUS
// Bewaart alles in localStorage: een klein opslagplekje in je eigen browser.
// Andere tabbladen in dezelfde browser zien de wijzigingen meteen.

function maakDemoOpslag() {
  const SLEUTEL = "stemtool-demo";
  const luisteraars = [];

  // In de demo is elk tabblad een andere deelnemer, zodat je zelf meerdere keren kunt stemmen.
  let mijnId = sessionStorage.getItem("stemtool-deelnemer");
  if (!mijnId) {
    mijnId = "demo-" + Math.random().toString(36).slice(2);
    sessionStorage.setItem("stemtool-deelnemer", mijnId);
  }

  function lees() {
    const tekst = localStorage.getItem(SLEUTEL);
    return tekst ? JSON.parse(tekst) : { vragen: voorbeeldVragen(), actief: null, stemmen: {} };
  }

  function wijzig(aanpassing) {
    const gegevens = lees();
    aanpassing(gegevens);
    localStorage.setItem(SLEUTEL, JSON.stringify(gegevens));
    vertelIedereen();
  }

  // Een luisteraar kiest een deel van de gegevens en krijgt alleen bericht als dat deel verandert.
  function luister(kies, bijWijziging) {
    const luisteraar = { kies, bijWijziging, vorige: undefined };
    luisteraars.push(luisteraar);
    vertel(luisteraar);
    return function stop() {
      const plek = luisteraars.indexOf(luisteraar);
      if (plek >= 0) luisteraars.splice(plek, 1);
    };
  }

  function vertel(luisteraar) {
    const waarde = luisteraar.kies(lees());
    const alsTekst = JSON.stringify(waarde);
    if (alsTekst === luisteraar.vorige) return;
    luisteraar.vorige = alsTekst;
    luisteraar.bijWijziging(waarde);
  }

  function vertelIedereen() {
    [...luisteraars].forEach(vertel);
  }

  // De browser stuurt dit seintje als een ander tabblad iets heeft opgeslagen.
  window.addEventListener("storage", vertelIedereen);

  return {
    isDemo: true,

    // In de demo hoef je niet in te loggen.
    meedoen: async function () {},
    luisterBeheerder: function (bijWijziging) { bijWijziging({ beheerder: true }); },
    inloggen: async function () {},
    uitloggen: async function () {},

    luisterVragen: function (bijWijziging) {
      return luister(g => opVolgorde(g.vragen), bijWijziging);
    },
    bewaarVraag: async function (vraag) {
      wijzig(g => { g.vragen[vraag.id] = vraag; });
    },
    verwijderVraag: async function (id) {
      wijzig(g => {
        delete g.vragen[id];
        delete g.stemmen[id];
        if (g.actief === id) g.actief = null;
      });
    },

    luisterActief: function (bijWijziging) {
      return luister(g => g.vragen[g.actief] || null, bijWijziging);
    },
    zetActief: async function (id) {
      wijzig(g => { g.actief = id; });
    },

    stem: async function (vraagId, antwoorden) {
      wijzig(g => {
        if (!g.stemmen[vraagId]) g.stemmen[vraagId] = {};
        g.stemmen[vraagId][mijnId] = antwoorden;
      });
    },
    luisterMijnStem: function (vraagId, bijWijziging) {
      return luister(g => (g.stemmen[vraagId] || {})[mijnId] || null, bijWijziging);
    },
    luisterStemmen: function (vraagId, bijWijziging) {
      return luister(g => Object.values(g.stemmen[vraagId] || {}), bijWijziging);
    },
    wisStemmen: async function (vraagId) {
      wijzig(g => { delete g.stemmen[vraagId]; });
    }
  };
}

// Voorbeelden om de demo mee uit te proberen. In het echte gebruik begin je met een lege lijst.
function voorbeeldVragen() {
  return {
    v1: { id: "v1", volgorde: 1, soort: "woordwolk", tekst: "Voorbeeld: welk woord past bij een goede werkdag?" },
    v2: { id: "v2", volgorde: 2, soort: "keuze", tekst: "Voorbeeld: wat drink je het liefst in de pauze?", opties: ["Koffie", "Thee", "Water", "Iets anders"] },
    v3: { id: "v3", volgorde: 3, soort: "schaal", tekst: "Voorbeeld: hoe makkelijk werkt deze stemtool?", links: "Heel lastig", rechts: "Heel makkelijk" },
    v4: { id: "v4", volgorde: 4, soort: "open", tekst: "Voorbeeld: wat zou je aan deze tool willen toevoegen?" }
  };
}
