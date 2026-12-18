const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");
const year = document.querySelector("#current-year");
const carousel = document.querySelector("[data-carousel]");

function closeNavigation() {
  if (!menuToggle || !navigation) {
    return;
  }

  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
  navigation.classList.remove("is-open");
}

if (menuToggle && navigation) {
  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation menu" : "Close navigation menu");
    navigation.classList.toggle("is-open", !isExpanded);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      closeNavigation();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      closeNavigation();
      menuToggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) {
      closeNavigation();
    }
  });
}

if (year) {
  year.textContent = String(new Date().getFullYear());
}

document.querySelectorAll("[data-gallery]").forEach((gallery) => {
  const slides = Array.from(gallery.querySelectorAll(".clinic-gallery-slide"));
  const track = gallery.querySelector(".clinic-gallery-track");
  const controls = gallery.querySelector("[data-gallery-controls]");
  const count = gallery.querySelector("[data-gallery-count]");
  const previous = gallery.querySelector("[data-gallery-prev]");
  const next = gallery.querySelector("[data-gallery-next]");

  if (!slides.length || !track || !controls || !count || !previous || !next) {
    return;
  }

  let active = 0;
  function showPhoto(index) {
    active = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${active * 100}%)`;
    slides.forEach((slide, slideIndex) => {
      slide.setAttribute("aria-hidden", String(slideIndex !== active));
    });
    count.textContent = `${String(active + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
  }

  previous.addEventListener("click", () => showPhoto(active - 1));
  next.addEventListener("click", () => showPhoto(active + 1));
  gallery.classList.add("is-enhanced");
  controls.hidden = false;
  showPhoto(0);
});

const pageReveals = document.querySelectorAll(".team-page .team-moment, .team-page .team-profile, .about-page .about-value");

if (pageReveals.length && "IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const pageObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        pageObserver.unobserve(entry.target);
      }
    });
  }, { threshold: .12, rootMargin: "0px 0px -30px 0px" });

  pageReveals.forEach((element) => {
    element.classList.add("page-reveal-ready");
    pageObserver.observe(element);
  });
}

const appointmentForm = document.querySelector("[data-appointment-form]");

