// ===============================
// 1. PRENDIAMO GLI ELEMENTI DAL DOM
// ===============================

// Schermate
const screenConsent = document.getElementById("screen-consent");
const screenIntro   = document.getElementById("screen-intro");
const screenGame    = document.getElementById("screen-game");
const screenResult  = document.getElementById("screen-result");

// Form dati base + privacy
const consentForm       = document.getElementById("consent-form");
const firstNameInput    = document.getElementById("first-name");
const lastNameInput     = document.getElementById("last-name");
const emailInput        = document.getElementById("email");
const privacyCheckbox   = document.getElementById("privacy-consent");
const marketingCheckbox = document.getElementById("marketing-consent");

// Form dati utente gioco (nickname ecc.)
const playerForm    = document.getElementById("player-form");
const nicknameInput = document.getElementById("nickname");
const genderInput   = document.getElementById("gender");
const ageInput      = document.getElementById("age");
const sportInput    = document.getElementById("sport");

// Elementi della schermata di gioco
const startRoundBtn    = document.getElementById("start-round");
const clickArea        = document.getElementById("click-area");
const clickMessage     = document.getElementById("click-message");
const gameInstructions = document.getElementById("game-instructions");
const feedbackEl       = document.getElementById("feedback");
const backToIntroBtn   = document.getElementById("back-to-intro");
const lightElements    = document.querySelectorAll(".light");

// Elementi della schermata risultato
const resultNicknameEl      = document.getElementById("result-nickname");
const resultTimeEl          = document.getElementById("result-time");
const resultBenchmarkTextEl = document.getElementById("result-benchmark-text");
const resultCommentEl       = document.getElementById("result-comment");
const playAgainBtn          = document.getElementById("play-again");
const goHomeBtn             = document.getElementById("go-home");

// ===============================
// 2. VARIABILI DI STATO
// ===============================

// Profilazione utente completa: dati + consensi + gioco
let userProfile = {
  firstName: "",
  lastName: "",
  email: "",
  privacyAccepted: false,
  marketingAccepted: false,
  nickname: "",
  gender: "",
  age: "",
  sport: ""
};

let gameActive       = false; // round in corso?
let canClick         = false; // posso cliccare validamente?
let startTime        = 0;     // quando parte il cronometro
let reactionTime     = 0;     // tempo di reazione (ms)
let sequenceIntervalId = null;
let randomTimeoutId    = null;

// Tempi di riferimento (millisecondi) per ciascuno sport
const benchmarks = {
  f1:          220, // Formula 1 / Motorsport
  sci:         240, // Sci alpino
  tennis:      230, // Tennis
  calcio:      260, // Calcio
  moto:        230, // Moto / Endurance
  equitazione: 250, // Equitazione (indicativo)
  vela:        250, // Vela (indicativo)
  altro:       250  // Altro / default
};

// ===============================
// 3. FUNZIONI DI UTILITÀ
// ===============================

// Mostra SOLO la schermata passata come argomento
function showScreen(screen) {
  screenConsent.classList.remove("active");
  screenIntro.classList.remove("active");
  screenGame.classList.remove("active");
  screenResult.classList.remove("active");

  screen.classList.add("active");
}

// Spegne tutte le luci
function resetLights() {
  lightElements.forEach(light => light.classList.remove("on"));
}

// Resetta lo stato del round (timers, testi, luci)
function resetRoundState() {
  gameActive   = false;
  canClick     = false;
  startTime    = 0;
  reactionTime = 0;

  feedbackEl.textContent   = "";
  clickMessage.textContent = "Aspetta le luci... non cliccare ancora!";
  gameInstructions.textContent =
    'Quando clicchi su "Pronto", le luci rosse si accenderanno una alla volta. ' +
    "Aspetta che si spengano e poi clicca il più velocemente possibile!";

  clearInterval(sequenceIntervalId);
  clearTimeout(randomTimeoutId);
  resetLights();
}

// ===============================
// 4. FORM DATI BASE + PRIVACY (SCHERMATA 0)
// ===============================

consentForm.addEventListener("submit", function (event) {
  event.preventDefault(); // blocca il refresh

  const firstName = firstNameInput.value.trim();
  const lastName  = lastNameInput.value.trim();
  const email     = emailInput.value.trim();
  const privacyOk = privacyCheckbox.checked;
  const marketingOk = marketingCheckbox.checked;

  if (!firstName || !lastName || !email) {
    alert("Compila nome, cognome ed email per continuare.");
    return;
  }

  if (!privacyOk) {
    alert("Per proseguire è necessario accettare l’informativa privacy.");
    return;
  }

  // Salviamo nel profilo utente
  userProfile.firstName        = firstName;
  userProfile.lastName         = lastName;
  userProfile.email            = email;
  userProfile.privacyAccepted  = privacyOk;
  userProfile.marketingAccepted = marketingOk;

  // (Qui in futuro potresti inviare questi dati a un backend o a un CRM)

  // Passiamo alla schermata del nickname / sport
  showScreen(screenIntro);
});

// ===============================
// 5. FORM DATI GIOCO (SCHERMATA 1)
// ===============================

playerForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const nickname = nicknameInput.value.trim();
  const gender   = genderInput.value;
  const age      = ageInput.value;
  const sport    = sportInput.value;

  if (!nickname || !gender || !age || !sport) {
    alert("Compila tutti i campi per iniziare il test!");
    return;
  }

  userProfile.nickname = nickname;
  userProfile.gender   = gender;
  userProfile.age      = age;
  userProfile.sport    = sport;

  // A questo punto userProfile contiene:
  // - nome, cognome, email, consensi
  // - nickname, genere, età, sport
  // Puoi usare userProfile come oggetto unico da salvare.

  resetRoundState();
  showScreen(screenGame);
});

// ===============================
// 6. AVVIO DEL ROUND: BOTTONE "PRONTO"
// ===============================

startRoundBtn.addEventListener("click", function () {
  if (gameActive) return;

  resetRoundState();
  gameActive = true;
  feedbackEl.textContent = "";
  gameInstructions.textContent =
    "Le luci si accendono una alla volta. Non cliccare finché non si spengono!";

  let currentLight = 0;

  sequenceIntervalId = setInterval(() => {
    if (currentLight < lightElements.length) {
      lightElements[currentLight].classList.add("on");
      currentLight++;
    } else {
      clearInterval(sequenceIntervalId);

      const randomDelay = 1000 + Math.random() * 3000;

      randomTimeoutId = setTimeout(() => {
        resetLights();
        clickMessage.textContent = "CLICCA ORA!";
        feedbackEl.textContent   = "";
        canClick  = true;
        startTime = performance.now();
      }, randomDelay);
    }
  }, 600);
});

// ===============================
// 7. CLICK NELLA ZONA DI GIOCO
// ===============================

clickArea.addEventListener("click", function () {
  if (!gameActive) {
    return;
  }

  if (!canClick) {
    resetRoundState();
    feedbackEl.textContent =
      "PARTENZA ANTICIPATA! Hai cliccato prima che le luci si spegnessero.";
    gameInstructions.textContent =
      "Anticipare il via è tipico di chi ha molta reattività, ma poco controllo. " +
      "Nel Mental Economy Training® lavoriamo proprio sull’equilibrio tra velocità e autocontrollo.";
    return;
  }

  reactionTime = performance.now() - startTime;
  gameActive   = false;
  canClick     = false;

  showResult();
});

// ===============================
// 8. CALCOLO E MOSTRA RISULTATI (SCHERMATA 3)
// ===============================

function showResult() {
  const reactionSeconds = reactionTime / 1000;
  const roundedSeconds  = reactionSeconds.toFixed(3);

  const displayName = userProfile.nickname || userProfile.firstName || "atleta";
  resultNicknameEl.textContent = `Ciao ${displayName}!`;

  resultTimeEl.textContent = roundedSeconds;

  const sportKey  = userProfile.sport;
  const reference = benchmarks[sportKey] || benchmarks.altro;

  const diff = reactionTime - reference;

  let benchmarkText = "";
  let comment       = "";

  if (diff <= -30) {
    benchmarkText =
      "Sei più veloce della media (indicativa) di un atleta élite nel tuo sport.";
    comment =
      "Hai un’ottima prontezza di attivazione! Il passo successivo è lavorare su costanza e gestione della pressione, " +
      "proprio come facciamo nel Mental Economy Training® con piloti, sciatori e tennisti professionisti.";
  } else if (diff > -30 && diff <= 30) {
    benchmarkText =
      "Sei molto vicino ai tempi indicativi di un atleta élite nel tuo sport.";
    comment =
      "La base è davvero buona. Un allenamento mirato può aiutarti a rendere questi tempi stabili anche in condizioni di stress, " +
      "fatica o gare importanti.";
  } else if (diff > 30 && diff <= 80) {
    benchmarkText =
      "Sei un po’ più lento dei tempi indicativi di un atleta élite, ma non di moltissimo.";
    comment =
      "Hai margine di miglioramento sulla rapidità di attivazione. Ridurre anche solo 50–60 millisecondi " +
      "può fare molta differenza in partenza, in discesa o in risposta al servizio.";
  } else {
    benchmarkText =
      "Sei sensibilmente più lento dei tempi indicativi di un atleta élite.";
    comment =
      "Nessun problema: il riflesso è una componente allenabile. Il Mental Economy Training® lavora su " +
      "attivazione mentale, attenzione selettiva e controllo dell’impulsività per avvicinare questi valori.";
  }

  resultBenchmarkTextEl.textContent = benchmarkText;
  resultCommentEl.textContent       = comment;

  showScreen(screenResult);
}

// ===============================
// 9. BOTTONI DI NAVIGAZIONE
// ===============================

backToIntroBtn.addEventListener("click", function () {
  resetRoundState();
  showScreen(screenIntro);
});

playAgainBtn.addEventListener("click", function () {
  resetRoundState();
  showScreen(screenGame);
});

goHomeBtn.addEventListener("click", function () {
  resetRoundState();
  showScreen(screenConsent);
});
