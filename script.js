const deadline = Date.parse("2027-01-01T00:00:00-03:00");
const countdown = document.querySelector("#countdown");
const floating = document.querySelector("#floating-offer");
let timer;
let inView = new Set();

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
    floating.hidden = true;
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

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) inView.add(entry.target);
      else inView.delete(entry.target);
    }
    floating.hidden = inView.size > 0 || Date.now() >= deadline || window.scrollY < 300;
  });
  observer.observe(document.querySelector("#inicio"));
  observer.observe(document.querySelector("#oferta"));
}
