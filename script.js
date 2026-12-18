const deadline = Date.parse("2027-01-01T00:00:00-03:00");
const countdown = document.querySelector("#countdown");
let timer;

function updateOffer() {
  const seconds = Math.ceil((deadline - Date.now()) / 1000);
  if (seconds <= 0) {
    document.querySelector("#campaign").textContent = "Inglês Comunicativo Essencial · Campanha de fim de ano encerrada";
    document.querySelector("#promo-price").hidden = true;
    document.querySelector("#promo-ended").hidden = false;
    document.querySelector(".deadline").hidden = true;
    const buy = document.querySelector("#buy");
    buy.href = "https://www.instagram.com/teachermahvinicius/";
    buy.textContent = "Consultar inscrições no Instagram";
    clearInterval(timer);
    return false;
  }

  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainder = seconds % 60;
  const clock = [hours, minutes, remainder].map(value => String(value).padStart(2, "0")).join(":");
  countdown.textContent = `${days}d ${clock}`;
  return true;
}

if (updateOffer()) timer = window.setInterval(updateOffer, 1000);

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const hero = document.querySelector("#inicio");
const dock = document.querySelector(".ice-dock");

function updateDock() {
  const visible = hero.getBoundingClientRect().bottom <= 0;
  dock.classList.toggle("is-visible", visible);
  dock.inert = !visible;
}

if ("IntersectionObserver" in window) {
  new IntersectionObserver(updateDock).observe(hero);
} else {
  window.addEventListener("scroll", updateDock, { passive: true });
}
updateDock();

const strip = document.querySelector(".course-strip");
const stripToggle = strip.querySelector(".course-strip-toggle");

function updateStripControl() {
  stripToggle.hidden = reducedMotion.matches;
}

stripToggle.addEventListener("click", () => {
  const paused = strip.classList.toggle("is-paused");
  stripToggle.setAttribute("aria-label", paused ? "Retomar a faixa de benefícios" : "Pausar a faixa de benefícios");
});
reducedMotion.addEventListener("change", updateStripControl);
updateStripControl();

if (window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

for (const carousel of document.querySelectorAll("[data-ice-carousel]")) {
  const viewport = carousel.querySelector(".ice-carousel-window");
  const content = carousel.querySelector(".ice-carousel-list");
  const distance = () => Math.max(0, viewport.scrollWidth - viewport.clientWidth);
  const isModules = carousel.hasAttribute("data-scroll-modules");
  let trigger;

  if (isModules && window.gsap && window.ScrollTrigger) {
    const section = carousel.closest(".ice-curriculum");
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference) and (min-height: 560px)", () => {
      function setTravel() {
        const travel = Math.ceil(Math.max(window.innerHeight * .95, distance() * 1.25));
        section.style.setProperty("--module-travel", `${travel}px`);
        return travel;
      }

      section.classList.add("has-scroll-modules");
      const scroll = gsap.fromTo(viewport, { scrollLeft: 0 }, {
        scrollLeft: distance,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${setTravel()}`,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
      trigger = scroll.scrollTrigger;

      return () => {
        section.classList.remove("has-scroll-modules");
        section.style.removeProperty("--module-travel");
        trigger = null;
      };
    });
  }

  function step(direction) {
    const gap = Number.parseFloat(getComputedStyle(content).columnGap);
    const stepWidth = content.firstElementChild.getBoundingClientRect().width + (gap || 0);
    const end = distance();
    let target = viewport.scrollLeft + direction * stepWidth;
    if (!isModules && viewport.scrollLeft < 1 && direction < 0) target = end;
    if (!isModules && viewport.scrollLeft >= end - 2 && direction > 0) target = 0;
    target = Math.min(Math.max(0, target), end);

    if (trigger && end > 0) {
      const top = trigger.start + (target / end) * (trigger.end - trigger.start);
      window.scrollTo({ top, behavior: "smooth" });
    } else {
      viewport.scrollTo({ left: target, behavior: reducedMotion.matches ? "instant" : "smooth" });
    }
  }

  for (const button of carousel.querySelectorAll("[data-step]")) {
    button.addEventListener("click", () => step(Number(button.dataset.step)));
  }

  viewport.addEventListener("keydown", event => {
    if (event.target !== viewport || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    step(event.key === "ArrowRight" ? 1 : -1);
  });
}

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-revealed");
      reveal.unobserve(entry.target);
    }
  }, { threshold: .1 });

  for (const element of document.querySelectorAll(".reveal, .teacher .wrap, .guarantee .wrap, .faq-section .section-title")) {
    reveal.observe(element);
  }

  for (const grid of document.querySelectorAll(".ice-detail-grid")) {
    [...grid.children].forEach((card, index) => {
      card.style.setProperty("--card-delay", `${index * 85}ms`);
      reveal.observe(card);
    });
  }
}
