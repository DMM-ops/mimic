# Mimic: architectuur en spelregels

> **Lees dit eerst aan het begin van elke sessie.** Dit is het leidende document van Mimic.
> Wat hier staat is bindend voor ontwerp, code en backend. Wijzig je een spelregel, wijzig dan dit document,
> `packages/motor/src/constanten.ts` en de tests in dezelfde oplevering.

| | |
|---|---|
| Product | Mimic: datingapp die het eerste gesprek in een koffietentje, kroeg of op een festival nabootst |
| Pay-off | **Online ontmoeten - zoals in het echte leven** |
| Eigenaar | Gerjon (Triore) |
| Documentversie | `arch-5dec-H` |
| Motorversie | `motor-5dec-D` (zie `MOTOR_VERSIE`) |
| Webversie | `web-5dec-J` (zie `WEB_VERSIE` in `apps/web/lib/demo.ts`) |
| Status | Stap 1 (motor) en stap 2 (webprototype met avondconcept, Kong en herinneringen) klaar. Volgende: stap 3, Supabase |

---

## 1. Wat Mimic is

Op gewone datingapps praat je met honderd mensen tegelijk, swipe je door stapels profielen en word je beoordeeld door algoritmes die verdienen aan je tijd in de app. In het echte leven werkt dat anders: je stapt een kroeg binnen, praat met één persoon, en het klikt of niet. Mimic doet dat na.

- **Doelgroep:** 25–45 jaar, 18+ verplicht.
- **Het avondconcept:** elke plek is open op vaste tijden, zoals in het echte leven: de **kroeg** 's avonds, de **koffietent** overdag, het **festival** in het weekend. Je meldt je vooraf aan, ziet de gastenlijst en liket privé wie je leuk lijkt. Op het moment dat de deur opengaat, stelt Mo je één voor één voor, te beginnen met wie elkaar allebei geliked heeft.
- **Meer dan daten:** Mimic gaat over mensen ontmoeten. Misschien klikt het onverwacht met iemand die niet je eerste keuze was.
- **Pilot:** Utrecht (wonen binnen 20 km), **Kroeg op woensdag 20:00–22:30**, 25–45 jaar, voor heteroseksuelen: **20 vrouwen die een man zoeken en 20 mannen die een vrouw zoeken**. **Koffie op vrijdag 10:00–11:30** en **Festival op zaterdag 15:00–17:30**, met dezelfde doelgroep en 20 + 20 plaatsen. In de demo zijn alle drie te kiezen; welke we echt eerst openen hangt af van het kip-en-ei-plan (§18).
- **Einddoel:** zelfstandige iPhone-app in de App Store. Eerst een mobiel webprototype.
- **Verdienmodel:** start gratis en zonder reclame. Later lokale sponsors of dateplekken, altijd buiten het gesprek. Chatinhoud en datingvoorkeuren worden nooit voor reclame gebruikt.

## 1a. Verhaal en PR (later uitwerken)

Voordelen van Mimic om te noemen in het verhaal naar buiten:
- **Geen tijdverspilling door breindood te swipen.**
- Eén persoon tegelijk, met volle aandacht; geen honderd half gevoerde chats.
- Een vast moment: je gaat uit, en daarna ben je klaar. Geen app die je de hele week opeist.
- Mensen ontmoeten, niet alleen daten: misschien klikt het met iemand die niet je eerste keuze was.

## 2. Merk

- **Naam:** Mimic. Woordmerk in kleine letters: **mimic**. Gekozen na het afvallen van Goose (al een dating-app), Wing (vol in de dating-categorie), Genie (Disney), Watson (IBM) en Mock (betekent nep of bespotten).
- **Personage:** **Mo, de spotlijster (mockingbird)**. **De host van Mimic.** Spotlijsters horen bij de vogelfamilie *Mimidae* en doen andere geluiden na: Mo komt uit de familie van de naam. Mo is **onzijdig**; daarom "host" en niet "gastheer" of "gastvrouw". In teksten altijd "Mo", nooit "hij" of "zij".
- **Mo per plek:**

  | Plek | Outfit | Rekwisiet | Drukte-icoon |
  |---|---|---|---|
  | Kroeg | roestbruin gilet | glas (bij voorkeur neutraal: bier of fris) | doppinda |
  | Koffie | olijfgroen gilet | koffiekopje | koffieboon |
  | Festival | oranje gilet, zonnebril op het hoofd | festivalbandje | festivalbandje |

  Steeds met een klein Mimic-badge op het gilet zodra het beeldmerk vastligt. Mo kijkt open en vriendelijk, nooit nors of spottend.
- **Tweede personage: Kong, de gorilla.** **De bouncer van Mimic,** vriendelijk maar duidelijk, bij de deur. Eén herkenbare Kong met een discreet oortje en een V-embleem. Draagt een **portiersgilet** in de Kroeg, een **barista-schort** bij Koffie en een **crewvest** op Festival. Kong doet alles rond de deur: toelating (deurbeleid), gastenlijst, wachtlijst, herinneringen, opengaan en sluitingstijd. Mo, de host, doet alles binnen. Wie wat zegt staat in `UITLEG_SPREKER` (`mo.ts`).
- **Beeld van Mo:** vlakke versie voor het app-icoon en kleine formaten; geïllustreerde versie voor grote momenten. De huidige beelden zijn AI-referenties. Vóór de lancering laat een illustrator Mo opnieuw tekenen als vaste set (aanschuiven, uitleggen, zwaaien, wachten), zodat het merk echt van Mimic is.
- **Beeldmerk/app-icoon:** nog open (zie §15). Vierkant, 1024×1024, zonder transparantie; iOS rondt de hoeken zelf af. Kandidaten: Mo als icoon, of twee gespiegelde vleugels die een m vormen. Geen tafel (te statisch).
- **Stijl:** warm en rustig. Diepe espressotinten (`#140C09`, `#22150F`), crème tekst (`#F3E6D3`), gebrand oranje voor primaire acties (`#C4581F`). Serif voor titels (Fraunces), goed leesbare sans-serif voor chat (Inter). Per plek realistische fotografie, gedempt tijdens de chat zodat tekst leesbaar blijft. Grote tikvlakken (≥ 44 px), contrast ≥ 4,5:1, toetsenbordbediening en labels voor schermlezers.

