/**
 * Skill Alexa "meteo di casa" (privata, Alexa-hosted, Node.js).
 *
 * - "Alexa, apri meteo di casa": sugli Echo con schermo apre la dashboard a schermo intero
 *   (pagina camera con il salotto al posto della camera, senza modalità notte);
 *   sugli Echo senza schermo legge le temperature.
 * - "Alexa, chiedi a meteo di casa quanti gradi ci sono": legge le temperature.
 *
 * I dati arrivano dallo stesso Worker usato da tablet e Pixel.
 * Da incollare nel file lambda/index.js della skill (vedi PROGETTO.md, sezione "Skill Alexa").
 */
const Alexa = require('ask-sdk-core');
const https = require('https');

const PAGE = 'https://meteo-marchionni.pages.dev/camera?stanza=salotto&night=0&alexa=1';
const WORKER = 'https://meteo-ponte.andrea-marchionni11.workers.dev';
const TIMEOUT_S = 1800;   // la pagina resta aperta al massimo così (il dispositivo può ridurlo)

function getJson(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { Origin: 'https://meteo-marchionni.pages.dev', Accept: 'application/json' } }, (res) => {
      let body = '';
      res.on('data', (c) => { body += c; });
      res.on('end', () => { try { resolve(JSON.parse(body)); } catch (e) { reject(e); } });
    });
    req.on('error', reject);
    req.setTimeout(5000, () => req.destroy(new Error('timeout')));
  });
}

// "7,1" → "7 virgola 1": Alexa legge meglio i decimali così
const gradi = (v) => {
  const n = parseFloat(v);
  if (!Number.isFinite(n)) return null;
  const r = Math.round(n * 10) / 10;
  return Number.isInteger(r) ? `${r}` : `${String(r).replace('.', ' virgola ')}`;
};

async function testoMeteo() {
  try {
    const j = await getJson(WORKER);
    const d = (j && j.data) || {};
    const parti = [];
    if (gradi(d.temperature)) parti.push(`fuori ci sono ${gradi(d.temperature)} gradi`);
    if (gradi(d.indoor_temperature)) parti.push(`in salotto ${gradi(d.indoor_temperature)}`);
    if (gradi(d.room_temperature)) parti.push(`in camera ${gradi(d.room_temperature)}`);
    if (!parti.length) return 'Non riesco a leggere i dati della stazione di casa.';
    let t = parti.join(', ') + '.';
    if (d.rh) t += ` L'umidità fuori è del ${Math.round(parseFloat(d.rh))} per cento.`;
    return t.charAt(0).toUpperCase() + t.slice(1);
  } catch (e) {
    return 'Non riesco a raggiungere la stazione di casa, riprova tra poco.';
  }
}

const haSchermo = (h) => !!Alexa.getSupportedInterfaces(h.requestEnvelope)['Alexa.Presentation.HTML'];

const LaunchHandler = {
  canHandle: (h) => Alexa.getRequestType(h.requestEnvelope) === 'LaunchRequest',
  async handle(h) {
    if (haSchermo(h)) {
      return h.responseBuilder
        .addDirective({
          type: 'Alexa.Presentation.HTML.Start',
          data: {},
          request: { uri: PAGE, method: 'GET' },
          configuration: { timeoutInSeconds: TIMEOUT_S },
        })
        .getResponse();
    }
    return h.responseBuilder.speak(await testoMeteo()).withShouldEndSession(true).getResponse();
  },
};

const LeggiMeteoHandler = {
  canHandle: (h) => Alexa.getRequestType(h.requestEnvelope) === 'IntentRequest'
    && Alexa.getIntentName(h.requestEnvelope) === 'LeggiMeteoIntent',
  async handle(h) {
    return h.responseBuilder.speak(await testoMeteo()).getResponse();
  },
};

// Messaggi dalla pagina web (non ne usiamo): rispondo senza dire nulla
const HtmlMessageHandler = {
  canHandle: (h) => Alexa.getRequestType(h.requestEnvelope) === 'Alexa.Presentation.HTML.Message',
  handle: (h) => h.responseBuilder.getResponse(),
};

const HelpHandler = {
  canHandle: (h) => Alexa.getRequestType(h.requestEnvelope) === 'IntentRequest'
    && Alexa.getIntentName(h.requestEnvelope) === 'AMAZON.HelpIntent',
  handle: (h) => h.responseBuilder
    .speak('Puoi dire: apri meteo di casa, oppure: chiedi a meteo di casa quanti gradi ci sono.')
    .reprompt('Cosa vuoi sapere?').getResponse(),
};

const StopHandler = {
  canHandle: (h) => Alexa.getRequestType(h.requestEnvelope) === 'IntentRequest'
    && ['AMAZON.StopIntent', 'AMAZON.CancelIntent', 'AMAZON.NavigateHomeIntent'].includes(Alexa.getIntentName(h.requestEnvelope)),
  handle: (h) => h.responseBuilder.withShouldEndSession(true).getResponse(),
};

const FallbackHandler = {
  canHandle: (h) => Alexa.getRequestType(h.requestEnvelope) === 'IntentRequest'
    && Alexa.getIntentName(h.requestEnvelope) === 'AMAZON.FallbackIntent',
  async handle(h) { return h.responseBuilder.speak(await testoMeteo()).getResponse(); },
};

const SessionEndedHandler = {
  canHandle: (h) => Alexa.getRequestType(h.requestEnvelope) === 'SessionEndedRequest',
  handle: (h) => h.responseBuilder.getResponse(),
};

const ErrorHandler = {
  canHandle: () => true,
  handle(h, error) {
    console.log('Errore:', error && error.message);
    return h.responseBuilder.speak('Si è verificato un problema con meteo di casa.').getResponse();
  },
};

exports.handler = Alexa.SkillBuilders.custom()
  .addRequestHandlers(LaunchHandler, LeggiMeteoHandler, HtmlMessageHandler, HelpHandler, StopHandler,
    FallbackHandler, SessionEndedHandler)
  .addErrorHandlers(ErrorHandler)
  .lambda();
