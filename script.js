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

for (const carousel of document.querySelectorAll("[data-ice-carousel]")) {
  const viewport = carousel.querySelector(".ice-carousel-window");
  const content = carousel.querySelector(".ice-carousel-list");
  const pause = carousel.querySelector("[data-pause]");
  let resumeAt = 0;

  function step(direction) {
    const card = content.firstElementChild;
    const gap = Number.parseFloat(getComputedStyle(content).columnGap);
    const stepWidth = card.getBoundingClientRect().width + gap;
    const end = viewport.scrollWidth - viewport.clientWidth;
    let target = viewport.scrollLeft + direction * stepWidth;
    if (viewport.scrollLeft < 1 && direction < 0) target = repeat ? repeat.offsetLeft - content.offsetLeft - stepWidth : end;
    if (viewport.scrollLeft >= end - 2 && direction > 0) target = 0;
    resumeAt = performance.now() + 1250;
    viewport.scrollTo({ left: target, behavior: reducedMotion.matches ? "instant" : "smooth" });
  }

  const repeat = pause ? content.cloneNode(true) : null;
  if (repeat) {
    repeat.setAttribute("aria-hidden", "true");
    repeat.inert = true;
    viewport.append(repeat);
  }

  for (const button of carousel.querySelectorAll("[data-step]")) {
    button.addEventListener("click", () => step(Number(button.dataset.step)));
  }

  viewport.addEventListener("keydown", event => {
    if (event.target !== viewport || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    step(event.key === "ArrowRight" ? 1 : -1);
  });

  if (!repeat) continue;
  let inView = false;
  let paused = false;
  let hovering = false;
  let frame = 0;
  let previous = 0;
  let remainder = 0;

  function move(now) {
    const delta = previous ? Math.min(now - previous, 33) : 0;
    previous = now;
    if (
      !hovering &&
      !carousel.contains(document.activeElement) &&
      now >= resumeAt &&
      !document.hidden
    ) {
      remainder += delta * .034;
      const increment = Math.floor(remainder);
      if (increment > 0) {
        const length = repeat.offsetLeft - content.offsetLeft;
        if (length > 0) viewport.scrollLeft = (viewport.scrollLeft + increment) % length;
        remainder -= increment;
      }
    }
    frame = requestAnimationFrame(move);
  }

  function refresh() {
    cancelAnimationFrame(frame);
    previous = 0;
    pause.hidden = reducedMotion.matches;
    if (inView && !paused && !reducedMotion.matches) frame = requestAnimationFrame(move);
  }

  pause.addEventListener("click", () => {
    paused = !paused;
    pause.textContent = paused ? "Reproduzir" : "Pausar";
    pause.setAttribute("aria-pressed", String(paused));
    refresh();
  });

  viewport.addEventListener("pointerenter", event => { hovering = event.pointerType === "mouse"; });
  viewport.addEventListener("pointerleave", () => { hovering = false; });
  viewport.addEventListener("pointerdown", () => { resumeAt = performance.now() + 1800; }, { passive: true });
  viewport.addEventListener("wheel", () => { resumeAt = performance.now() + 1400; }, { passive: true });
  reducedMotion.addEventListener("change", refresh);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      refresh();
    }).observe(viewport);
  } else {
    inView = true;
    refresh();
  }
}

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove("is-pending");
      reveal.unobserve(entry.target);
    }
  }, { threshold: .09 });

  for (const element of document.querySelectorAll(".reveal, .exam-fit .wrap, .language-lab .wrap, .teacher .wrap, .guarantee .wrap, .faq-section .section-title")) {
    if (element.getBoundingClientRect().top > window.innerHeight) element.classList.add("reveal", "is-pending");
    reveal.observe(element);
  }
}