## 3. Spelregels (bindend)

Alle getallen staan in `packages/motor/src/constanten.ts`.

| Regel | Waarde | Waarom |
|---|---|---|
| Kennismakingen tegelijk | **1** | Zoals aan de bar: volle aandacht voor één persoon |
| Uitnodiging vervalt na | **2 minuten** | Oogcontact dat niet wordt beantwoord |
| Open uitnodigingen per persoon | **1** | Geen stapels onbeantwoorde uitnodigingen |
| Weglopen | **altijd en meteen** | Geen minimale gespreksduur, geen uitleg. Stilte kan niemand vasthouden |
| Automatisch vertrekken na | **15 minuten** zonder teken van leven | Een lopend gesprek sluit dan neutraal af |
| Vervolgcontacten tegelijk | **max. 3** | In het echte leven een paar nummers, geen twintig |
| Keuze voor vervolg | **24 uur** na afronden | Daarna vervalt de keuze |
| Mo per gesprek | **max. 2 keer** | Anders wordt Mo de derde persoon aan tafel |
| Gespreksscore | **1–5**, Mo vliegt in **onder de 3** (dus bij 1 of 2) | Hulp zonder dat je hoeft te roepen |
| Afkoeling na nee, verlopen of afgerond | **12 uur** hetzelfde paar niet opnieuw | Wederzijds bewaard gaat hier voor |
| Plaatsen per avond (pilot) | **20 vrouwen + 20 mannen** | Een volle maar overzichtelijke kroeg, en een evenwichtige verhouding |
| Vol | **wachtlijst**; bij afmelden schuift de eerste in dezelfde groep door | Eerlijk en voorspelbaar |
| Binnenlopen zonder aanmelding | mag **als er plek is**; aangemelden gaan voor | Zoals een echte kroeg |
| Likes per avond | **max. 7**, privé | Kiezen, geen swipen |
| Volgorde van voorstellen | **wederzijdse like → eenzijdige like → andere passende mensen** | Likes eerst, maar iedereen krijgt gesprekken |
| Binnendruppelen | eerste **1 minuut** na opening nog geen voorstellen | Iedereen die op tijd komt is binnen, en wederzijdse likes gaan echt voor |
| Toelating (Kong) | eerst **goedgekeurd** voordat je je aanmeldt of binnenloopt | Echtheid, volledigheid en huisregels; nooit uiterlijk |
| Karakter van de avond (pilot) | stad **Utrecht**, wonen binnen **20 km**, leeftijd **25–45** | De kroeg trekt een bepaald publiek, zoals in het echte leven |
| Herinneringen | **de dag ervoor** en **een kwartier ervoor**, plus *De deur is open* | Mensen moeten er op het moment zijn |
| Inchecken bij Kong | vanaf de dag ervoor: *Inchecken* of *Toch niet* (= plek naar de wachtlijst) | Minder lege plekken |
| Niet gekomen | aangemeld, niet afgezegd, niet binnen geweest; vanaf **2 keer** achteraan op de wachtlijst | Stil, geen zichtbare score |
| Laatste ronde | **30 minuten** voor sluitingstijd | Mo roept het; denk aan een vervolg |
| Sluitingstijd | gesprekken sluiten neutraal, iedereen naar buiten; vervolg kiezen kan nog 24 uur | Een avond heeft een einde |
| Drukte-iconen | 0–5, drempels 1 / 4 / 10 / 20 / 40 mensen binnen | Afstemmen tijdens de pilot |
| Exacte aantallen tonen | pas vanaf **5** mensen binnen | Niemand herleidbaar |

Verder:
- **Per avond.** Je ontmoet alleen mensen die op dezelfde avond binnen zijn. Elke avond hoort bij één plek en heeft eigen openingstijden.
- **Doelgroep per avond.** Een avond heeft groepen met plaatsen (bijv. vrouwen die een man zoeken). Wie in geen groep past, kan zich voor die avond niet aanmelden.
- **Alleen wederzijds passend.** Leeftijd, globale afstand en wie iemand wil ontmoeten moeten van beide kanten kloppen.
- **Bij gelijke stand gaat de langste wachttijd voor.** Wie een nee kreeg of een verlopen uitnodiging had, houdt zijn wachttijd.
- **Likes zijn privé.** Niemand ziet wie hem of haar liket. Alleen bij een voorstel tussen twee mensen die elkaar *allebei* likten, staat dat erbij.
- **Geen** openbare populariteitsscores, koopbare voorrang, swipefeeds of stapels uitnodigingen.
- **Neutraal afscheid.** De ander ziet altijd alleen "Bedankt voor het gesprek", ook bij afwezigheid of blokkeren.
- **Privé kiezen.** Ja of nee op een uitnodiging en op vervolg ziet de ander niet. Een nee op vervolg hoort de ander pas als hij of zij zelf gekozen heeft.

## 4. De hoofdflow

0. **Beginscherm.** Mo, woordmerk **mimic**, pay-off en de drie sferen (Koffie, Kroeg, Festival). Knop: *Ga naar binnen*.
1. **Zo werkt Mimic** (wegklikbaar blad, later terug te halen). "Mimic maakt van online daten een live ontmoeting."
   1. Kies een sfeer: koffietent, kroeg of festival. Elke plek opent op een vast moment.
   2. Zet jezelf op de gastenlijst en like vooraf alvast wie je leuk lijkt.
   3. Voor de opening check je in bij Kong de bouncer.
   4. Binnen? Host Mo heet je van harte welkom!
   5. Je krijgt de gasten één voor één te zien. Kies wie je leuk lijkt.
   6. Bij wederzijdse interesse ga je in gesprek. Eén persoon tegelijk.
   7. Leuk gesprek? Tijd voor een vervolgstap.
   8. Klikt het niet? Rond af en wacht op je volgende gespreksgenoot.
   9. Stroperig gesprek? Roep Mo erbij!
