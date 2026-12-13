# Dashboard meteo – Pesaro (Villa Ceccolini)

Dashboard meteo a pagina singola (HTML, CSS e JavaScript, senza framework) per un
tablet Lenovo Yoga Tab (Android 10) in orizzontale, a schermo intero, tema scuro,
caratteri grandi leggibili da lontano.

- **Pagina pubblicata:** https://meteo-marchionni.pages.dev (Cloudflare Pages, progetto `meteo-marchionni`, collegato al repository GitHub `marchio11/meteo`, ramo `main`)
- **Vecchio indirizzo (non più attivo):** https://marchio11.github.io/meteo/ — a novembre 2026 l'account GitHub è stato sospeso e la pagina è andata offline; la dashboard è stata spostata su Cloudflare Pages il 9/11/2026. Riavuto l'accesso, il progetto Cloudflare è stato ricreato collegato a GitHub: il repository resta l'archivio, Cloudflare pubblica. GitHub Pages va lasciato spento (Settings → Pages) per non avere due copie online.
- **Ponte dati (Cloudflare Worker):** https://meteo-ponte.andrea-marchionni11.workers.dev
- **Posizione di casa:** 43.86655146106417, 12.839180387625616 (Villa Ceccolini, Pesaro)

> Nota per chi riprende il lavoro (anche Claude): leggi questo file prima di modificare
> qualcosa. Le sezioni "Decisioni" e "Problemi già risolti" spiegano scelte che
> sembrano strane ma hanno un motivo preciso.

---

## File

| File | Cosa contiene |
|---|---|
| `index.html` | Tutta la dashboard: stile, struttura e codice. In cima allo script c'è il blocco `CONFIG`, l'unica parte da cambiare di solito. |
| `worker.js` | Codice del Cloudflare Worker (il "ponte" verso MeteoNetwork). **Non** fa parte della pagina: va incollato a mano nel Worker su Cloudflare. |
| `manifest.webmanifest` | App del **tablet**: schermo intero, orizzontale, icone `icon-192/512.png`. Non modificarlo senza motivo: il tablet lo usa così. |
| `manifest-phone.webmanifest` | App del **telefono**: verticale, con barra di stato, icone `icon-phone-192/512.png` (quadrato arrotondato stile Borealis). Lo sceglie uno script in testa a `index.html` quando il lato corto dello schermo è sotto 520 px. |
| `icon-192.png`, `icon-512.png` | Icone dell'app sul tablet. |
| `icon-phone-192.png`, `icon-phone-512.png` | Icone dell'app sul telefono (blu, angoli arrotondati trasparenti, `purpose: any` così il telefono non le ritaglia a cerchio). |
| `camera.html` | Pagina per la **camera da letto** (Pixel 8 in orizzontale sulla basetta). Vedi la sezione "Camera (Pixel 8)". |
| `manifest-camera.webmanifest` | App della camera: schermo intero, orizzontale, si apre su `camera.html`. |
| `PROGETTO.md` | Questa nota. |

---

## Layout

**Intestazione:** "Pesaro – Villa Ceccolini – Dati aggiornati alle HH:MM" (orario dell'ultimo
dato della stazione, arancione se più vecchio di 30 min); a destra pallino verde
(schermo sempre acceso attivo), data, orologio, pulsante **ⓘ** (fonti dei dati, si
chiude da solo dopo 8 s o con un tocco) e pulsante **⛶** (schermo intero).

**Metà sinistra** (griglia a 6 colonne; tutti i titoli dei riquadri centrati):

