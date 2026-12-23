"use strict";

// Add confirmed event details here; leave a value blank until it is known.
const eventDetails = {
  date: "2027-01-31T09:30:00+08:00",
  time: "9:30 AM",
  church: "Our Lady of Fatima Parish",
  address: "Bacood, Manila",
  mapPlaceName: "Our Lady of Fatima Parish - Bacood",
  mapUrl: "https://maps.app.goo.gl/HKNGB1onc69GvXRB8",
  mapEmbedUrl: "https://maps.google.com/maps?q=14.591832,121.0196412&z=16&output=embed",
  mapCoordinates: "14.591832 N | 121.0196412 E",
  reception: "Bacood, Brgy. 623, Makisig Street",
  receptionTime: "12:30 PM"
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const openingScreen = $("#opening-screen");
const enterButton = $("#enter-invitation");
const appShell = [$(".site-header"), $("main"), $(".site-footer")];

document.body.classList.add("gate-active");
enterButton.focus({ preventScroll: true });

enterButton.addEventListener("click", () => {
  openingScreen.setAttribute("aria-hidden", "true");
  document.body.classList.add("entered");
  document.body.classList.remove("gate-active");
  appShell.forEach((element) => element.removeAttribute("inert"));
  window.history.replaceState(null, "", "#home");
  document.documentElement.style.scrollBehavior = "auto";
  window.scrollTo(0, 0);
  window.setTimeout(() => document.documentElement.style.removeProperty("scroll-behavior"), 0);
  openingScreen.classList.add("is-leaving");
  $("#hero-title").setAttribute("tabindex", "-1");
  window.setTimeout(() => {
    openingScreen.hidden = true;
    $("#hero-title").focus({ preventScroll: true });
  }, 820);
  launchConfetti(34);
});

document.addEventListener("keydown", (event) => {
  if (!document.body.classList.contains("gate-active")) return;
  if (event.key !== "Tab") return;
  const focusableElements = $$("button:not([disabled])", openingScreen);
  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];
  if (event.shiftKey && document.activeElement === firstElement) {
    event.preventDefault();
    lastElement.focus();
  } else if (!event.shiftKey && document.activeElement === lastElement) {
    event.preventDefault();
    firstElement.focus();
  }
});

const typewriter = $("[data-typewriter]");
const typewriterText = typewriter.textContent;
typewriter.setAttribute("aria-label", typewriterText);
if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  typewriter.textContent = typewriterText;
} else {
  typewriter.textContent = "";
  let typedCharacters = 0;
  const typewriterTimer = window.setInterval(() => {
    typewriter.textContent = typewriterText.slice(0, typedCharacters + 1);
    typedCharacters += 1;
    if (typedCharacters >= typewriterText.length) window.clearInterval(typewriterTimer);
  }, 34);
}

const menuToggle = $(".menu-toggle");
const primaryNav = $("#primary-nav");

function closeMenu() {
  menuToggle.setAttribute("aria-expanded", "false");
  primaryNav.classList.remove("is-open");
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  primaryNav.classList.toggle("is-open", !isOpen);
});

$$(".primary-nav a").forEach((link) => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

const themeToggle = $("#theme-toggle");
const themeStorageKey = "rhion-invitation-theme";

function updateThemeButton() {
  const isDark = document.body.classList.contains("dark-mode");
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  $(".tool-label", themeToggle).textContent = isDark ? "Light mode" : "Dark mode";
}

try {
  if (localStorage.getItem(themeStorageKey) === "dark") document.body.classList.add("dark-mode");
} catch (error) {
  console.error("Unable to read the saved color theme from this browser.", error);
}
updateThemeButton();
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  const theme = document.body.classList.contains("dark-mode") ? "dark" : "light";
  updateThemeButton();
  try {
    localStorage.setItem(themeStorageKey, theme);
  } catch (error) {
    console.error("Unable to save the color theme in this browser.", error);
  }
});

const musicButtons = $$(".music-toggle");
const musicStatus = $("#music-status");
const christeningMusic = $("#christening-music");
let musicIsPlaying = false;