2. **Plek kiezen.** "Waar heb je zin in?" Koffie, Kroeg of Festival, elk met de eerstvolgende openingstijd en het aantal aanmeldingen. Alle drie hebben een vast moment: de **Kroegavond**, de **Koffieochtend** en de **Festivalmiddag** (`PILOT_MOMENTEN` in de motor).
2a. **Kong checkt je profiel** (eenmalig, bij je eerste *Top, zet me op de gastenlijst!*). Kong stelt zich voor en toont de huisregels (echt jij, respect, één gesprek tegelijk, op tijd afzeggen). *Akkoord, laat Kong kijken* → in beoordeling → toegelaten → je staat op de gastenlijst. Afgewezen kan alleen met een uitlegbare reden. Bewust vóór de gastenlijst: zo zien nepprofielen niet wie er komt.
3. **De avond.** Datum en tijd, hoeveel plekken bezet zijn (bijv. "13 van de 40 plekken bezet (6 vrouwen, 7 mannen)"), en hoe lang tot de deur opengaat. *Top, zet me op de gastenlijst!* (of je komt op de wachtlijst). Overal "zet jezelf", niet "zet je". Daarna de **gastenlijst**: wie komt er en past bij je, met per persoon een hartje om privé te liken (max. 7). Een like betekent: *deze persoon lijkt me leuk voor een gesprekje*. Met *Zet in agenda* (agenda-bestand met herinnering een kwartier van tevoren). Vanaf de dag ervoor: **inchecken bij Kong** (*Check in voor morgen* met *Inchecken* / *Toch niet*). Zodra de deur open is: *Ga naar binnen*.
3a. **Binnen.** Mo legt uit wat er gebeurt; de eerste minuut druppelt iedereen binnen. Is er niemand die past, dan zegt Mo dat eerlijk. Pauzeren en vertrekken kan altijd. Zolang je wacht, sta je **aan de bar bij Mo**: een datingtip of een gespreksonderwerp (`MO_BAR` in `mo.ts`). Nooit iets over andere gasten.
4. **Voorstel.** Eén persoon: voornaam, leeftijd, één recente foto, één gesprekshaakje. Privé ja of nee. Alleen bij twee keer ja opent de kennismaking.
5. **Kennismaking.** Live tekst in de sfeer van de plek. Geen woordlimiet, duurt zolang beiden willen. Mo roepen, gespreksscore geven, blokkeren en melden zijn altijd bereikbaar.
6. **Afronden.** Knop *Afronden*. Beiden geven privé aan of ze verder willen.
7. **Vervolg.** Bij twee keer ja ontstaat vervolgcontact binnen Mimic. Daarna kun je terug naar binnen voor een nieuwe kennismaking.
8. **Laatste ronde en sluitingstijd.** Een halfuur voor sluiting roept Mo: laatste ronde. Om sluitingstijd sluiten lopende gesprekken neutraal en gaat iedereen naar buiten. Vervolg kiezen kan dan nog 24 uur. De app toont de volgende avond.

## 5. Toestanden

**Aanwezigheid** van een gebruiker:

```
          binnenkomen                      voorstel
 (buiten) ───────────▶ beschikbaar ───────────────────▶ uitgenodigd
    ▲                   ▲   │  ▲                           │   │
    │ vertrekken /      │   │  └── nee / ingetrokken /     │   │ 2× ja
    │ 15 min afwezig    │   │      verlopen (zei wél ja) ◀─┘   ▼
    │            hervatten  pauzeren                       in_gesprek
    │                   │   ▼                                  │
    └────────────── gepauzeerd ◀───── afronden / blokkade ◀────┘
                        ▲             (beiden naar pauze)
                        └──── verlopen zonder antwoord
```

Na een gesprek staat iedereen op pauze en kiest zelf *Terug naar binnen*. Zo word je niet meteen aan de volgende voorgesteld terwijl je nog over vervolg nadenkt.

**Aanmelding** voor een avond: `aangemeld` | `wachtlijst` → `aangemeld` (doorgeschoven) | `afgemeld`. Binnenlopen zonder aanmelding maakt een aanmelding met `binnengelopen`.
**Toelating (Kong):** geen → `in_beoordeling` → `goedgekeurd` | `afgewezen` (met reden).
**Avond:** gepland → dag ervoor (`dagErvoorGemeld`) → kwartier ervoor (`kwartierErvoorGemeld`) → open (`openGemeld`) → laatste ronde (`laatsteRondeGemeld`) → `gesloten`. Bij sluiten krijgen aanmeldingen die niet binnen zijn geweest `nietGekomen`.
**Uitnodiging:** `open` → `geaccepteerd` | `afgewezen` | `verlopen` | `ingetrokken`.
**Kennismaking:** `actief` → `afgerond` met reden `afgerond` | `afwezig` | `geblokkeerd` | `sluitingstijd`.
**Vervolgkeuze:** `open` → `gestart` | `geen` | `wacht_op_ruimte` (bij 3 vervolgcontacten) | `verlopen` | `niet_mogelijk` (na blokkade).
**Vervolg:** `actief` → `afgerond`.

## 6. Mo, de host

Mo heeft twee taken.

**Gesprek op gang helpen**
- Beide gesprekspartners kunnen Mo roepen. Mo schuift aan met één luchtig haakje en loopt weg zodra beiden hebben gereageerd.
- De melding is neutraal: "Mo schuift aan". Niemand ziet wie Mo riep.
- Maximaal 2 keer per gesprek. Daarna zegt Mo dat het nu aan hen is.
- Mo komt nooit uit zichzelf, met één uitzondering: een privé gespreksscore onder de 3 (§7).
- Mo verstuurt **nooit** een bericht namens iemand en verzint **geen** overeenkomsten. Het haakje is letterlijk wat een gebruiker zelf schreef. In de demo zijn de teksten gescript (`moHaakje` in `mo.ts`); later een AI-versie met toestemming.