1. Due riquadri affiancati (dal 26/11/2026): **Fuori** a sinistra e **Salotto** a destra (sensore interno del gateway). Dal 27/11/2026: in alto la minima (blu, a sinistra del titolo) e la massima (rossa, a destra); sotto la temperatura l'**umidità** ("Umidità 💧 76%"), che ha sostituito il vecchio riquadro Umidità. In ciascuno la temperatura (stessa grandezza nei due riquadri: `fitTiles()` usa la riduzione maggiore per entrambi) con la freccia della tendenza dell’ultima ora sopra il °C (↗ arancione in aumento, ↘ azzurra in diminuzione, → grigia stabile) e sotto, in piccolo, massima e minima di oggi
2. **Qualità aria** (dal 27/11/2026, al posto del riquadro Umidità) | Pioggia oggi (con ultima ora e intensità) | Vento (velocità, freccia, raffica e direzione) — un terzo di larghezza ciascuno. Qualità aria: classe dell'indice europeo EAQI (Buona ≤20 · Discreta ≤40 · Moderata ≤60 · Scadente ≤80 · Molto scadente ≤100 · Pessima) con pallino del colore ufficiale, indice, PM2.5 e PM10 (µg/m³); da Scadente in su il riquadro si colora di rosso
3. Pressione (valore in hPa, freccia verde ↑ in aumento, rossa ↓ in diminuzione, grigia ↔ stabile, variazione "+1,2 in 3 ore" e mini grafico a barre: −24h, −18h, −12h, −9h, −6h, −3h, Ora; la barra "Ora" prende il colore della freccia) | Prossimi giorni (domani e dopodomani: sigla DOM/LUN…, icona, **minima / massima**, 💧 probabilità di pioggia)
4. Striscia alba/tramonto: ☀️ Alba a sinistra, 🌙 Tramonto a destra, senza separatori

**Metà destra:**

1. Radar animato della Protezione Civile (riserva RainViewer), centrato su casa (segnalino rosso)
2. Riquadro avvisi pioggia: titolo grande ("Sta piovendo", "Pioggia tra X minuti",
   "Nessuna pioggia prevista"…) e barre: prima barra **"Ora"** = pioggia misurata dalla
   stazione, poi le prossime `BAR_HOURS` (3) ore intere con mm e probabilità. A sinistra dell'avviso, in un **riquadro separato** (`.dog-tile`, dentro `.r-bottom` insieme all'avviso), lo **Shiba** vestito secondo il tempo (dal 25/11/2026: barre ridotte da 5 a 3 ore per fargli spazio); quando c'è lo Shiba la nuvoletta/emoji dell'avviso è nascosta (classe `has-dog`). Sul telefono in verticale i due riquadri restano affiancati (Shiba a sinistra). Stesse immagini e criteri di `camera.html` (vedi "Camera (Pixel 8)"), senza la notte; soglie `DOG_*` nel `CONFIG`; prova: `?shiba=caldo`.


**Telefono in verticale** (dal 13/11/2026): blocco `@media (orientation: portrait)` in fondo allo stile, che sul tablet in orizzontale non ha effetto (verificato con screenshot identici al pixel prima/dopo). Una colonna da scorrere: intestazione su due righe → temperatura → radar (quadrato) → avviso pioggia con barre → umidità | pioggia | vento → pressione → prossimi giorni → alba/tramonto. Le sezioni `.left`, `.tiles`, `.right` diventano `display: contents` e i riquadri sono riordinati con `order`. In verticale `--vh` vale 1/80 della larghezza (impostata da `fitViewport()`), non dell'altezza. Sul telefono si può installare come app: usa `manifest-phone.webmanifest` (verticale). In verticale la mappa del radar non si trascina né si zooma con le dita (`applyMapTouch()`, `touch-action: pan-y`), così il pollice scorre la pagina; in orizzontale (tablet) trascinamento e zoom restano attivi.
---

## Fonti dei dati