function updateMusicButtons() {
  musicButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(musicIsPlaying));
    button.setAttribute("aria-label", musicIsPlaying ? "Turn christening music off" : "Turn christening music on");
  });
}

function removeAutoplayFallback() {
  document.removeEventListener("pointerdown", startMusicAfterInteraction);
  document.removeEventListener("keydown", startMusicAfterInteraction);
}

let musicStartPending = false;
async function startMusic() {
  if (musicIsPlaying || musicStartPending) return;
  musicStartPending = true;
  try {
    await christeningMusic.play();
    musicIsPlaying = true;
    updateMusicButtons();
    musicStatus.textContent = "Christening instrumental music is on.";
    removeAutoplayFallback();
  } catch (error) {
    if (error.name !== "NotAllowedError") {
      console.error("Unable to play the christening music file.", error);
      musicStatus.textContent = "Christening music could not play in this browser.";
    }
  } finally {
    musicStartPending = false;
  }
}

function startMusicAfterInteraction() {
  void startMusic();
}

async function toggleMusic() {
  if (musicIsPlaying) {
    christeningMusic.pause();
    musicIsPlaying = false;
    updateMusicButtons();
    musicStatus.textContent = "Christening music off.";
    removeAutoplayFallback();
    return;
  }

  try {
    await christeningMusic.play();
    musicIsPlaying = true;
    updateMusicButtons();
    musicStatus.textContent = "Christening instrumental music is on.";
    removeAutoplayFallback();
  } catch (error) {
    console.error("Unable to play the christening music file.", error);
    musicStatus.textContent = "Christening music could not play in this browser.";
  }
}

musicButtons.forEach((button) => button.addEventListener("click", toggleMusic));
document.addEventListener("pointerdown", startMusicAfterInteraction);
document.addEventListener("keydown", startMusicAfterInteraction);
void startMusic();

function setText(selector, value, fallback) {
  const element = $(selector);
  if (element) element.textContent = value || fallback;
}

function applyEventDetails() {
  setText("#event-time", eventDetails.time, "Time to be announced");
  setText("#hero-event-time", eventDetails.time, "Time to be announced");
  setText("#event-church", eventDetails.church, "Church details to follow");
  setText("#event-address", eventDetails.address, "We look forward to sharing the location.");
  setText("#event-reception", eventDetails.reception, "Reception details to follow");
  setText("#event-reception-time", eventDetails.receptionTime, "Reception time to be announced");
  setText("#location-church", [eventDetails.church, eventDetails.address].filter(Boolean).join(", "), "Church details to follow");
  setText("#location-church-time", eventDetails.time, "Time to be announced");
  setText("#location-reception", eventDetails.reception, "Reception details to follow");
  setText("#location-reception-time", eventDetails.receptionTime, "Reception time to be announced");
  setText("#map-place-name", eventDetails.mapPlaceName, "Church details to follow");
  setText("#map-coordinates", eventDetails.mapCoordinates, "");

  const dateElement = $("#event-date");
  const directions = $("#directions-link");
  if (eventDetails.date) {
    const parsedDate = new Date(eventDetails.date);
    if (Number.isNaN(parsedDate.getTime())) {
      console.error("Invalid baptism date. Use an ISO date/time, for example 2027-06-12T10:00:00+08:00.");
      setText("#countdown-note", "", "The date could not be read. Please check the eventDetails.date value in script.js.");
    } else {
      dateElement.textContent = new Intl.DateTimeFormat(undefined, {
        weekday: "long", year: "numeric", month: "long", day: "numeric"
      }).format(parsedDate);
      setText("#hero-event-date", new Intl.DateTimeFormat(undefined, {
        year: "numeric", month: "long", day: "numeric"
      }).format(parsedDate), "Date to be announced");
      startCountdown(parsedDate);
    }
  }

  if (eventDetails.address && eventDetails.mapUrl && eventDetails.mapEmbedUrl) {
    directions.href = eventDetails.mapUrl;
    directions.removeAttribute("aria-disabled");
    directions.removeAttribute("tabindex");
    directions.classList.remove("is-disabled");
    $("#church-map").src = eventDetails.mapEmbedUrl;
  }
}

