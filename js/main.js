import { CONFIG } from './config.js';
import { loadTheme, getTheme } from './theme.js';
import { requestSpin, getFreeSpins } from './backend.js';
import { ReelsEngine } from './reels.js';
import * as fx from './effects.js';
import { audio } from './audio.js';
import { initUI } from './ui.js';

let ui, reels;
let spinning = false;
let pendingForce = '';
let popTl = null, lineTls = [];

async function boot() {
  await loadTheme();
  reels = new ReelsEngine(document.getElementById('reels'));
  
  document.addEventListener('click', () => {
    audio.unlock();
  }, { once: true });
  
  ui = initUI({
    onSpin: () => doSpin(),
    onBetChange: () => {},
    onForce: (f) => { pendingForce = f; },
  });
  
  ui.setBalance(CONFIG.START_BALANCE);
  ui.setWin(0);
  sizeCells();
  window.addEventListener('resize', sizeCells);

  const initialGrid = [
    ['rata', 'casco', 'granada', 'mira', 'cuchillo'],
    ['botas', 'chaleco', 'radio', 'wild', 'scatter'],
    ['rata', 'casco', 'granada', 'mira', 'cuchillo']
  ];
  reels.build(initialGrid);
}

function sizeCells() {
  const wrap = document.getElementById('stage');
  
  // Ancho y alto disponibles (restando el padding del stage)
  const stageWidth = wrap.clientWidth - 20;
  const stageHeight = wrap.clientHeight - 20;
  
  // Gap entre carretes (6px)
  const gap = 6;
  
  // Calculamos la celda según el ancho y el alto
  const cellByWidth = Math.floor((stageWidth - gap * (CONFIG.REELS - 1)) / CONFIG.REELS);
  const cellByHeight = Math.floor((stageHeight - gap * (CONFIG.ROWS - 1)) / CONFIG.ROWS);
  
  // Usamos el MENOR de los dos para que la celda sea cuadrada y quepa
  const cell = Math.min(cellByWidth, cellByHeight);
  
  // Aplicamos el tamaño a las variables CSS
  document.documentElement.style.setProperty('--cell', cell + 'px');
  document.documentElement.style.setProperty('--cell-w', cell + 'px');
  
  // Recalculamos la altura de las celdas en el motor de carretes
  reels.measure();
}

async function doSpin() {
  if (spinning) return;
  spinning = true;
  ui.setSpinning(true);
  cleanupFx();
  audio.spinStart();

  const free = getFreeSpins() > 0;
  
  try {
    const res = await requestSpin({ bet: ui.getBet(), force: pendingForce, free });
    pendingForce = '';

    reels.build(res.grid);
    await reels.spinAll(ui.isTurbo());

    ui.setBalance(res.balance);
    
    if (res.totalWin > 0) {
      ui.setWin(res.totalWin);
      ui.showBigWin(res.totalWin);
      showWins(res);
      
      if (res.totalWin >= ui.getBet() * CONFIG.BIG_WIN_TIMES) {
        audio.bigWin(); 
        fx.bigWinFX();
      } else {
        audio.win();
      }
      await gsap.delayedCall(1.6);
    } else {
      ui.setWin(0);
    }

    ui.setFreeSpins(res.freeSpins);
    if (res.bonusTriggered) {
      audio.bonus();
      await fx.showBonusBanner(getTheme().texts.bonusTitle);
      fx.nightVision(true);
      spinning = false; 
      ui.setSpinning(false);
      await runFreeSpins();
      return;
    }

    if (free && res.freeSpins === 0) fx.nightVision(false);

  } catch (error) {
    console.error("Error en el giro:", error);
    ui.setWin(0);
  } finally {
    spinning = false;
    ui.setSpinning(false);
  }
}

async function runFreeSpins() {
  while (getFreeSpins() > 0) {
    await doSpin();
  }
}

function showWins(res) {
  const reelEls = [...document.querySelectorAll('.reel')];

  res.wins.forEach((w, i) => {
    const cells = w.positions.map(([r, row]) => {
      const reel = reels.reels[r];
      const cellIndex = CONFIG.REEL_EXTRA_ROWS + row;
      return reel.cells[cellIndex];
    }).filter(Boolean);

    lineTls.push(fx.drawPayline(w.line, reelEls, reels.cellH, i % 2 ? '#ffd75e' : '#d4af37'));
    
    if (popTl) popTl.kill();
    popTl = fx.popCells(cells);
  });
}

function cleanupFx() {
  fx.clearPaylines();
  fx.clearWinCells();
  lineTls.forEach(tl => tl && tl.kill());
  lineTls = [];
  if (popTl) { popTl.kill(); popTl = null; }
}

boot();