| Dato | Fonte | Note |
|---|---|---|
| Temperatura, umidità, minima/massima di oggi | **Stazione di casa: Ecowitt GW1200**, sensore esterno sul canale 1, tramite il cloud ecowitt.net e il Worker (dal 26/11/2026) | Min/max calcolate dal Worker (si azzerano a mezzanotte, ora italiana): il primo giorno partono dal momento dell'attivazione. Se Ecowitt non risponde si torna a MeteoNetwork. |
| Temperatura del salotto (riquadro "Salotto" del tablet), minima/massima di oggi | **Ecowitt**, sensore interno del gateway GW1200 (campi `indoor_*` dal Worker) | Freccia della tendenza con storico nella chiave `inHist_salotto`. |
| Qualità dell'aria (salotto) | **Open-Meteo Air Quality** (modello europeo Copernicus CAMS), chiamata direttamente dalla pagina con le coordinate di casa | Stime del modello su ~10 km, non centraline ARPA. Aggiornata a ogni giro (10 min). |
| Vento, pioggia, pressione | **MeteoNetwork, stazione `mrc065` Celletta/Pentagono (Pesaro)**, tramite il Worker | ~3-4 km da casa. Licenza CC BY 4.0. Il vento ha un suo orario (`wind_observation_time_utc`): se è vecchio viene nascosto. |
| Temperatura e umidità della camera (`camera.html`) | **Ecowitt**, canale `ECOWITT_ROOM` (predefinito ch3, dove è il termometro della camera) | Finché il sensore non c'è: valori finti con etichetta DEMO (`INDOOR_DEMO`). |
| Barre orarie pioggia, "Pioggia tra X minuti", "fino alle…" | **Visual Crossing** (gratis, senza chiave) | Solo dati orari nel piano gratuito. |
| Previsione prossimi 2 giorni | **Visual Crossing** (stessa richiesta delle barre) | Icona, tempmin, tempmax, precipprob. |
| Riserva se Visual Crossing non risponde | **Open-Meteo** | Orario + giornaliero. CC BY 4.0. |
| Radar (principale) | **Radar-DPC, Dipartimento della Protezione Civile** (prodotto SRI, WMS) | Ultima ora, un'immagine ogni 5 min, colori ricalibrati in mm/h. CC BY-SA 4.0. |
| Radar di riserva | **RainViewer** | Ultime ~2 ore, un'immagine ogni 10 min, zoom nativo massimo 7. Gratis, senza chiave. |
| Mappa di base | **Esri** (World Dark Gray) | |
| Alba e tramonto | Calcolo astronomico nella pagina | Nessun servizio esterno. |

---

**Sensori Ecowitt:** ch1 esterno (Fuori), sensore interno del gateway (Salotto), ch3 camera (Pixel). **ch4 è la camera della mamma: NON va mostrato nelle dashboard.**

## Configurazione

### `index.html` → blocco `CONFIG`

| Voce | Valore | Significato |
|---|---|---|
| `WORKER_URL` | `https://meteo-ponte.andrea-marchionni11.workers.dev` | Indirizzo del ponte |
| `PLACE_LABEL` | `- Villa Ceccolini` | Nome accanto a "Pesaro" |
| `LAT`, `LON` | coordinate di casa | Segnalino, centro radar, previsioni, alba/tramonto |
| `REFRESH_MIN` | 10 | Aggiornamento dati stazione e previsioni (il radar ogni 5) |
| `STALE_MIN` | 30 | Oltre questi minuti il dato stazione è "vecchio" e i valori vengono nascosti |
| `RAIN_MM_H` | 0.1 | Soglia mm/ora per considerare un'ora "di pioggia" (se probabile ≥ 40%; ≥ 0,3 mm conta sempre) |
| `ALERT_WITHIN_MIN` | 60 | Banner grande se la pioggia arriva entro questi minuti |
| `RADAR_ZOOM` | 8 | Zoom della mappa |
| `RADAR` | `'dpc'` | Radar principale: `'dpc'` o `'rainviewer'`; l'altro fa da riserva. Per provare l'altro senza modificare il file: `?radar=rainviewer` nell'indirizzo |
| `FORECAST_BARS` | true | `false` nasconde le barre orarie |

### Cloudflare Worker → Settings → Variables and Secrets