function startCountdown(targetDate) {
  const fields = {
    days: $('[data-time="days"]'),
    hours: $('[data-time="hours"]'),
    minutes: $('[data-time="minutes"]'),
    seconds: $('[data-time="seconds"]')
  };
  const note = $("#countdown-note");
  note.textContent = "Counting down to Rhion's baptism.";

  function update() {
    const remaining = targetDate.getTime() - Date.now();
    if (remaining <= 0) {
      Object.values(fields).forEach((field) => { field.textContent = "00"; });
      note.textContent = "Today is Rhion's special day!";
      return;
    }
    const seconds = Math.floor(remaining / 1000);
    fields.days.textContent = String(Math.floor(seconds / 86400)).padStart(2, "0");
    fields.hours.textContent = String(Math.floor((seconds % 86400) / 3600)).padStart(2, "0");
    fields.minutes.textContent = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
    fields.seconds.textContent = String(seconds % 60).padStart(2, "0");
  }

  update();
  if (targetDate.getTime() > Date.now()) window.setInterval(update, 1000);
}

applyEventDetails();
$("#current-year").textContent = String(new Date().getFullYear());

const revealElements = $$(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

const galleryGrid = $("#gallery-grid");
const lightbox = $("#lightbox");
const lightboxImage = $("#lightbox-image");
const lightboxCaption = $("#lightbox-caption");

function showLightbox(src, caption) {
  lightboxImage.src = src;
  lightboxImage.alt = caption;
  lightboxCaption.textContent = caption;
  lightbox.showModal();
}

$$(".gallery-photo", galleryGrid).forEach((card) => {
  const image = $("img", card);
  const caption = $(".gallery-caption", card);
  card.addEventListener("click", () => showLightbox(image.src, caption.textContent));
});
$(".lightbox-close").addEventListener("click", () => lightbox.close());
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) lightbox.close();
});
lightbox.addEventListener("close", () => { lightboxImage.removeAttribute("src"); });

const memoryForm = $("#memory-form");
const memoryList = $("#memory-list");
const memoryStatus = $("#memory-status");
const memoryStorageKey = "rhion-baptism-greetings";

function readGreetings() {
  try {
    const saved = localStorage.getItem(memoryStorageKey);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) throw new TypeError("Saved greetings are not a list.");
    return parsed.filter((item) => item && typeof item.name === "string" && typeof item.message === "string");
  } catch (error) {
    console.error("Unable to read saved greetings from this browser.", error);
    memoryStatus.textContent = "Saved notes couldn't be loaded from this browser.";
    return [];
  }
}

function displayGreeting(greeting) {
  const card = document.createElement("article");
  card.className = "memory-card";
  const message = document.createElement("p");
  message.textContent = `“${greeting.message}”`;
  const author = document.createElement("strong");
  author.textContent = greeting.name;
  card.append(message, author);
  memoryList.prepend(card);
}

let greetings = readGreetings();
greetings.forEach(displayGreeting);

memoryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(memoryForm);
  const greeting = {
    name: String(formData.get("name")).trim(),
    message: String(formData.get("message")).trim(),
    createdAt: new Date().toISOString()
  };
  if (!greeting.name || !greeting.message) {
    memoryStatus.textContent = "Please add your name and a short blessing.";
    return;
  }
  greetings = [greeting, ...greetings].slice(0, 30);
  try {
    localStorage.setItem(memoryStorageKey, JSON.stringify(greetings));
    displayGreeting(greeting);
    memoryForm.reset();
    memoryStatus.textContent = "Your note has been saved in this browser. Thank you!";
    launchConfetti(22);
  } catch (error) {
    console.error("Unable to save the greeting in this browser.", error);
    greetings = greetings.filter((item) => item !== greeting);
    memoryStatus.textContent = "Your browser couldn't save the note. Check storage settings and try again.";
  }
});

const shootButton = $("#shoot-button");
const scoreNumber = $("#score-number");
const scoreMessage = $("#score-message");
const scoreSection = $(".score-section");
const shotHoop = $("#shot-hoop");
const shotRim = $(".shot-rim", shotHoop);
let score = 1;

