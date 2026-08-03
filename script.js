/*
 * PERSONALIZAÇÃO RÁPIDA
 * 1. Para usar uma música em MP3, coloque o arquivo em assets/audio e informe o caminho abaixo.
 * 2. Para receber confirmações em uma Planilha Google, cole a URL do Apps Script em RSVP_ENDPOINT.
 */
const MUSIC_FILE = "./assets/audio/John-Legend.mp3";
const RSVP_ENDPOINT = "";

const WEDDING_DATE = new Date("2027-06-06T16:30:00-03:00");
const LOCAL_STORAGE_KEY = "weverton-sabrina-confirmacoes";

function twoDigits(value) {
  return String(value).padStart(2, "0");
}

function updateCountdown() {
  const distance = Math.max(0, WEDDING_DATE.getTime() - Date.now());
  const values = {
    days: Math.floor(distance / 86_400_000),
    hours: Math.floor((distance / 3_600_000) % 24),
    minutes: Math.floor((distance / 60_000) % 60),
    seconds: Math.floor((distance / 1_000) % 60),
  };

  document.querySelector("#days").textContent = values.days;
  document.querySelector("#hours").textContent = twoDigits(values.hours);
  document.querySelector("#minutes").textContent = twoDigits(values.minutes);
  document.querySelector("#seconds").textContent = twoDigits(values.seconds);
}

updateCountdown();
window.setInterval(updateCountdown, 1000);

// Carrossel com navegação por botões, teclado e gesto de deslizar.
const gallery = document.querySelector("#gallery");
const slides = [...document.querySelectorAll(".gallery-slide")];
const dots = [...document.querySelectorAll(".gallery-dots button")];
const previousButton = document.querySelector(".gallery-arrow.prev");
const nextButton = document.querySelector(".gallery-arrow.next");
let currentSlide = 0;
let touchStart = null;
let carouselTimer;

function showSlide(index) {
  currentSlide = (index + slides.length) % slides.length;

  slides.forEach((slide, slideIndex) => {
    const isActive = slideIndex === currentSlide;
    slide.classList.toggle("is-active", isActive);
    slide.setAttribute("aria-hidden", String(!isActive));
  });

  dots.forEach((dot, dotIndex) => {
    const isActive = dotIndex === currentSlide;
    dot.classList.toggle("is-active", isActive);
    if (isActive) {
      dot.setAttribute("aria-current", "true");
    } else {
      dot.removeAttribute("aria-current");
    }
  });
}

function restartCarousel() {
  window.clearInterval(carouselTimer);
  carouselTimer = window.setInterval(() => showSlide(currentSlide + 1), 6500);
}

previousButton.addEventListener("click", () => {
  showSlide(currentSlide - 1);
  restartCarousel();
});

nextButton.addEventListener("click", () => {
  showSlide(currentSlide + 1);
  restartCarousel();
});

dots.forEach((dot, index) => {
  dot.addEventListener("click", () => {
    showSlide(index);
    restartCarousel();
  });
});

gallery.tabIndex = 0;
gallery.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") {
    showSlide(currentSlide - 1);
    restartCarousel();
  }
  if (event.key === "ArrowRight") {
    showSlide(currentSlide + 1);
    restartCarousel();
  }
});

gallery.addEventListener(
  "touchstart",
  (event) => {
    touchStart = event.touches[0].clientX;
  },
  { passive: true },
);

gallery.addEventListener(
  "touchend",
  (event) => {
    if (touchStart === null) return;
    const distance = touchStart - event.changedTouches[0].clientX;
    if (Math.abs(distance) > 48) {
      showSlide(currentSlide + (distance > 0 ? 1 : -1));
      restartCarousel();
    }
    touchStart = null;
  },
  { passive: true },
);

restartCarousel();

// Música: usa o MP3 configurado ou uma melodia ambiente gerada pelo navegador.
const musicButton = document.querySelector("#music-button");
const musicIcon = musicButton.querySelector(".music-icon");
const musicLabel = musicButton.querySelector(".music-label");
let customAudio = MUSIC_FILE ? new Audio(MUSIC_FILE) : null;
let musicContext = null;
let musicTimer = null;
let musicPlaying = false;

