# TerPeiling

Een eigen stemtool voor live sessies. Jij zet een vraag op het grote scherm, deelnemers antwoorden op hun telefoon en de uitslag verschijnt meteen.

Er zijn vier soorten vragen: woordwolk, meerkeuze, schaal van 1 tot 5 en open antwoord.

## Proberen in demomodus

1. Klik op GitHub op **Code > Download ZIP** en pak het bestand uit.
2. Zet in `js/instellingen.js` van die kopie `firebase: null` op de plek van het hele blok `firebase: { ... }`.
3. Dubbelklik op `beheer.html`.
4. Klik op **Presentatiescherm openen** en start met vraag 1.
5. Open het stemscherm in een paar tabbladen. Elk tabblad telt als een andere deelnemer.

In demomodus blijft alles in je eigen browser. Telefoons kunnen dan nog niet meedoen.

## Hoe zit het in elkaar?

| Bestand | Wat doet het? |
|---|---|
| `index.html` en `js/stemmen.js` | Het stemscherm voor deelnemers |
| `beheer.html` en `js/beheer.js` | Vragen maken, wijzigen en verwijderen |
| `presentatie.html` en `js/presentatie.js` | Het grote scherm met de uitslag |
| `js/woordwolk.js` | Woorden tellen en een plek geven |
| `js/instellingen.js` | De naam en de gegevens van je database |
| `js/opslag-demo.js` | Bewaren in je eigen browser |
| `js/opslag-firebase.js` | Bewaren in de online database |
| `js/opslag.js` | Kiest tussen die twee |
| `css/stijl.css` | Kleuren en vormgeving |
| `database.rules.json` | Wie wat mag lezen en schrijven |
| `lib/` | Code van anderen (Firebase en een QR-codemaker). Hier hoef je niets aan te doen |

Een HTML-bestand bepaalt **wat** er op de pagina staat, CSS bepaalt **hoe** het eruitziet en JavaScript bepaalt **wat er gebeurt**.

Bij een stem gebeurt dit:

1. Een deelnemer tikt op een antwoord. `stemmen.js` roept `opslag.stem(...)` aan.
2. De opslag bewaart het antwoord bij die vraag.
3. Het presentatiescherm luistert mee met `opslag.luisterStemmen(...)`, krijgt een seintje en tekent de uitslag opnieuw.

## Zelf iets aanpassen

Van makkelijk naar lastiger. Laad na elke wijziging de pagina opnieuw.

1. Verander de naam in `js/instellingen.js`.
2. Verander `--accent` bovenaan `css/stijl.css` in een andere kleur, bijvoorbeeld `#0b7a55`.
3. Geef deelnemers vier woorden in plaats van drie. Zoek in `js/stemmen.js` naar `tekenTekstvelden(scherm, 3, 25)`. Voor de online database moet je in `database.rules.json` ook `[0-2]` veranderen in `[0-3]`.
4. Laat de woordwolk minder verschil in grootte tonen. Zoek in `js/woordwolk.js` naar `0.35` en `0.65`. Samen moeten die 1 zijn.

## Online zetten

### 1. De database (Firebase)

Firebase is een dienst van Google. Het gratis Spark-abonnement staat [100 verbindingen tegelijk](https://firebase.google.com/pricing) toe. Elk open stemscherm, beheerscherm en presentatiescherm telt als één verbinding. Namen van menu's kunnen iets afwijken.

1. Maak een project op [console.firebase.google.com](https://console.firebase.google.com). Google Analytics is niet nodig.
2. Maak een **Realtime Database**. Kies als locatie **Belgium (europe-west1)** en kies **Locked mode**.
3. Open het tabblad **Rules**, vervang alles door de inhoud van `database.rules.json` en klik op **Publish**.
4. Open **Authentication > Sign-in method** en zet **Google** en **Anonymous** aan. Google is voor jou als beheerder, Anonymous is voor de deelnemers.
5. Open **Authentication > Settings > Authorized domains** en voeg het adres van je site toe, bijvoorbeeld `theterp.github.io`.
6. Voeg bij de projectinstellingen een **webapp** toe. Zet de gegevens die je krijgt in `js/instellingen.js`, in het blok `firebase`. Controleer dat `databaseURL` erbij staat. Dat adres vind je anders bij je Realtime Database.
7. Open `beheer.html` op je site en log in met Google. Je ziet dan een code. Iedereen met een Google-account kan inloggen, maar alleen wie in deze lijst staat is beheerder. Voeg in de database onder **Data** dit toe: `beheerders`, daaronder jouw code, met de waarde `true` (geen tekst, maar een boolean). Laad de pagina opnieuw.

De `apiKey` in `instellingen.js` is geen wachtwoord en mag zichtbaar zijn. De regels in `database.rules.json` beschermen je gegevens.

### 2. De website (GitHub Pages)

1. Met een gratis GitHub-account werkt Pages [alleen in een openbare repository](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site). De code is dan voor iedereen te zien. Je vragen en de antwoorden staan in de database en niet in de code.
2. Ga naar **Settings > Pages**, kies **Deploy from a branch**, dan `main` en `/ (root)`.
3. Open daarna `beheer.html` op het adres dat je daar krijgt. De QR-code past zich vanzelf aan.

Doe altijd een proefronde met een paar telefoons voordat je de tool in een echte sessie gebruikt.

## Goed om te weten

- **Privacy:** de tool vraagt en bewaart geen namen. Elke browser krijgt een willekeurig nummer. In open antwoorden kunnen mensen natuurlijk zelf namen typen, en Firebase verwerkt technische gegevens zoals IP-adressen.
- **Dubbel stemmen:** elke browser heeft één stem per vraag. Wie een tweede browser of een privévenster gebruikt, kan nog een keer stemmen.
- **Opruimen:** klik na een sessie op **Stemmen wissen** als je de antwoorden niet meer nodig hebt.
- **Eén sessie tegelijk:** er kan één vraag tegelijk openstaan.
- **Licenties:** Firebase valt onder Apache 2.0 en de QR-codemaker onder MIT.
