/* DJF · "A placa acende": decide se a abertura roda. Roda dentro do <head>, antes da primeira pintura.
   Regras: só na home, 1x por sessão, nunca com "reduzir movimento", e qualquer toque/tecla pula. */
(function () {
  try {
    var d = document.documentElement, h = (location.hash || "").replace("#", "");
    if (h && h !== "home") return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (sessionStorage.getItem("djf-intro")) return;
    sessionStorage.setItem("djf-intro", "1");
    d.classList.add("intro-on");
    var fim = function () { d.classList.remove("intro-on", "intro-skip"); };
    var pular = function () { d.classList.add("intro-skip"); setTimeout(fim, 220); };
    setTimeout(fim, 1700);
    document.addEventListener("pointerdown", pular, { once: true });
    document.addEventListener("keydown", pular, { once: true });
  } catch (e) { /* sem abertura, o site segue normal */ }
})();