if (customAudio) {
  customAudio.loop = true;
  customAudio.volume = 0.45;
}

function scheduleMusicPhrase(context) {
  const progression = [
    [261.63, 329.63, 392.0],
    [220.0, 261.63, 329.63],
    [174.61, 220.0, 261.63],
    [196.0, 246.94, 293.66],
  ];
  const phraseStart = context.currentTime + 0.08;

  progression.forEach((chord, chordIndex) => {
    chord.forEach((frequency, noteIndex) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const start = phraseStart + chordIndex * 3.2 + noteIndex * 0.18;
      const end = start + 3.5;

      oscillator.type = noteIndex === 0 ? "sine" : "triangle";
      oscillator.frequency.value = frequency / (noteIndex === 0 ? 2 : 1);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(noteIndex === 0 ? 0.025 : 0.012, start + 0.7);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(start);
      oscillator.stop(end + 0.05);
    });
  });
}

function setMusicState(isPlaying) {
  musicPlaying = isPlaying;
  musicButton.setAttribute("aria-pressed", String(isPlaying));
  musicIcon.classList.toggle("is-playing", isPlaying);
  musicLabel.textContent = isPlaying ? "Pausar música" : "Ouvir nossa música";
}

async function startGeneratedMusic() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    throw new Error("Seu navegador não oferece suporte à reprodução de áudio.");
  }

  musicContext = new AudioContextClass();
  await musicContext.resume();
  scheduleMusicPhrase(musicContext);
  musicTimer = window.setInterval(() => scheduleMusicPhrase(musicContext), 12_800);
}

async function stopMusic() {
  if (customAudio) {
    customAudio.pause();
  }
  if (musicTimer) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
  if (musicContext) {
    await musicContext.close();
    musicContext = null;
  }
  setMusicState(false);
}

musicButton.addEventListener("click", async () => {
  if (musicPlaying) {
    await stopMusic();
    return;
  }

  try {
    if (customAudio) {
      await customAudio.play();
    } else {
      await startGeneratedMusic();
    }
    setMusicState(true);
  } catch (error) {
    console.error(error);
    musicLabel.textContent = "Não foi possível tocar";
  }
});

window.addEventListener("pagehide", () => {
  void stopMusic();
});

// Animações discretas ao entrar na tela.
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 },
  );
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

// Máscara simples de WhatsApp.
const phoneInput = document.querySelector("#phone");
phoneInput.addEventListener("input", () => {
  const digits = phoneInput.value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) {
    phoneInput.value = digits;
  } else if (digits.length <= 7) {
    phoneInput.value = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  } else {
    phoneInput.value = `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
});

// Confirmação de presença.
const rsvpForm = document.querySelector("#rsvp-form");
const formStatus = document.querySelector("#form-status");
const submitButton = rsvpForm.querySelector(".submit-button");

function showFormStatus(type, message) {
  formStatus.hidden = false;
  formStatus.className = `form-status ${type}`;
  formStatus.textContent = message;
}

function saveConfirmationLocally(payload) {
  const saved = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || "[]");
  saved.push(payload);
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(saved));
}

rsvpForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  submitButton.disabled = true;
  submitButton.textContent = "Enviando...";
  formStatus.hidden = true;

  const payload = Object.fromEntries(new FormData(rsvpForm).entries());
  payload.createdAt = new Date().toISOString();

  try {
    if (RSVP_ENDPOINT) {
      await fetch(RSVP_ENDPOINT, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });
    } else {
      saveConfirmationLocally(payload);
    }

    const message =
      payload.attendance === "sim"
        ? "Presença confirmada. Será uma alegria celebrar com você!"
        : "Resposta registrada. Agradecemos por nos avisar com carinho.";
    showFormStatus("success", message);
    rsvpForm.reset();
  } catch (error) {
    console.error(error);
    showFormStatus("error", "Não foi possível enviar. Tente novamente em alguns instantes.");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Enviar confirmação";
  }
});
