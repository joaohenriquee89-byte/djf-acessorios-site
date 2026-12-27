/* DJF · "A placa acende": o logo do topo acende como neon em 0,5 s, DENTRO do site (nada é escondido nem atrasado).
   Só na home, 1x por sessão, nunca com "reduzir movimento". Roda no <head> para começar na primeira pintura. */
(function () {
  try {
    var d = document.documentElement, h = (location.hash || "").replace("#", "");
    if (h && h !== "home") return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var forca = /[?&]neon(=|&|$)/.test(location.search); // endereço com ?neon força o efeito (para testar)
    if (!forca && sessionStorage.getItem("djf-intro")) return;
    sessionStorage.setItem("djf-intro", "1");
    d.classList.add("acende");
    setTimeout(function () { d.classList.remove("acende"); }, 600);
  } catch (e) { /* sem animação, o site segue normal */ }
})();
