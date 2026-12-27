// INSTELLINGEN
// Dit is het enige bestand dat je hoeft aan te passen om de tool echt online te gebruiken.

const INSTELLINGEN = {
  // De naam die bovenaan de schermen staat.
  naam: "TerPeiling",

  // De gegevens van je Firebase-project. Deze mogen openbaar zijn:
  // de regels in database.rules.json bepalen wie wat mag.
  //
  // Wil je in demomodus testen? Zet dan tijdelijk: firebase: null
  firebase: {
    apiKey: "AIzaSyB_0LnIJbskSNofeTt7qq2QTqWZ2uxE91s",
    authDomain: "terpeiling.firebaseapp.com",
    databaseURL: "https://terpeiling-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "terpeiling",
    storageBucket: "terpeiling.firebasestorage.app",
    messagingSenderId: "748388125282",
    appId: "1:748388125282:web:25d8bab0d53ab8f227df3b"
  }
};