if (appointmentForm) {
  const status = document.querySelector("#request-status");
  const submit = appointmentForm.querySelector("[type=submit]");
  const date = appointmentForm.querySelector("#request-date");
  const time = appointmentForm.querySelector("#request-time");
  const fields = {
    name: "request-name",
    contact: "request-contact",
    service: "request-service",
    doctor: "request-doctor",
    preferredDate: "request-date",
    preferredTime: "request-time",
    note: "request-note",
    privacyAccepted: "request-privacy",
  };
  let csrfToken = "";
  let privacyVersion = "1";
  let available = false;

  function setStatus(title, message, state = "") {
    status.dataset.state = state;
    status.querySelector("strong").textContent = title;
    status.querySelector("span").textContent = message;
  }

  function clearErrors() {
    appointmentForm.querySelectorAll(".request-form-error").forEach((error) => error.remove());
    appointmentForm.querySelectorAll("[aria-invalid]").forEach((input) => {
      input.removeAttribute("aria-invalid");
      if (input.dataset.originalDescription) {
        input.setAttribute("aria-describedby", input.dataset.originalDescription);
      } else {
        input.removeAttribute("aria-describedby");
      }
    });
  }

  function showErrors(errors) {
    Object.entries(errors).forEach(([key, message]) => {
      const input = document.getElementById(fields[key]);
      if (!input) return;
      input.dataset.originalDescription = input.getAttribute("aria-describedby") || "";
      input.setAttribute("aria-invalid", "true");
      const error = document.createElement("p");
      error.className = "request-form-error";
      error.id = `request-error-${key}`;
      error.textContent = message;
      input.setAttribute("aria-describedby", [input.dataset.originalDescription, error.id].filter(Boolean).join(" "));
      input.closest(".request-form-field, .request-privacy")?.append(error);
    });
  }

  function localDate() {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Kigali", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
    const part = (type) => parts.find((item) => item.type === type).value;
    return `${part("year")}-${part("month")}-${part("day")}`;
  }

  date.min = localDate();
  function updateTimeMinimum() {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Kigali", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
    const part = (type) => parts.find((item) => item.type === type).value;
    if (date.value === localDate()) time.min = `${part("hour")}:${part("minute")}`;
    else time.removeAttribute("min");
  }
  date.addEventListener("change", updateTimeMinimum);
  updateTimeMinimum();

  async function initializeAppointment() {
    try {
      if (location.protocol === "file:") throw new Error("A website server is required.");
      const response = await fetch("../api/appointment-request.php", { credentials: "same-origin", cache: "no-store" });
      if (!response.ok) throw new Error("Appointment service unavailable.");
      const configuration = await response.json();
      csrfToken = configuration.csrfToken;
      privacyVersion = configuration.privacyVersion || "1";
      available = configuration.enabled === true && Boolean(csrfToken);
      if (!available) {
        setStatus("Online requests are temporarily unavailable.", "Please call or email the clinic to arrange your visit.", "error");
        return;
      }
      submit.disabled = false;
      setStatus("Online appointment requests are available.", "Our team will review your request and contact you to discuss availability. A request is not a confirmed appointment.");
    } catch {
      setStatus("Online requests are temporarily unavailable.", "Please call or email the clinic to arrange your visit.", "error");
    }
  }

  appointmentForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!available || submit.disabled) return;
    clearErrors();
    if (!appointmentForm.reportValidity()) return;

    const data = new FormData(appointmentForm);
    submit.disabled = true;
    submit.textContent = "Sending request…";
    setStatus("Sending your request…", "Please wait while we confirm receipt.");

    try {
      const response = await fetch("../api/appointment-request.php", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
        body: JSON.stringify({
          name: data.get("name"),
          contact: data.get("contact"),
          service: data.get("service"),
          doctor: data.get("doctor"),
          preferredDate: data.get("preferred-date"),
          preferredTime: data.get("preferred-time"),
          note: data.get("note"),
          website: data.get("website"),
          privacyAccepted: data.get("privacy") === "on",
          privacyVersion,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        if (result.fields) showErrors(result.fields);
        setStatus("Your request was not sent.", result.error || "Please try again or call or email the clinic.", "error");
        return;
      }
      if (result.status !== "pending") throw new Error("Receipt not confirmed.");
      setStatus("Thank you. Your request has been received for review.", `The clinic team will contact you to discuss availability. Your appointment is not confirmed yet.${result.reference ? ` Reference: ${result.reference}.` : ""}`, "success");
      appointmentForm.reset();
    } catch {
      setStatus("We could not confirm receipt.", "Please try again or call or email the clinic. Do not assume your appointment is confirmed.", "error");
    } finally {
      submit.disabled = !available;
      submit.textContent = "Send appointment request";
    }
  });

  initializeAppointment();
}

