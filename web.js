{
const $ = id => document.getElementById(id);
const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
const chico = innerWidth < 700;

// Vídeo de la portada: solo en pantallas grandes y si no se pide ahorrar datos ni movimiento.
const bucle = $("bucle");
if (!quieto && !chico && !navigator.connection?.saveData) {
  bucle.src = bucle.dataset.src;
  bucle.addEventListener("playing", () => bucle.classList.add("listo"), { once: true });
  bucle.play().catch(() => {});
}

// El parque, nivel a nivel.
const { fotos, pasos } = JSON.parse($("niveles").textContent);
const mando = $("nivel");
const ruta = n => `img/nivel-${String(n).padStart(3, "0")}${chico ? "-m" : ""}.webp`;
let delante = $("foto-a"), detras = $("foto-b"), puesta = 1, marcha = 0;
const pinta = () => {
  const n = +mando.value, [titulo, metros, nuevo] = pasos[n - 1];
  $("num").textContent = n;
  mando.style.setProperty("--va", (n - 1) / 1.19 + "%");
  mando.setAttribute("aria-valuetext", `Nivel ${n}: ${titulo}`);
  $("titulo").textContent = `«${titulo}»`;
  $("nuevo").textContent = nuevo;
  $("metros").textContent = metros.toLocaleString("es-ES", { useGrouping: "always" }) + " m²";
  const foto = fotos.findLast(f => f <= n);
  $("foto-de").textContent = foto === n ? "" : `(foto del nivel ${foto})`;
  if (foto === puesta) return;
  puesta = foto;
  detras.src = ruta(foto);
  detras.decode().catch(() => {}).then(() => {
    if (puesta !== foto) return;
    detras.classList.remove("oculta");
    delante.classList.add("oculta");
    delante.alt = "";
    detras.alt = `El parque visto desde el aire en el nivel ${foto}`;
    [delante, detras] = [detras, delante];
  });
};
const para = () => { clearInterval(marcha); marcha = 0; $("crecer").textContent = "Ver crecer el parque"; };
let cargadas = false;
const carga = () => { if (!cargadas) { cargadas = true; fotos.forEach(f => { new Image().src = ruta(f); }); } };
mando.addEventListener("pointerdown", carga);
mando.addEventListener("focus", carga);
mando.addEventListener("input", () => { para(); pinta(); });
$("crecer").addEventListener("click", () => {
  if (marcha) return para();
  carga();
  if (+mando.value === 120) mando.value = 1;
  pinta();
  $("crecer").textContent = "Parar";
  marcha = setInterval(() => { mando.value = +mando.value + 1; pinta(); if (+mando.value === 120) para(); }, 140);
});
mando.value = 1;
pinta();

// Catálogo.
const TANDA = 20, cosas = [...$("cosas").children], filtros = $("filtros");
const llano = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const textos = cosas.map(c => llano(c.textContent));
let todas = false;
const filtra = () => {
  const busca = llano($("busca").value.trim()), zona = $("zona").value, tipo = filtros.elements.tipo.value;
  const van = cosas.filter((c, i) => (zona === "0" || c.dataset.zona === zona) && (!tipo || c.dataset.tipo === tipo) && textos[i].includes(busca));
  const ven = new Set(todas ? van : van.slice(0, TANDA));
  cosas.forEach(c => { c.hidden = !ven.has(c); });
  $("cuenta").textContent = !van.length ? "No hay nada con esos filtros. Prueba con otra palabra o cambia de zona." : ven.size < van.length ? `Viendo ${ven.size} de ${van.length}` : van.length === 1 ? "1 resultado" : `${van.length} resultados`;
  $("mas").hidden = ven.size === van.length;
  $("mas").textContent = `Ver las ${van.length}`;
};
filtros.hidden = false;
filtros.addEventListener("input", () => { todas = false; filtra(); });
filtros.addEventListener("submit", e => e.preventDefault());
$("mas").addEventListener("click", () => { const primera = cosas.filter(c => !c.hidden).length; todas = true; filtra(); const c = cosas.filter(c => !c.hidden)[primera]; c.tabIndex = -1; c.focus({ preventScroll: true }); });
document.querySelectorAll(".mosaico a").forEach(a => a.addEventListener("click", () => {
  filtros.reset(); $("zona").value = a.dataset.zona; todas = true; filtra();
}));
filtra();

// Capturas en grande.
const visor = $("visor"), grande = visor.querySelector("img");
document.querySelectorAll(".capturas a").forEach(a => a.addEventListener("click", e => {
  e.preventDefault(); grande.src = a.href; grande.alt = a.firstElementChild.alt; visor.showModal();
}));
visor.addEventListener("click", e => { if (e.target !== grande) visor.close(); });

// Marca en el menú la sección que se está viendo.
const enlaces = [...document.querySelectorAll(".barra nav a")];
const mira = new IntersectionObserver(vistas => vistas.forEach(v => {
  if (v.isIntersecting) enlaces.forEach(a => a.classList.toggle("aqui", a.hash === "#" + v.target.id));
}), { rootMargin: "-45% 0px -50%" });
document.querySelectorAll("main > section").forEach(s => mira.observe(s));
}