function launchBasketball() {
  const sectionBounds = scoreSection.getBoundingClientRect();
  const buttonBounds = shootButton.getBoundingClientRect();
  const rimBounds = shotRim.getBoundingClientRect();
  const startX = buttonBounds.left + buttonBounds.width / 2 - sectionBounds.left;
  const startY = buttonBounds.top + buttonBounds.height / 2 - sectionBounds.top;
  const endX = rimBounds.left + rimBounds.width / 2 - sectionBounds.left;
  const endY = rimBounds.top + rimBounds.height / 2 - sectionBounds.top;
  const arc = Math.max(90, Math.min(175, Math.abs(endY - startY) * .45 + 55));
  const ball = document.createElement("span");
  ball.className = "shooting-ball";
  ball.setAttribute("aria-hidden", "true");
  ball.style.setProperty("--shot-start-x", `${startX}px`);
  ball.style.setProperty("--shot-start-y", `${startY}px`);
  ball.style.setProperty("--shot-mid-x", `${(startX + endX) / 2}px`);
  ball.style.setProperty("--shot-mid-y", `${(startY + endY) / 2 - arc}px`);
  ball.style.setProperty("--shot-end-x", `${endX}px`);
  ball.style.setProperty("--shot-end-y", `${endY}px`);
  ball.style.setProperty("--shot-drop-y", `${endY + 34}px`);
  ball.addEventListener("animationend", (event) => {
    if (event.animationName !== "basketball-shot-flight") return;
    ball.remove();
    shotHoop.classList.remove("is-scored");
    void shotHoop.offsetWidth;
    shotHoop.classList.add("is-scored");
    window.setTimeout(() => shotHoop.classList.remove("is-scored"), 500);
  }, { once: true });
  scoreSection.append(ball);
}

shootButton.addEventListener("click", () => {
  score += 2;
  scoreNumber.textContent = String(score).padStart(2, "0");
  scoreNumber.classList.remove("shooting");
  void scoreNumber.offsetWidth;
  scoreNumber.classList.add("shooting");
  scoreMessage.textContent = score === 3 ? "Nothing but blessings!" : "Another wish for Rhion's bright future!";
  launchBasketball();
  launchConfetti(12);
});

$$(".gift-card").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    card.style.setProperty("--tilt-x", `${x * 7}deg`);
    card.style.setProperty("--tilt-y", `${y * -7}deg`);
  });
  card.addEventListener("pointerleave", () => {
    card.style.removeProperty("--tilt-x");
    card.style.removeProperty("--tilt-y");
  });
  card.addEventListener("click", () => card.classList.toggle("is-selected"));
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      card.click();
    }
  });
});

const confettiLayer = $("#confetti-layer");
function launchConfetti(count = 24) {
  const colors = ["#65b5e3", "#d8efff", "#142b4a", "#ffffff"];
  for (let index = 0; index < count; index += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.backgroundColor = colors[index % colors.length];
    piece.style.setProperty("--drift", `${Math.random() * 150 - 75}px`);
    piece.style.setProperty("--spin", `${Math.random() * 720 - 360}deg`);
    piece.style.setProperty("--fall-time", `${1.4 + Math.random() * 1.4}s`);
    confettiLayer.append(piece);
    piece.addEventListener("animationend", () => piece.remove(), { once: true });
  }
}

$("#view-invitation").addEventListener("click", () => launchConfetti(18));

const progressBar = $("#scroll-progress-bar");
const floatingTop = $(".floating-top");
const heroCourt = $(".hero-court");
let scrollUpdatePending = false;

function updateScrollEffects() {
  if (scrollUpdatePending) return;
  scrollUpdatePending = true;
  window.requestAnimationFrame(() => {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
    progressBar.style.width = `${Math.min(1, Math.max(0, progress)) * 100}%`;
    floatingTop.classList.toggle("is-visible", window.scrollY > 560);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      heroCourt.style.transform = `translateY(${Math.min(window.scrollY * .12, 90)}px)`;
    }
    scrollUpdatePending = false;
  });
}

window.addEventListener("scroll", updateScrollEffects, { passive: true });
window.addEventListener("resize", updateScrollEffects, { passive: true });
updateScrollEffects();