function createClinicChat() {
  const chat = document.createElement("aside");
  chat.className = "clinic-chat";
  chat.setAttribute("aria-label", "Nora Dental Clinic virtual assistant");
  chat.innerHTML = `
    <button class="clinic-chat-toggle" type="button" aria-expanded="false" aria-controls="clinic-chat-panel">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-8 8 9 9 0 0 1-3.4-.7L4 20l1.2-4.6A8 8 0 1 1 20 11.5Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 11.5h.01M12 11.5h.01M16 11.5h.01" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>
      <span>Chat with us</span>
    </button>
    <section class="clinic-chat-panel" id="clinic-chat-panel" aria-labelledby="clinic-chat-title" hidden>
      <header class="clinic-chat-header">
        <div><span>Nora Dental Clinic</span><h2 id="clinic-chat-title">How can we help?</h2></div>
        <button class="clinic-chat-close" type="button" aria-label="Close chat">×</button>
      </header>
      <div class="clinic-chat-messages" role="log" aria-live="polite" aria-relevant="additions"></div>
      <div class="clinic-chat-shortcuts" aria-label="Suggested questions">
        <button type="button" data-chat-question="Appointments">Appointments</button>
        <button type="button" data-chat-question="Services">Services</button>
        <button type="button" data-chat-question="Location">Location</button>
        <button type="button" data-chat-question="Doctors">Doctors</button>
        <button type="button" data-chat-question="About">About</button>
        <button type="button" data-chat-question="Contact">Contact</button>
      </div>
      <form class="clinic-chat-form">
        <label class="visually-hidden" for="clinic-chat-input">Your question</label>
        <input id="clinic-chat-input" type="text" maxlength="240" placeholder="Ask us a question…" autocomplete="off" required>
        <button type="submit" aria-label="Send message">→</button>
      </form>
      <p class="clinic-chat-notice">Automated general information only. No medical advice or chat history is stored.</p>
    </section>`;
  document.body.append(chat);
  document.body.classList.add("has-clinic-chat");

  const toggle = chat.querySelector(".clinic-chat-toggle");
  const panel = chat.querySelector(".clinic-chat-panel");
  const close = chat.querySelector(".clinic-chat-close");
  const log = chat.querySelector(".clinic-chat-messages");
  const input = chat.querySelector("input");
  const form = chat.querySelector("form");

  function message(text, from, links = []) {
    const entry = document.createElement("div");
    entry.className = `clinic-chat-message clinic-chat-${from}`;
    const content = document.createElement("p");
    content.textContent = text;
    entry.append(content);
    links.forEach((link) => {
      const anchor = document.createElement("a");
      anchor.href = link.href;
      anchor.textContent = link.label;
      entry.append(anchor);
    });
    log.append(entry);
    log.scrollTop = log.scrollHeight;
  }

  function send(question) {
    const value = question.trim().slice(0, 240);
    if (!value) return;
    message(value, "user");
    const response = globalThis.NoraChatKnowledge.answer(value);
    message(response.text, "assistant", response.links);
    input.value = "";
  }

  function setOpen(open) {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    if (open) input.focus();
    else toggle.focus();
  }

  toggle.addEventListener("click", () => setOpen(panel.hidden));
  close.addEventListener("click", () => setOpen(false));
  chat.querySelectorAll("[data-chat-question]").forEach((button) => {
    button.addEventListener("click", () => send(button.dataset.chatQuestion));
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    send(input.value);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) {
      event.preventDefault();
      setOpen(false);
    }
  });
  message("Hello! I’m Nora’s virtual assistant. I can help with appointments, services, doctors, clinic details, and our mission and values. Please don’t share medical information here.", "assistant");
}

createClinicChat();

if (carousel) {
  const slides = Array.from(carousel.querySelectorAll("[data-slide]"));
  const slideButtons = Array.from(carousel.querySelectorAll("[data-slide-to]"));
  const currentSlide = carousel.querySelector("[data-current-slide]");
  const previousButton = carousel.querySelector("[data-carousel-prev]");
  const nextButton = carousel.querySelector("[data-carousel-next]");
  let activeSlide = 0;

  function showSlide(index) {
    activeSlide = (index + slides.length) % slides.length;

    slides.forEach((slide, slideIndex) => {
      slide.hidden = slideIndex !== activeSlide;
    });

    slideButtons.forEach((button, buttonIndex) => {
      const isActive = buttonIndex === activeSlide;
      button.classList.toggle("is-active", isActive);

      if (isActive) {
        button.setAttribute("aria-current", "true");
      } else {
        button.removeAttribute("aria-current");
      }
    });

    if (currentSlide) {
      currentSlide.textContent = String(activeSlide + 1).padStart(2, "0");
    }
  }

  previousButton?.addEventListener("click", () => showSlide(activeSlide - 1));
  nextButton?.addEventListener("click", () => showSlide(activeSlide + 1));

  slideButtons.forEach((button, index) => {
    button.addEventListener("click", () => showSlide(index));
  });
}