**Uitleggen**
- Mo geeft in een praatwolkje kort uitleg over wat er gebeurt en waarom. De teksten staan in `MO_UITLEG` (`mo.ts`): één tegelijk, uitnodiging verlopen, niet beantwoord, afgewezen, niemand beschikbaar, eerst een vervolg afronden, kies vervolg, geen vervolg, keuze verlopen, afwezig vertrokken, Mo is op, geblokkeerd.
- Kort, vriendelijk, nooit belerend. Elke uitleg kan worden weggeklikt en komt niet steeds terug (dat regelt de interface).

## 7. Gespreksscore

- Tijdens een kennismaking geeft elke deelnemer **privé** een score van 1 tot 5, met het icoon van de plek (pinda's, bonen, bandjes).
- **Onder de 3 vliegt Mo in**, met dezelfde neutrale melding als bij roepen. De ander kan dus niet afleiden dat er een lage score is gegeven. Het telt mee voor het maximum van 2 Mo-beurten.
- Een score is **nooit zichtbaar** voor de ander, wordt **nooit** gebruikt voor matching of rangorde, en wordt **nooit** gekoppeld aan iemands profiel. Anders wordt het precies de verborgen populariteitsscore die Mimic niet wil.
- Opslag: alleen bij de kennismaking, alleen leesbaar voor de eigen gebruiker. Voor de pilot alleen geanonimiseerd geaggregeerd (bijvoorbeeld: hoe vaak vloog Mo in en hielp het).

## 8. Drukte en "weer vrij"

**Drukte-meter.** Laat zien dat het leeft: 0–5 iconen voor hoe druk het binnen is, per avond. Vóór opening: hoeveel plekken bezet zijn (bijv. 23 van 40). Exacte aantallen binnen pas vanaf 5 mensen. Nooit wie. Functie: `drukte(wereld, avond)` in `drukte.ts`.

**Weer vrij.** Was je met iemand in gesprek, of kreeg je iemand voorgesteld, dan kun je die persoon privé **bewaren**.
- Alleen als jullie elkaar **wederzijds** hebben bewaard, of vervolgcontact zijn, krijg je een seintje als de ander binnen en weer vrij is. Eenzijdig bewaren levert nooit iets op: geen stalken van iemands aanwezigheid.
- Wederzijds bewaarde paren gaan voor bij het koppelen en vallen niet onder de afkoeling.
- Bewaren kan alleen bij iemand met wie je ooit een uitnodiging deelde. Blokkeren wist alle bewaarde relaties tussen twee mensen.

## 9. Vervolgcontact

- Blijft **binnen Mimic**, zodat niemand een telefoonnummer hoeft te delen en blokkeren en melden blijven werken.
- Maximaal 3 tegelijk. Willen twee mensen verder terwijl één van hen er al 3 heeft, dan zegt Mo: rond er eerst één af. Zodra er ruimte is, start het wachtende vervolg vanzelf (binnen de keuzetermijn).
- Vervolgcontact mag naast een nieuwe kennismaking bestaan.
- Wie wil, deelt later zelf een nummer of gebruikersnaam buiten de app. Mimic geeft hooguit een tip (bijvoorbeeld een gebruikersnaam op Signal in plaats van je nummer) en bouwt geen koppeling met WhatsApp, Signal of Telegram.

## 10. Veiligheid, privacy en App Store

- **Deurbeleid (Kong), en waarom niet op uiterlijk.** Mimic selecteert op **echtheid, volledigheid, gedrag en het karakter van de avond** (stad, leeftijd, later intentie of thema), nooit op uiterlijk of opleiding. Selecteren op uiterlijk is in Nederland niet direct verboden, maar loopt het risico van indirecte discriminatie (huidskleur, gewicht, beperking), is onder de AVG niet uitlegbaar, en geeft een elitair imago. Afwijzen gebeurt altijd met een uitlegbare reden ("geen herkenbare foto"). Wie wil, kan zelf voorkeuren instellen (zoals leeftijd); Mimic sluit niemand uit op wie hij of zij is. *Juridisch laten toetsen vóór de lancering.*
- **Huisregels** (getoond door Kong): echt jij (recente foto met gezicht), respect (geen grofheid, geen geld vragen, geen screenshots delen), één gesprek tegelijk (weglopen mag, ghosten niet), op tijd afzeggen.
- **Meldingen zijn onopvallend:** "Mimic: de deur gaat open om 20:00", nooit "dating" op een vergrendelscherm.

- **Blokkeren en melden** zijn altijd direct bereikbaar, ook zonder afscheid. Melden = rapport vastleggen + blokkeren. Een blokkade sluit lopende gesprekken, vervolg en uitnodigingen, en die twee mensen komen elkaar nooit meer tegen.
- **Gendervelden:** een verplicht maar **privé matchingveld** (wie ben ik, wie wil ik ontmoeten), nooit getoond. Daarnaast een optioneel zichtbaar label en voornaamwoorden. Het matchingveld onthult mogelijk seksuele geaardheid en is een **bijzonder persoonsgegeven (AVG art. 9)**: uitdrukkelijke toestemming, een DPIA vóór de pilot, minimale toegang.
- **Foto's** privé in opslag, alleen via tijdelijke ondertekende links.
- **Accountverwijdering** in de app zelf (Apple-eis), plus een moderatieproces voor meldingen.
- **18+:** leeftijd bij aanmelding, later verificatie. Verificatie met selfie staat op de wensenlijst.
- **App Store:** Apple wijst dating-apps snel af onder richtlijn **4.3(b)** (verzadigde categorie). De aanvraag moet het verschil laten *zien*: één tegelijk, de dubbele ja, Mo, weglopen zonder ghosten, geen swipes. Lever een video en reviewnotities mee, en zorg dat Richtlijn 1.2 (door gebruikers gemaakte inhoud: filteren, melden, blokkeren, contactgegevens) aantoonbaar werkt.

## 10a. Beheer

- **De beheerder (Gerjon) is feitelijk Mo en Kong:** plant avonden, beoordeelt toelating (redactie van Kong), schrijft de teksten van Mo en Kong, en handelt meldingen af.
- **Alleen de beheerder** kan in het prototype wisselen van persoon (demopaneel: *Beheer: bekijk de app als* Sanne of Daan), om de app door de ogen van vrouwen en mannen te zien. In de echte app wordt dit een aparte beheeromgeving (stap 3), met beheerrechten via een `beheerders`-tabel, zoals bij Monument Paspoort.

## 11. Meten in de pilot

Alleen geaggregeerd, nooit de inhoud van gesprekken:
- gesprekken per beschikbare gebruiker per avond;
- wachttijd tot het eerste gesprek;
- aandeel wederzijds gewenst vervolg;
- hoe vaak Mo werd geroepen of invloog, en of het gesprek daarna doorliep;
- drukte per avond en per plek.

## 12. Technische opbouw

```
┌────────────────────────────────────────────────────────────┐
│  apps/web (Next.js, Vercel)        apps/ios (Expo, later)  │  schermen, geen spelregels
└───────────────┬───────────────────────────────┬────────────┘
                │ acties                         │ realtime
┌───────────────▼───────────────────────────────▼────────────┐
│  Server: één actie-endpoint (stap 3)                        │
│  laadt de betrokken rijen → @mimic/motor → schrijft terug   │
│  in één transactie, met rijvergrendeling                    │
└───────────────┬─────────────────────────────────────────────┘
                │
┌───────────────▼─────────────────────────────────────────────┐
│  Supabase: Postgres + RLS + Realtime + Storage + Auth       │
│  databaseconstraints als vangnet voor de harde regels       │
└─────────────────────────────────────────────────────────────┘

        packages/motor (@mimic/motor): pure TypeScript
        (wereld, actie, nu) → (nieuwe wereld, gebeurtenissen)
```

**Principes**
- **De motor is de bron van de spelregels.** Pure functies, geen netwerk, geen klok (`nu` komt van buiten), geen schermen. Dezelfde code draait in het webprototype, op de server en straks in de iOS-app.
- **Begrippen gescheiden:** setting (plek), aanwezigheid, uitnodiging, kennismaking, vervolg. Ook in de database.
- **De motor geeft gebeurtenissen terug** (`Gebeurtenis`, met `voor: [...]`): de interface toont alleen wat voor die gebruiker bedoeld is. Zo blijft privé ook echt privé.
- **Tijd** wordt bij elke actie en bij een periodieke `tik` verwerkt (verlopen uitnodigingen, afwezigheid, keuzetermijnen). Op de server: een cron of geplande functie die elke 15 seconden tikt.
- **Dubbele borging van harde regels:** de motor weigert, en de database maakt het onmogelijk (zie §13).
- De hoofdflow is te testen **zonder API-sleutels**: het webprototype draait in stap 2 volledig op de motor in de browser.

**Stack**
- Ontwikkeling met Claude; versiebeheer op GitHub; webprototype op Vercel; backend op Supabase.
- **Accounts gedeeld met Monument Paspoort, projecten gescheiden:**
  - GitHub: privérepository `DMM-ops/mimic` naast `monument-paspoort`.
  - Vercel: eigen project `mimic` in het bestaande (Pro-)team (stap 2).
  - Supabase: **eigen organisatie "Mimic"** onder dezelfde login (stap 3). Gratis abonnement tijdens de bouw, Pro bij de pilot. Zo kan niemand uit de MP-organisatie bij de Mimic-database met het privé matchingveld, en blijven beide producten los over te dragen. Regio in de EU (Frankfurt of Amsterdam).
  - Eigen sleutels en eigen data; niets gedeeld met Monument Paspoort.
- TypeScript overal, `strict`. Tests met Vitest.
- Bevoorrechte sleutels (`service_role`) uitsluitend op de server, nooit in de client of in de repository.

## 13. Datamodel (stap 3, Supabase)

| Tabel | Inhoud | Belangrijkste borging |
|---|---|---|
| `profielen` | voornaam, leeftijd, foto-pad, optioneel label en voornaamwoorden, haakjes | gebruiker leest eigen profiel volledig; anderen alleen wat in een voorstel nodig is |
| `profiel_prive` | matchinggeslacht, zoekt, leeftijdsgrenzen, regio, max. afstand | **alleen eigen rij leesbaar**; matching via SECURITY DEFINER-functie |
| `avonden` + `avond_groepen` | plek, stad, middelpunt, straal, leeftijdsband, intentie, begin, eind, gesloten; groepen met geslacht, zoekt, plaatsen | alleen beheer schrijft; iedereen leest de agenda |
| `aanmeldingen` | avond, gebruiker, status (aangemeld/wachtlijst/afgemeld), binnengelopen, bevestigd, binnen_geweest, niet_gekomen | **plaatsen per groep bewaakt in een transactie** (aanmelden, doorschuiven, binnenlopen) |
| `toelating` | gebruiker, status (in_beoordeling/goedgekeurd/afgewezen), reden, beoordeeld_door | gebruiker leest alleen de eigen status; alleen de redactie schrijft |
| `likes` | avond, door, wie | **alleen de eigen likes leesbaar**; max. 7 per avond (constraint/trigger); nooit zichtbaar voor wie geliked wordt |
| `aanwezigheid` | avond, plek, status, wacht_sinds, laatst_gezien | één rij per gebruiker (PK); alleen met aanmelding `aangemeld` voor een open avond |
| `uitnodigingen` + `uitnodiging_antwoorden` | paar, verloopt_op, status; antwoord per deelnemer | partial unique index: max. 1 `open` per gebruiker |
| `kennismakingen` + `kennismaking_deelnemers` | plek, status, reden, Mo-beurten | **partial unique index op (gebruiker) waar status = 'actief'**: twee actieve kennismakingen kan de database niet opslaan |
| `berichten` | kennismaking, van (gebruiker of Mo), tekst | alleen leesbaar voor de twee deelnemers |
| `kennismaking_scores` | kennismaking, gebruiker, waarde | **alleen de eigen rij leesbaar**, nooit in joins voor matching |
| `vervolg_keuzes` | kennismaking, gebruiker, ja/nee | alleen eigen keuze leesbaar |
| `vervolgen` + `vervolg_berichten` | paar, status | max. 3 actief per gebruiker, gecontroleerd in de transactie |
| `bewaard` | door, wie | alleen eigen rijen leesbaar |
| `blokkades`, `rapporten` | door, wie, reden | blokkade leesbaar voor degene die blokkeerde; rapporten alleen voor moderatie |
| `afkoelingen` | paar, tot | alleen server |

**Bindende regels voor de backend** (lessen uit eerdere projecten):
- In een RLS-policy **nooit** direct uit een andere RLS-beveiligde tabel lezen; altijd via een `SECURITY DEFINER`-functie.
- Volgorde van migraties: tabellen → functies → policies → seeds. Migraties zijn idempotent.
- Storage altijd via `createSignedUrl()`, nooit `getPublicUrl()`.
- Gelijktijdige acties (twee keer ja op hetzelfde moment, of twee uitnodigingen tegelijk) worden op de server afgehandeld in één transactie met `SELECT … FOR UPDATE` op de aanwezigheidsrijen van beide gebruikers. Daarachter staan de unieke indexen als vangnet.
- Test met twee testaccounts dat niemand gesprekken, foto's, scores of privévoorkeuren buiten de eigen toegang kan lezen.

## 14. Repository

```
mimic/
├── CLAUDE.md                ← korte sessiestart voor Claude
├── ARCHITECTUUR.md          ← dit document (sessiestart)
├── README.md                ← starten, testen
├── package.json             ← npm workspaces, scripts: test, typecheck
├── tsconfig.json
├── packages/
│   └── motor/               ← @mimic/motor: spelregels (stap 1, klaar)
│       ├── src/
│       │   ├── constanten.ts      alle getallen uit §3
│       │   ├── types.ts           begrippen, acties, gebeurtenissen, fouten
│       │   ├── motor.ts           voerUit(): de spelregels
│       │   ├── matching.ts        wederzijds passen, blokkades, afkoeling
│       │   ├── agenda.ts          avonden, toelating, aanmeldingen, gastenlijst, likes
│       │   ├── mo.ts              Mo-teksten en gescripte haakjes
│       │   ├── drukte.ts          drukte-meter
│       │   ├── invarianten.ts     regels die altijd waar moeten zijn
│       │   ├── demo-profielen.ts  fictieve gebruikers (Utrecht)
│       │   └── index.ts
│       └── test/                  scenario's, avonden + simulatie met 20.000 acties
├── apps/
│   ├── web/                 ← stap 2: Next.js-prototype met demopaneel (klaar)
│   │   ├── app/                   layout, pagina, stijl, app-icoon
│   │   ├── components/            schermen, chat, demopaneel
│   │   ├── lib/demo.ts            motor in de browser + fictieve gebruikers
│   │   ├── lib/agenda.ts          pilotavonden plannen, datum- en tijdteksten
│   │   ├── components/Deur.tsx    Kong bij de deur: huisregels en toelating
│   │   ├── public/mo/             Mo per plek, iconen (uit de aangeleverde Mo-beelden)
│   │   └── public/kong/           Kong per plek (uit het aangeleverde Kong-beeld)
│   └── ios/                 ← stap 5: Expo / React Native
└── supabase/                ← stap 3: migraties, policies, functies
```

## 14a. Webprototype (stap 2)

- **Wat het is:** de complete hoofdflow uit §4 als mobiele webapp. De motor draait in de browser; er is geen server, geen account en geen sleutel nodig.
- **Jij bent Sanne.** De andere mensen zijn fictief en reageren vanzelf. Per plek zijn de eerstvolgende momenten gepland (kroeg, koffie en festival) en op elke gastenlijst staan al fictieve gasten. Daan, Thomas en Ruben liken jou zodra jij je aanmeldt (dat zie je niet). Like je Daan, dan is hij je eerste voorstel.
- **Kong:** kies Kroeg, lees de huisregels en tik *Akkoord, laat Kong kijken*. De demo-redactie keurt je na een paar seconden goed. Om afwijzen te testen: zet in het demopaneel *Kong wijst mijn volgende aanvraag af* aan.
- **Herinneringen in de demo:** *Naar dag ervoor* en *Naar kwartier ervoor* in het demopaneel. Je krijgt de melding en de vraag *Check in voor morgen*.
- **Openingstijd in de demo:** op het avondscherm staat *Demo: zet de klok op 20:00*. Dan gaat de deur open en druppelen de gasten binnen. Na de eerste minuut stelt Mo iedereen voor.
- **Demopaneel** (blauwe tab rechts): speel de ander (ja/nee, bericht, Mo roepen, afronden, blokkeren, verbinding weg), zet de klok op openingstijd, laatste ronde of sluitingstijd, zet de tijd vooruit (+1 min, +2 min, +15 min, +1 dag), laat mensen binnenkomen of gaan, zet automatisch reageren uit, en lees het logboek. Met "Demo opnieuw" begin je schoon.
- **Opslag:** alleen in deze browsertab (sessionStorage). Vernieuwen houdt je stand vast; een nieuwe tab begint opnieuw.
- **Nog fictief:** profielfoto's (initialen op een warme kleur), plekfoto's (uitsneden uit het eerste ontwerpbeeld, lage resolutie), het beeldmerk (Mo's hoofd als tijdelijk icoon) en Mo's teksten (gescript).
- **Geen spelregels in de webapp.** De demo-laag doet alleen simulatie; elke beslissing komt uit `@mimic/motor`.

**Vercel koppelen** (eenmalig): *Add New → Project → DMM-ops/mimic*. Zet **Root Directory** op `apps/web`; Vercel herkent Next.js en de npm-workspace zelf. Geen omgevingsvariabelen nodig. Elke push naar een branch krijgt een eigen voorbeeldlink; `main` is de vaste link.

## 14b. Desktop: de zaal

- **Mobiel én desktop.** Op mobiel is Mimic de app zoals hij is. Vanaf 1024 px breed staat **links de app** (430 px) en rechts, breed, **de zaal**.
- **De zaal** is de illustratie van de plek (`public/plekken/zaal-<plek>.jpg`, met Mo achter de bar). Is de plek dicht, dan is het beeld gedimd met "De kroeg gaat open om 20:00". Linksboven een kaartje met openingstijd, aantal binnen, aantal gesprekken en de drukte.
- **Overzicht vóór de keuze:** zolang je nog geen plek koos (beginscherm, "Waar heb je zin in?"), toont de zaal de drie plekken als repen onder elkaar met hun beeld: "De koffie staat weer klaar op…", "De kroegdeuren gaan weer open op…", "De festivalpoorten gaan weer open op…", plus het aantal op de gastenlijst. Klikken op een reep kiest de plek. Pas na de keuze vult het beeld van die plek de zaal, met "De kroeg gaat weer open op woensdag 9 december om 20:00".
- **Gastenband:** onderin over het beeld een halfdoorzichtige baan met wie er binnen is. Gasten verschijnen één voor één (in volgorde van binnenkomst) als hoofdje (man of vrouw) met hun voornaam. "Jij" licht oranje op.
- **Privacy:** de band toont alleen **wie er is**, nooit wie met wie praat of wie wie liket. Het totaal aantal gesprekken staat er wel, zonder namen.
- **Waarom desktop:** woensdagavond zitten veel mensen met een laptop op de bank; meer ruimte voor sfeer; een goede webversie maakt de pilot minder afhankelijk van Apple (App Review, richtlijn 4.3(b)). Meldingen en de selfie voor Kong blijven het best op de telefoon.
- Code: `apps/web/components/Zaal.tsx`.

## 15. Werkwijze

- **Versiestempels** volgens het patroon `<onderdeel>-<dag><maand>-<letter>`, bijvoorbeeld `motor-5dec-A`, `web-12dec-B`. Bij elke oplevering bijwerken. Werkt iets niet, vraag eerst naar het versienummer.
- **Elke oplevering:** `npm test` en `npm run typecheck` groen. Nieuwe spelregel = nieuwe test.
- **Wensenlijst** met nummers `M-nn` (zie §17).
- Alle productteksten in het Nederlands.

## 16. Realisatie in stappen

| Stap | Inhoud | Klaar als |
|---|---|---|
| **1. Motor** ✅ | `@mimic/motor` met alle spelregels uit §3–§9, inclusief avonden, demo-profielen, scenario-tests en een simulatie die de invarianten bewaakt | `npm test` groen (53 tests) |
| **2. Webprototype** ✅ | Next.js op Vercel, alle schermen uit §4 met Mo, drukte en score. Draait volledig op de motor in de browser, zonder sleutels. **Demopaneel** om de andere persoon te besturen (ja/nee, reageren, stil worden, verbinding weg, tijd vooruit) | alle toestanden uit §5 doorlopen op een telefoon |
| **3. Supabase** | auth, tabellen en RLS uit §13, redactiescherm voor Kong (toelating beoordelen), herinneringen via e-mail en webpush, actie-endpoint dat de motor op de server draait, realtime chat en aanwezigheid, private foto-opslag, geplande tik | twee echte accounts in twee browsers; RLS-tests groen |
| **4. Klaar voor pilot** | melden/moderatie, accountverwijdering, privacyverklaring, DPIA, 18+-controle, Mo door illustrator | checklist §10 afgevinkt |
| **5. iOS** | Expo/React Native met dezelfde motor en backend, TestFlight, App Review met 4.3(b)-onderbouwing | goedgekeurd in de App Store |
| **6. Pilot Utrecht** | vaste avonden, meten volgens §11 | |

## 17. Wensenlijst (na de demo)

| Nr | Wens |
|---|---|
| M-01 | **Tweede foto** bij wederzijdse nieuwsgierigheid, vooraf goedgekeurd. Geen punten of berichtentellers |
| M-02 | **Slimme Mo**: AI-haakje uit door gebruikers gekozen haakjes of de gedeelde setting, met toestemming; privé om een nieuw haakje vragen |
| M-03 | **Een verhaal één keer vertellen**: onderwerpen en anekdotes opslaan, per kennismaking zelf kiezen wat je toont |
| M-04 | **Meer keuze en vervolg**: privé meerdere likes zonder wachtrij; samen een plek kiezen; wederzijds "Ik zou wel koffie willen drinken"; bij stilgevallen vervolg hoogstens één optionele uitnodiging |
| M-05 | **Vertrouwen**: verificatie met selfie, uitleg van het vinkje, privé melden van persoonsverwisseling. Datekwaliteit gescheiden van echtheid |
| M-06 | **Presentatie**: optionele begroeting van 5 seconden of een gestileerde avatar, alleen als iemand daar bewust voor kiest |
| M-07 | **Drukte-meter verfijnen**: drempels per avond, "het wordt drukker"-moment, verwachte drukte op pilotavonden |
| M-08 | **Partnerlocaties** als dateplek (verdienmodel), buiten het gesprek |
| M-09 | **Barpraatje met een andere gast** terwijl je wacht: vrijwillig, één tegelijk, met een timer, stopt vanzelf zodra Mo je iemand voorstelt. Huisregel: **geen geroddel over andere bezoekers**. Vraagt een nieuw begrip in de motor (los van de kennismaking) |

## 18. Open punten

1. **Beeldmerk/app-icoon** kiezen (Mo als icoon of twee vleugels).
2. **Merkcheck "Mimic"** bij BOIP en EUIPO (klassen 9, 42 en 45) vóór de lancering; domein en App Store-naam vastleggen.
3. **Mo laten natekenen** door een illustrator als vaste set houdingen; neutraal glas in de Kroeg.
4. **Drukte-drempels** afstemmen op het verwachte aantal pilotgebruikers.
5. **DPIA en privacyverklaring** voor het matchingveld (§10).
6. **Koffie en Festival** staan in de motor en de demo (vrijdag 10:00–11:30, zaterdag 15:00–17:30). Open: openen we ze tegelijk met de kroeg of pas als de kroegavond loopt?
7. **Bewaren en liken samenvoegen?** "Bewaren" (na een gesprek, voor het seintje "weer vrij") en "liken" (vooraf, per avond) lijken op elkaar. Na de pilot bekijken of één begrip genoeg is.
8. **Kip en ei:** hoe krijgen we de eerste 40 mensen op dezelfde woensdagavond? Apart uitwerken (bijv. eerste avonden met een partnerkroeg en een fysiek evenement, uitnodigen via netwerken, wachtlijst vóór de lancering).
9. **Redactie in de praktijk:** wie beoordeelt, hoe snel, en wat is het bezwaarproces na een afwijzing.
10. **Intentie of thema per avond** (bijv. "serieus op zoek", "nieuwe mensen leren kennen", sport, creatief). Past bij "minder dating, meer ontmoeten".

## 19. Beslislog

| Datum | Besluit |
|---|---|
| 5 dec 2026 | Eén kennismaking tegelijk; dubbele ja; uitnodiging vervalt na 2 minuten |
| 5 dec 2026 | Weglopen kan altijd meteen (zoals in een kroeg); afwezig > 15 min sluit neutraal af |
| 5 dec 2026 | Plek is alleen sfeer; één gezamenlijke groep |
| 5 dec 2026 | Vervolgcontact binnen Mimic, max. 3; eerst één afronden voor een vierde |
| 5 dec 2026 | Privé matchingveld + optioneel zichtbaar genderlabel |
| 5 dec 2026 | Naam blijft Mimic; Mo de spotlijster (eerst "wingman", later "host"), onzijdig, outfit per plek |
| 5 dec 2026 | Mo legt keuzes uit in een praatwolkje |
| 5 dec 2026 | Drukte-meter met iconen per plek; "weer vrij" alleen bij wederzijds bewaard of vervolgcontact |
| 5 dec 2026 | Privé gespreksscore 1–5; onder de 3 vliegt Mo in; nooit zichtbaar of gebruikt voor matching |
| 5 dec 2026 | Stap 1 opgeleverd: `@mimic/motor` (`motor-5dec-A`) |
| 5 dec 2026 | Bestaande GitHub- en Vercel-accounts van MP, eigen projecten; Supabase in een eigen organisatie |
| 5 dec 2026 | Stap 2 opgeleverd: webprototype (`web-5dec-A`) met demopaneel; na een gesprek sta je op pauze en kies je zelf Terug naar binnen |
| 5 dec 2026 | Beginscherm met de drie sferen; nieuw *Zo werkt Mimic* als wegklikbaar blad (`web-5dec-B`) |
| 5 dec 2026 | **Avondconcept** vervangt "één groep, altijd open": plekken met vaste openingstijden, vooraf aanmelden en privé liken (max. 7), wachtlijst, binnenlopen als er plek is |
| 5 dec 2026 | Pilot: Kroeg woensdag 20:00–22:30, heteroseksueel, 20 vrouwen + 20 mannen |
| 5 dec 2026 | Herinneringen (dag ervoor, kwartier ervoor, deur open), *Zet in agenda*, inchecken *Inchecken / Toch niet*, niet-gekomen achteraan op de wachtlijst |
| 5 dec 2026 | **Desktop met de zaal**: silhouetten zonder namen, alleen je eigen tafel met namen; mobiel blijft gelijk (`web-5dec-G`) |
| 5 dec 2026 | **Zaal vernieuwd**: illustratie van de plek als beeld, app links, gastenband met hoofdje en voornaam (alleen wie er is, niet wie met wie praat) (`web-5dec-H`) |
| 5 dec 2026 | **Basis voor Koffie en Festival**: `PILOT_MOMENTEN` per plek in de motor, alle drie kiesbaar in de demo met eigen zaalbeeld, naam (Kroegavond, Koffieochtend, Festivalmiddag) en teksten (`motor-5dec-D`, `web-5dec-I`) |
| 5 dec 2026 | **Zaal vóór de keuze**: drie repen (koffie, kroeg, festival) met wanneer ze weer opengaan; het volle beeld pas na het kiezen van een plek (`web-5dec-J`) |
| 5 dec 2026 | Aan de bar bij Mo (tips en gespreksonderwerpen); wisselen van persoon alleen voor de beheerder; barpraatje met een andere gast op de wensenlijst, zonder geroddel (`web-5dec-F`) |
| 5 dec 2026 | Rollen: **Mo de host** (binnen), **Kong de bouncer** (deur). Nieuwe tekst *Zo werkt Mimic* (9 stappen); Kongs profielcheck bij de eerste aanmelding; "Ik kom" heet "Inchecken" (`web-5dec-E`) |
| 5 dec 2026 | **Kong de gorilla** als bouncer: deurbeleid op echtheid, gedrag en huisregels, nooit op uiterlijk; Mo binnen, Kong bij de deur |
| 5 dec 2026 | Avond per stad (wonen binnen 20 km), meerdere steden kunnen tegelijk open; pilot Utrecht, 25–45 |
| 5 dec 2026 | Momenten: Kroeg woensdagavond (pilot), Koffie vrijdag 10:00–11:30 en Festival zaterdag 15:00–17:30 (later); eerst alleen de kroeg (`motor-5dec-C`, `web-5dec-D`) |
| 5 dec 2026 | Volgorde voorstellen: wederzijdse like → eenzijdige like → andere passende mensen; eerste minuut binnendruppelen; laatste ronde 30 min voor sluiting (`motor-5dec-B`, `web-5dec-C`) |
