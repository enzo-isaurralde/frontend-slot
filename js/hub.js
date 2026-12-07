const el = document.getElementById('pozo-val');
let pozo = 1250000 + Math.floor(Math.random() * 50000);
const paint = () => { if (el) el.textContent = pozo.toLocaleString('es-AR'); };
paint();

// Más lento: cada 2 segundos (antes 900ms)
setInterval(() => {
  if (!document.hidden) { pozo += 1 + Math.floor(Math.random() * 5); paint(); }
}, 2000);

const lamps = [...document.querySelectorAll('#bf-lines i')];
let timer;

function lines(list = []) {
  lamps.forEach(l => l.classList.remove('on'));
  list.forEach(n => lamps[n - 1]?.classList.add('on'));
  clearTimeout(timer);
  timer = setTimeout(() => lamps.forEach(l => l.classList.remove('on')), 2000);
}

function chase() {
  if (document.hidden || lamps.some(l => l.classList.contains('on'))) return;
  lamps.forEach((l, i) => {
    setTimeout(() => l.classList.add('chase'), i * 70);
    setTimeout(() => l.classList.remove('chase'), i * 70 + 180);
  });
}
// Menos frecuente: cada 12s (antes 7s)
setInterval(chase, 12000);

window.slotDecor = Object.assign(window.slotDecor || {}, {
  pozo: (bet) => { pozo += Math.round(bet * 0.02); paint(); },
  setPozo: (v) => { pozo = v; paint(); },
  lines,
});