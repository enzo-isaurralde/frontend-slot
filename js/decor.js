const TANK = `... (tu SVG del tanque, sin cambios) ...`;
const wire = 'M0 112 q8 -10 16 0' + ' t16 0'.repeat(18);
const bags = Array.from({ length: 10 }, (_, i) => `<rect class="bag" x="${i * 30 - 4}" y="152" width="36" height="22" rx="11"/>`).join('');

const prop = (side) => `
<svg class="bf-prop bf-prop-${side}" viewBox="0 0 300 180">
  <path class="post" d="M10 100V156 M150 100V156 M290 100V156"/>
  <path class="wire" d="${wire}"/>
  <rect class="crate" x="4" y="122" width="44" height="34"/>
  <path class="crate-x" d="M4 122 L48 156 M48 122 L4 156"/>
  <rect class="crate" x="12" y="88" width="34" height="34"/>
  <path class="crate-x" d="M12 88 L46 122 M46 88 L12 122"/>
  <g class="bf-tank">${TANK}</g>
  ${bags}
</svg>`;

const HELI = `<svg class="bf-heli" viewBox="0 0 120 50"><rect class="rotor" x="14" y="8" width="84" height="3" rx="1.5"/><rect x="54" y="10" width="4" height="8"/><ellipse cx="56" cy="28" rx="30" ry="12"/><path d="M80 24 L116 20 V26 L82 32 Z"/><rect x="112" y="14" width="3" height="16"/><path d="M34 42 H78" stroke="#0a0c08" stroke-width="2"/></svg>`;

const root = document.getElementById('battlefield');
if (root) {
  // Reducido de 18 a 8 brasas para ahorrar CPU
  const embers = Array.from({ length: 8 }, () =>
    `<i class="ember" style="--x:${Math.random()*100}%;--s:${2+Math.random()*3}px;--d:${7+Math.random()*8}s;--dl:-${Math.random()*10}s;--sway:${(Math.random()-.5)*120}px"></i>`
  ).join('');

  root.innerHTML = `
    <div class="bf-beam bf-beam-l"></div>
    <div class="bf-beam bf-beam-r"></div>
    <svg class="bf-skyline" viewBox="0 0 1600 200" preserveAspectRatio="none"><path d="M0 200 V140 L60 140 V110 L110 110 V150 L170 150 V90 L200 90 V70 L230 70 V120 L300 120 V160 L380 160 V100 L430 100 V130 L520 130 V80 L560 80 V60 L600 60 V110 L680 110 V150 L760 150 V120 L820 120 V90 L880 90 V140 L960 140 V110 L1020 110 V70 L1060 70 V100 L1120 100 V150 L1200 150 V120 L1260 120 V80 L1310 80 V130 L1380 130 V100 L1440 100 V150 L1520 150 V120 L1600 120 V200 Z"/></svg>
    ${HELI}
    <div class="bf-smoke"></div><div class="bf-smoke"></div>
    <div class="bf-ground"></div>
    ${prop('l')}${prop('r')}
    ${embers}
    <div class="bf-vignette"></div>`;
}

export function fireTanks() {
  document.querySelectorAll('.bf-tank').forEach((t, i) => {
    setTimeout(() => {
      t.classList.remove('fire'); void t.getBoundingClientRect(); t.classList.add('fire');
      if (window.gsap) gsap.fromTo(t, { x: 0 }, { x: -10, duration: .07, yoyo: true, repeat: 1, ease: 'power2.out' });
    }, i * 180);
  });
}
window.slotDecor = { fire: fireTanks };

// Disparos más espaciados: cada 20-40s
(function idleFire() {
  setTimeout(() => { if (!document.hidden) fireTanks(); idleFire(); }, 20000 + Math.random() * 20000);
})();