| Variabile | Tipo | Valore |
|---|---|---|
| `MNW_TOKEN` | Secret | Token MeteoNetwork (non scade; si ottiene con `POST https://api.meteonetwork.it/v3/login` con email e password di my.meteonetwork.it) |
| `ALLOWED_ORIGINS` | Text | `https://marchio11.github.io,https://meteo-marchionni.pages.dev` (l'indirizzo della pagina **deve** esserci, altrimenti i dati della stazione non arrivano) |
| `MAIN_STATION` | Text, facoltativa | Predefinita `mrc065` |
| `ECOWITT_APP_KEY` | Secret | Application Key di ecowitt.net (profilo → API) |
| `ECOWITT_API_KEY` | Secret | API Key di ecowitt.net |
| `ECOWITT_MAC` | Text | MAC del GW1200 (app Ecowitt → dispositivo → informazioni) |
| `ECOWITT_OUT` | Text, facoltativa | Sensore esterno: `ch1`…`ch8` oppure `outdoor`. Predefinito `ch1` |
| `ECOWITT_ROOM` | Text, facoltativa | Sensore della camera: `ch1`…`ch8` oppure `none`. Predefinito `ch3` |
| **Legame** `METEO_KV` | KV namespace (Settings → Bindings) | Memoria condivisa tra le copie del Worker: le API vengono chiamate al massimo una volta ogni 5 minuti (risolve gli errori 429 "troppe richieste" di MeteoNetwork). Senza KV il Worker funziona lo stesso, con la sola memoria locale. |

Prova del Worker: `…workers.dev/?debug=1` mostra se Ecowitt e la KV sono configurati, quali sensori arrivano e quali dati vengono usati (mai le chiavi).
| `RAIN_STATION` | Text, facoltativa | Predefinita = `MAIN_STATION` (serve solo se la pioggia deve arrivare da un'altra stazione) |

La vecchia variabile `STATION` non è più usata.

---

## Come pubblicare una modifica

- **`index.html`, manifest, icone:** basta un commit sul ramo `main` di `marchio11/meteo`: Cloudflare Pages lo pubblica da solo in circa un minuto (impostazioni del progetto: framework "None", nessun comando di build, cartella di output `/`). Ricordarsi di cambiare `APP_VERSION` in `index.html`: il tablet se ne accorge e si ricarica da solo entro 15 minuti.
- Vengono pubblicati anche `worker.js` e `PROGETTO.md`: non contengono segreti (il token MeteoNetwork è solo nelle impostazioni del Worker).
- **`worker.js`:** su Cloudflare → Worker → **Edit code** → incollare → **Deploy**. Dopo il Deploy aspettare 2-3 minuti prima di aprire la dashboard (vedi limiti MeteoNetwork).
- **Aggiornamento automatico del tablet:** in cima allo script c'è `APP_VERSION` (es. `'2026-11-08.5'`). **Va cambiata a ogni modifica di `index.html`**: la dashboard ogni 15 minuti scarica la pagina pubblicata, e se la versione è diversa si ricarica da sola con `?v=<versione>` nell'indirizzo. Se non la si cambia, il tablet si aggiorna comunque, ma solo con la ricarica giornaliera o riaprendo l'app.
- **Cache:** Cloudflare Pages chiede al browser di ricontrollare la pagina a ogni apertura (`max-age=0`), quindi non c'è attesa. Sul tablet ci pensa l'aggiornamento automatico (entro 15 minuti); la dashboard si ricarica comunque da sola una volta al giorno.
- **Storico nel browser:** le chiavi `rainHist_*` e `pressHist_*` sono legate all'indirizzo della pagina: cambiando indirizzo ripartono da zero (barre della pressione complete dopo ~24 ore).

### Prove senza dati reali
Aggiungere all'indirizzo: `?demo=1` (dati di esempio), `?demo=stale` (dato vecchio),
`?demo=rain` (pioggia prevista tra poco), `?demo=raining` (sta piovendo), `?demo=calm` (vento calmo), `?demo=off`.

---

## Decisioni (e perché)

- **Serve il Worker:** l'API MeteoNetwork richiede un token (che non deve finire nella pagina pubblica) e non invia intestazioni CORS, quindi il browser non può chiamarla direttamente.
- **Stazioni lette senza controllo qualità** (`data_quality=false`): il filtro di MeteoNetwork scartava letture intere o la sola pioggia. Nessuna scritta "non validato" in pagina (richiesta esplicita).
- **Stazione `mrc065`:** scelta dopo aver scartato
  - `mrc029` Montelabbate: sensori di temperatura/umidità/vento bloccati (es. 9,4 °C e 82% fissi tutto il giorno, vento 0); funzionava solo il pluviometro;
  - `mrc085` Villa Fastiggi: il proprietario non permette la distribuzione via API ("the weather station license does not allow the distribution of weather data"). Non leggere i dati dal sito web aggirando questa scelta.
- **Previsione oraria da Visual Crossing:** Open-Meteo a 15 minuti (ICON-D2) e altri modelli davano risultati in contrasto con la pioggia reale. Nessuna fonte gratuita offre un nowcast radar per l'Italia (il nowcast di RainViewer è vuoto, il DPC non lo pubblica). Le barre sono quindi orarie, non a 30 minuti: le mezz'ore di Visual Crossing sono a pagamento.
- **Vento "Calma":** quando l'anemometro è fermo, la stazione `mrc065` invia la velocità vuota (`wind_speed: null`, non 0). La stazione è affidabile, quindi campo vuoto = calma: la pagina scrive "Calma" (carattere un po' più piccolo dei numeri) e nasconde la freccia. Prova: `?demo=calm`.
- **"Raffica" = raffica massima di oggi:** il campo `wind_gust` di MeteoNetwork coincide con `current_wgustmax`, quindi resta fisso per ore. Si è provato a scrivere "Raffica max", ma nel riquadro stretto non ci sta bene (sul tablet riduce tutto il riquadro): si lascia "Raffica".
- **"Sta piovendo" ha la precedenza sulle previsioni:** si attiva se la stazione (dato non vecchio) segna intensità > 0 o se la pioggia di oggi è aumentata negli ultimi 20 minuti.
- **Pioggia ultima ora:** l'API dà solo il totale da mezzanotte; la pagina salva le letture nel browser (`localStorage`, chiave `rainHist_<stazione>`) e somma gli incrementi. Serve ~45 minuti di pagina aperta prima che compaia; ogni dispositivo ha il suo storico.
- **Tendenza della pressione:** l'API dà solo il valore attuale (`smlp`, pressione al livello del mare; il Worker la inoltra già, non serve modificarlo). La pagina salva le letture nel browser (`localStorage`, chiave `pressHist_<stazione>`) e confronta il valore attuale con quello di circa 3 ore prima. Serve almeno 1 ora di pagina aperta prima che compaia la freccia (prima si legge "tendenza dalle HH:MM"). Lo storico copre 25 ore e alimenta anche le barre: ogni barra usa la lettura più vicina a quell'ora (entro 40 minuti); se manca, la barra resta appena accennata e senza valore. Le barre si riempiono quindi man mano, del tutto dopo 24 ore di pagina aperta; ogni dispositivo ha il suo storico. Scala delle barre: dal minimo al massimo con almeno 6 hPa di escursione, così le piccole oscillazioni restano piccole. Variazioni sotto 0,5 hPa = "stabile". Costanti `PRESS_SPAN_MIN`, `PRESS_MIN_SPAN`, `PRESS_STEADY`, `PRESS_BARS_H` nello script.
- **Tendenza della temperatura:** come per la pressione, la pagina salva le letture (`localStorage`, chiave `tempHist_<stazione>`, ultime 3 ore) e confronta il valore attuale con quello di circa 1 ora prima (servono almeno 30 minuti di letture, prima la freccia non compare). Variazioni sotto 0,3 °C = stabile. Costanti `TEMP_SPAN_MIN`, `TEMP_MIN_SPAN`, `TEMP_STEADY`.
- **Radar DPC ricolorato:** lo stile ufficiale disegna la pioggia debole quasi trasparente; un filtro SVG (`#dpcColor`) la ricolora con una scala in mm/h tarata sui valori reali (vedi sotto). Si parte dall'istante precedente all'ultimo annunciato perché l'ultimo a volte non è ancora pronto (immagine vuota).
- **Radar DPC: falsi allarmi di pioggia intensa (12/11/2026):** il confronto sugli stessi minuti ha mostrato che i dati DPC sono corretti (nei colori originali erano quasi tutti pioggia debole), ma il filtro `#dpcColor` amplificava troppo l'opacità e colorava la pioggia debole di rosso/viola. Per questo il radar principale è tornato RainViewer. Lo stesso giorno il filtro è stato **ricalibrato** sui valori reali: interrogando il server DPC (GetFeatureInfo restituisce i mm/h di un punto) si è visto che nella parte ciano mm/h ≈ 0,5 + 0,062 × opacità (1 mm/h ≈ opacità 8, 2 ≈ 25, 5 ≈ 73, 10 ≈ 150), poi il DPC passa a verde (~10-20 mm/h) e a giallo (20-30+). Taratura verificata su 25 punti a caso. Colori: una prima scala multicolore (verde/giallo/viola) era poco leggibile, quindi si usa la scala "tutta blu" dei radar classici, come RainViewer, sfumata: < 1 mm/h azzurro molto chiaro · 1-2 azzurro · 2-5 blu · 5-10 blu scuro · 10-20 giallo · 20-30 arancione · oltre rosso. Nota: a parità di minuto il DPC indica spesso pioggia moderata dove RainViewer la disegna debole; per scegliere quale tenere, confrontarli con la pioggia misurata dalla stazione. Dopo qualche giorno di confronto (13/11/2026) il DPC con la scala blu è risultato più preciso ed è tornato radar principale; RainViewer resta come riserva.
- **Mappa Esri** invece di CARTO: le tile CARTO ora mostrano "API KEY REQUIRED".

---

## Problemi già risolti (da non reintrodurre)

- **Mail "KV operations are nearing the daily cap" (13/12/2026):** il piano gratuito KV consente 1.000 scritture al giorno e il Worker ne faceva 2 a ogni aggiornamento (una per "prenotare" la chiamata alle API, una per salvare il risultato) → fino a 576 al giorno, oltre il 50%. Ora la prenotazione resta nella memoria della singola copia e la KV viene scritta una sola volta per aggiornamento: al massimo 288 scritture al giorno (~29%). Le letture (una per richiesta delle pagine) sono ~1-2% del limite. Non aggiungere altre `METEO_KV.put` nel percorso di ogni richiesta.
- **Cache del Worker su `*.workers.dev`** (risolto del tutto il 26/11/2026 con la memoria condivisa KV `METEO_KV`, perché Cloudflare può far girare più copie del Worker, ognuna con la sua memoria): `caches.default` lì non funziona, quindi ogni richiesta arrivava a MeteoNetwork e si superava il limite (5 richieste/minuto, max 1 al secondo). Ora il Worker tiene la risposta in memoria per 5 minuti e non chiama MeteoNetwork più di una volta al minuto; in caso di errore restituisce l'ultimo dato valido.
- **Spazio vuoto in basso a sinistra:** con l'avviso arancione nascosto, i riquadri finivano in una riga ad altezza automatica. Ora `.left` è una colonna flex e `.tiles` ha `flex: 1`.
- **Storico pioggia mescolato tra stazioni:** ora la chiave dipende dalla stazione.
- **Dashboard "ingrandita" con il fondo fuori schermo (alba/tramonto e barre pioggia non visibili):** sul tablet, dopo una ricarica fatta dalla pagina stessa (aggiornamento automatico o ricarica giornaliera), Chrome a volte dichiara un'altezza più grande di quella visibile (~5-6%, circa la barra di navigazione di Android); riaprendo l'app torna giusta. Ora tutte le misure del CSS usano `--vh` (impostata da `fitViewport()`) invece di `vh`: all'apertura a mano la pagina memorizza l'altezza (`localStorage`, chiave `goodHeight`), e dopo una ricarica automatica (segnata con `sessionStorage.selfReload`) non usa mai un'altezza maggiore. Le righe delle griglie sono `minmax(0, …fr)` così un contenuto alto non le allarga. Il pannello ⓘ mostra in fondo le ultime misure ("corretta a …" quando è intervenuta la correzione). Non tornare a `vh`/`100dvh` nel CSS e usare sempre `selfReload()` per le ricariche automatiche.
- **Testo tagliato nei riquadri sul tablet:** sul Lenovo il carattere è più largo e il valore del vento andava a capo, spingendo fuori la riga "Da NO". Ora valori e righe secondarie non vanno mai a capo (`white-space: nowrap`) e la funzione `fitTiles()` controlla ogni riquadro dopo ogni aggiornamento: se qualcosa sborda, riduce il contenuto di quel riquadro (`zoom` tramite la variabile `--k`) a passi del 5%, fino al 55%. Il titolo del riquadro non viene ridotto. Non togliere il `nowrap`: senza, il testo va a capo invece di rimpicciolirsi.

---

## Tablet

- App installata da Chrome (⋮ → Installa app / Aggiungi a schermata Home).
- Schermo sempre acceso: Screen Wake Lock API (pallino verde; toccare lo schermo una volta all'avvio) + Opzioni sviluppatore → "Rimani attivo" con il caricatore collegato.
- Luminosità adattiva attiva nelle impostazioni Display.

---

## Camera (Pixel 8)

Pagina separata `camera.html` (indirizzo: https://meteo-marchionni.pages.dev/camera.html), aggiunta il 25/11/2026. Non tocca `index.html` e usa lo **stesso Worker** (stessa origine, quindi `ALLOWED_ORIGINS` non va cambiato).

- **Layout (orizzontale, pensato per 914×411 px CSS):** a sinistra riquadro **Fuori** (temperatura con freccia della tendenza, umidità, min/max); al centro lo **Shiba** con sotto ora e data piccole (opzione scelta il 25/11/2026: la precedenza resta alle temperature); a destra riquadro **Camera** (temperatura, umidità, giudizio di comfort). In basso una striscia con pressione e tendenza, previsione di domani e dopodomani (Visual Crossing, riserva Open-Meteo), alba e tramonto; nell'angolo il pallino dello schermo sempre acceso.
- **Shiba, versione del 28/11/2026** (vale per camera e salotto; sostituisce le fasce descritte sotto): 15 immagini in `shiba/`. Precedenza: notte → `dorme` oppure `dorme-estate` (se la camera, o fuori in mancanza del sensore, è ≥ `DOG_NIGHT_WARM` 22 °C; solo Pixel) · `temporale` (previsione dell'ora in corso con temporale) · `pioggia` (cappello-ombrello: l'ombrello tenuto con la zampa usciva sempre con 5 zampe) · `neve` · `vento` (raffica ≥ `DOG_WIND` 40) · temperatura esterna: ≥36 `torrido` (ventilatore) · ≥30 `caldo` · ≥22 `maglietta` · ≥15 `giubbotto` (jeans e cappellino) · ≥10 `fresco` · ≥0 `freddo` · sotto `gelo` (soglie `DOG_TORRID`, `DOG_HOT`, `DOG_WARM`, `DOG_COOL`, `DOG_COLD`, `DOG_FROST`). `normale` resta solo se manca la temperatura. La nebbia è stata scartata (la stazione non la misura e la previsione non è affidabile).
- **Shiba vestito secondo il tempo:** immagini PNG con sfondo trasparente nella cartella `shiba/`: `pioggia`, `neve`, `vento`, `caldo`, `freddo`, `fresco`, `normale`, `dorme` (`.png`). Precedenza: notte → `dorme`; stazione che misura pioggia (`rain_rate` > 0, oppure neve se ≤ 1 °C) → `pioggia`; previsione dell'ora in corso con neve → `neve`; con pioggia, solo se la stazione non dà il dato → `pioggia`; vento medio ≥ 60% di `DOG_WIND` e raffica ≥ `DOG_WIND` → `vento`; poi temperatura esterna: ≥ `DOG_HOT` (27) `caldo`, < `DOG_COLD` (8) `freddo`, < `DOG_COOL` (16) `fresco`, altrimenti `normale`. Immagini ricavate il 25/11/2026 da un unico "foglio" (rigenerato lo stesso giorno: nella prima versione lo Shiba con l’ombrello aveva 5 zampe; ritaglio con margine oltre la cella per non tagliare le code) generato con le foto del cane (sfondo verde tolto, stessa inquadratura per tutte, circa 480×490 px). Colonna centrale stretta (`1fr 0.62fr 1fr`) per dare la precedenza alle temperature; didascalia nascosta. Se un’immagine manca si usa `normale.png`, e se manca anche quella un segnaposto con le emoji. Di notte l'immagine è grigia e scura. Prova di uno stato: `?shiba=pioggia`.
- **Dati della camera inventati** finché non c'è il GW1200: `CONFIG.INDOOR_DEMO: true` (valori che oscillano lentamente, etichetta "DEMO"). Da collegare al sensore interno tramite il Worker.
- **Modalità notte** (`NIGHT_FROM`–`NIGHT_TO`, predefinito 22:30–07:00): niente riquadri né striscia, testo rosso tenue su nero, emoji spente. Un tocco mostra la vista di giorno per `NIGHT_PEEK_S` secondi. Prove: `?night=1` / `?night=0`.
- **Anti burn-in (OLED):** sfondo nero puro, testo non bianco pieno, e ogni minuto la pagina si sposta di 1/100 dell'altezza in un giro di 9 posizioni (`pixelShift()`).
- **Comfort:** `COMFORT_T` 17–22 °C e `COMFORT_RH` 40–60% → "Comfort ideale", altrimenti "Fresca", "Aria secca", "Aria umida"…
- **Storico** di temperatura e pressione con le stesse chiavi del salotto (`tempHist_<stazione>`, `pressHist_<stazione>`); frecce dopo 30-60 minuti di pagina aperta. L'altezza memorizzata usa la chiave `goodHeightCamera`.
- Come il salotto: `APP_VERSION` propria (da cambiare a ogni modifica di `camera.html`), aggiornamento automatico ogni 15 minuti, ricarica giornaliera, Wake Lock (pallino verde nella striscia). `?demo=1` rende finti anche i dati esterni.
- **Schermo sempre acceso più robusto** (26/11/2026, anche nel salotto): Chrome può revocare il Wake Lock in silenzio (risparmio energetico, finestre di sistema, ricariche della pagina). Le pagine lo richiedono di nuovo 1,5 s dopo una revoca e comunque a ogni giro del timer (1 min camera, 30 s salotto). Sul Pixel ogni evento va in un registro (`localStorage`, chiave `wlLog`, ultimi 30): aprire `camera?diag=1` per vederlo. Dal 27/11/2026 il registro annota anche pagina nascosta/visibile, batteria (percentuale, in carica o no, ricarica interrotta/ripresa) e "pagina riaperta: ultima attività alle…" (chiave `wlAlive`, aggiornata ogni minuto).
- **Schermo intero al primo tocco** (30/11/2026): nei browser con la barra (es. Silk sull'Echo Show) un tocco sulla pagina la porta a schermo intero; nell'app installata (Pixel) non fa nulla.
- **Sul Pixel:** aprire l'indirizzo in Chrome → ⋮ → Installa app; Impostazioni → Batteria → Ottimizzazione ricarica → Limita all'80%; Opzioni sviluppatore → Rimani attivo; luminosità adattiva attiva.

---

## Skill Alexa "meteo di casa" (Echo Show in cucina)

Skill **privata** (fase di sviluppo, attiva solo sull'account di casa), creata il 30/11/2026. File nel repository: `alexa-skill/index.js` (codice) e `alexa-skill/interaction-model.json` (modello vocale).

- **"Alexa, apri meteo di casa"**: sugli Echo con schermo apre a schermo intero `camera?stanza=salotto&night=0&alexa=1` (Fuori · Shiba · **Salotto**, senza modalità notte) con la *Alexa Web API for Games* (direttiva `Alexa.Presentation.HTML.Start`, `timeoutInSeconds: 1800`; il dispositivo può chiudere prima). Sugli Echo senza schermo legge le temperature.
- **"Alexa, chiedi a meteo di casa quanti gradi ci sono"** (e simili): legge fuori, salotto, camera e umidità esterna, dal Worker.
- Routine consigliata nell'app Alexa: *Quando dici* "mostrami il meteo di casa" → azione *Personalizzata* "apri meteo di casa".
- Opzioni della pagina `camera`: `?stanza=salotto` (riquadro destro = sensore del gateway; niente valori DEMO), `?night=0` (mai modalità notte), `?alexa=1` (carica la libreria `alexa-html.js` e chiama `Alexa.create`).
- Creazione: developer.amazon.com → Alexa Developer Console → *Create skill*: nome "Meteo di casa", lingua Italiano, modello *Custom*, hosting *Alexa-hosted (Node.js)*, *Start from scratch*. Poi: *Build → Interaction Model → JSON Editor* (incollare `interaction-model.json`, *Save*, *Build*); *Build → Interfaces → Alexa Web API for Games* attivo (*Save*, *Build*); *Code → lambda/index.js* (incollare `alexa-skill/index.js`, *Save*, *Deploy*); *Test → Development*.

---

## Idee per il futuro

- Cercare una fonte gratuita con previsioni a 15-30 minuti più affidabile di quelle provate.
