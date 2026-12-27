// OPSLAG IN FIREBASE
// Doet precies hetzelfde als opslag-demo.js, maar bewaart alles in een online database.
// Daardoor kunnen telefoons meedoen. Wie wat mag, staat in database.rules.json.
//
// Zo ziet de database eruit:
//   beheerders / (id van gebruiker)          true
//   vragen     / (id van vraag)              de vraag zelf
//   actief                                   id van de vraag die nu op het scherm staat
//   stemmen    / (id van vraag) / (id van deelnemer)   lijstje met antwoorden

function maakFirebaseOpslag(gegevens) {
  firebase.initializeApp(gegevens);
  const inlog = firebase.auth();
  const database = firebase.database();

  // Blijft luisteren naar één plek in de database. Geeft een functie terug om te stoppen.
  function luister(pad, bijWijziging) {
    const plek = database.ref(pad);
    const ontvang = plek.on(
      "value",
      momentopname => bijWijziging(momentopname.val()),
      fout => console.warn("Geen toegang tot", pad, fout.message)
    );
    return () => plek.off("value", ontvang);
  }

  return {
    isDemo: false,

    // Deelnemers krijgen een willekeurig nummer. Er is geen naam of e-mailadres nodig.
    meedoen: function () {
      return new Promise(function (gelukt, mislukt) {
        let mijnId = null;
        inlog.onAuthStateChanged(function (gebruiker) {
          if (!gebruiker) {
            inlog.signInAnonymously().catch(mislukt);
          } else if (!mijnId) {
            mijnId = gebruiker.uid;
            gelukt();
          } else if (mijnId !== gebruiker.uid) {
            // In een ander tabblad is ingelogd of uitgelogd: begin opnieuw.
            location.reload();
          }
        });
      });
    },

    luisterBeheerder: function (bijWijziging) {
      inlog.onAuthStateChanged(async function (gebruiker) {
        if (!gebruiker || gebruiker.isAnonymous) {
          bijWijziging({ beheerder: false });
          return;
        }
        try {
          const antwoord = await database.ref("beheerders/" + gebruiker.uid).get();
          bijWijziging({ beheerder: antwoord.val() === true, id: gebruiker.uid });
        } catch (fout) {
          bijWijziging({ beheerder: false, id: gebruiker.uid });
        }
      });
    },
    // Opent een venster van Google. Het wachtwoord komt dus nooit langs deze tool.
    inloggen: function () {
      const google = new firebase.auth.GoogleAuthProvider();
      google.setCustomParameters({ prompt: "select_account" }); // laat altijd kiezen welk account
      return inlog.signInWithPopup(google);
    },
    uitloggen: () => inlog.signOut(),

    luisterVragen: bijWijziging =>
      luister("vragen", vragen => bijWijziging(opVolgorde(vragen || {}))),
    bewaarVraag: vraag => database.ref("vragen/" + vraag.id).set(vraag),
    verwijderVraag: async function (id) {
      const actief = (await database.ref("actief").get()).val();
      const wijzigingen = { ["vragen/" + id]: null, ["stemmen/" + id]: null };
      if (actief === id) wijzigingen.actief = null;
      await database.ref().update(wijzigingen);
    },

    // Eerst kijken wélke vraag actief is, daarna naar die vraag zelf luisteren.
    luisterActief: function (bijWijziging) {
      let stopVraag = () => {};
      const stopActief = luister("actief", function (id) {
        stopVraag();
        stopVraag = () => {};
        if (id) stopVraag = luister("vragen/" + id, bijWijziging);
        else bijWijziging(null);
      });
      return function stop() { stopActief(); stopVraag(); };
    },
    zetActief: id => database.ref("actief").set(id),

    stem: (vraagId, antwoorden) =>
      database.ref("stemmen/" + vraagId + "/" + inlog.currentUser.uid).set(antwoorden),
    luisterMijnStem: (vraagId, bijWijziging) =>
      luister("stemmen/" + vraagId + "/" + inlog.currentUser.uid, bijWijziging),
    luisterStemmen: (vraagId, bijWijziging) =>
      luister("stemmen/" + vraagId, stemmen => bijWijziging(Object.values(stemmen || {}))),
    wisStemmen: vraagId => database.ref("stemmen/" + vraagId).remove()
  };
}
