// Pozo simulado + lamparitas de líneas. Solo visual, no toca la lógica del juego.

// ===== POZO (simulado en el front; cuando el back lo tenga, usar setPozo) =====
const el = document.getElementById('pozo-val');
let pozo = 1_250_000 + Math.floor(Math.random() * 50_000);
const paint = () => { if (el) el.textContent = pozo.toLocaleString('es-AR'); };
paint();
setInterval(() => {
  if (!document.hidden) { pozo += 1 + Math.floor(Math.random() * 7); paint(); }
}, 900);

// ===== LAMPARITAS DE LÍNEAS =====
const lamps = [...document.querySelectorAll('#bf-lines i')];
let timer;

// lines([1, 4]) enciende las líneas 1 y 4 durante 2 segundos
function lines(list = []) {
  lamps.forEach(l => l.classList.remove('on'));
  list.forEach(n => lamps[n - 1]?.classList.add('on'));
  clearTimeout(timer);
  timer = setTimeout(() => lamps.forEach(l => l.classList.remove('on')), 2000);
}

// "ola" de luces cuando el juego está quieto, para que el panel tenga vida
function chase() {
  if (document.hidden || lamps.some(l => l.classList.contains('on'))) return;
  lamps.forEach((l, i) => {
    setTimeout(() => l.classList.add('chase'), i * 70);
    setTimeout(() => l.classList.remove('chase'), i * 70 + 180);
  });
}
setInterval(chase, 7000);

// ===== API pública (se fusiona con la de decor.js) =====
window.slotDecor = Object.assign(window.slotDecor || {}, {
  pozo: (bet) => { pozo += Math.round(bet * 0.02); paint(); },  // suma 2% de la apuesta
  setPozo: (v) => { pozo = v; paint(); },                        // valor real del back
  lines,
});