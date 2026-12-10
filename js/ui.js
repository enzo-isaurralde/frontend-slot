import { CONFIG } from './config.js';
import { getTheme, symbolUrl } from './theme.js';
import { setCounter } from './effects.js';
import { audio } from './audio.js';

export function initUI(callbacks) {
  const betEl = document.getElementById('bet-val');
  let bet = CONFIG.MIN_BET;
  let turbo = false;

  const renderBet = () => {
    betEl.textContent = (bet / 100).toLocaleString('es-AR');
    callbacks.onBetChange(bet);
  };
  document.getElementById('btn-bet-minus').addEventListener('click', () => {
    bet = Math.max(CONFIG.MIN_BET, bet - CONFIG.BET_STEP); renderBet();
  });
  document.getElementById('btn-bet-plus').addEventListener('click', () => {
    bet = Math.min(CONFIG.MAX_BET, bet + CONFIG.BET_STEP); renderBet();
  });
  renderBet();

  document.getElementById('btn-spin').addEventListener('click', () => {
    audio.unlock();
    callbacks.onSpin();
  });

  const optionsMenu = document.getElementById('options-menu');
  document.getElementById('btn-options').addEventListener('click', () => {
    optionsMenu.classList.toggle('hidden');
  });
  document.getElementById('btn-close-options').addEventListener('click', () => {
    optionsMenu.classList.add('hidden');
  });

  const sndBtn = document.getElementById('btn-sound');
  sndBtn.addEventListener('click', () => {
    const on = audio.toggle();
    sndBtn.textContent = on ? '🔊 Sonido: ON' : '🔇 Sonido: OFF';
  });

  bindModal('btn-paytable', 'modal-paytable');
  bindModal('btn-demo', 'modal-demo');
  document.querySelectorAll('.modal-close').forEach(b =>
    b.addEventListener('click', () => document.getElementById(b.dataset.close).classList.add('hidden')));

  document.querySelectorAll('.demo-force').forEach(b =>
    b.addEventListener('click', () => {
      callbacks.onForce(b.dataset.force);
      document.getElementById('modal-demo').classList.add('hidden');
      callbacks.onSpin();
    }));

  buildPaytable();

  return {
    getBet: () => bet,
    isTurbo: () => turbo,
    setSpinning(spinning) {
      document.getElementById('btn-spin').disabled = spinning;
      document.getElementById('btn-bet-minus').disabled = spinning;
      document.getElementById('btn-bet-plus').disabled = spinning;
    },
    setBalance: (v) => setCounter(document.getElementById('balance-val'), v / 100),
    setWin: (v) => setCounter(document.getElementById('win-val'), v / 100),
    setFreeSpins(n) {
      document.getElementById('fs-badge')?.classList.toggle('hidden', n <= 0);
      if (document.getElementById('fs-count')) document.getElementById('fs-count').textContent = n;
    },
    showBigWin(amount) {
      const div = document.createElement('div');
      div.className = 'big-win-popup';
      div.innerHTML = `¡GANASTE!<br><span>$${(amount / 100).toLocaleString('es-AR')}</span>`;
      document.getElementById('stage').appendChild(div);
      gsap.fromTo(div, { scale: 0.5, opacity: 0, y: 50 }, { scale: 1, opacity: 1, y: 0, duration: 0.5, ease: 'back.out(2)' });
      setTimeout(() => {
        gsap.to(div, { scale: 1.5, opacity: 0, duration: 0.4, onComplete: () => div.remove() });
      }, 2000);
    },
  };
}

function bindModal(btnId, modalId) {
  document.getElementById(btnId).addEventListener('click', () =>
    document.getElementById(modalId).classList.remove('hidden'));
}

function buildPaytable() {
  const theme = getTheme();
  const body = document.getElementById('paytable-body');
  body.innerHTML = '';
  theme.symbols.forEach(s => {
    const row = document.createElement('div');
    row.className = 'pay-row';
    const pays = s.pay ? `3=${s.pay[3]} · 4=${s.pay[4]} · 5=${s.pay[5]}` : (s.isWild ? 'SUSTITUYE A TODOS' : '3+ = 10 GIROS GRATIS');
    row.innerHTML = `<img src="${symbolUrl(s.id)}" alt="${s.name}" /><span>${s.name}</span><span class="pays">${pays}</span>`;
    body.appendChild(row);
  });
}