// =========================================================
// BACKEND REAL - Conexión con Spring Boot
// =========================================================

import { CONFIG } from './config.js';

const API_URL = 'http://localhost:8080/api';

const SYMBOL_MAP = {
  'SYM_1': 'rata',
  'SYM_2': 'casco',
  'SYM_3': 'granada',
  'SYM_4': 'mira',
  'SYM_5': 'cuchillo',
  'SYM_6': 'botas',
  'SYM_7': 'chaleco',
  'SYM_8': 'radio',
  'WILD': 'wild',
  'SCATTER': 'scatter'
};

const state = {
  balance: CONFIG.START_BALANCE,
  freeSpins: 0,
};

export async function requestSpin({ bet, force = '', free = false }) {
  const betCentavos = bet;

  try {
    const response = await fetch(`${API_URL}/spins`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        gameCode: 'SLOT_MILITAR',
        betAmount: betCentavos,
        idempotencyKey: crypto.randomUUID()
      })
    });

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }

    const data = await response.json();

    // El backend ahora devuelve el grid como array directamente (no como string JSON)
    const rawGrid = data.grid;

    // Transponemos: de [columna][fila] a [fila][columna]
    const grid = [];
    for (let fila = 0; fila < 3; fila++) {
      grid[fila] = [];
      for (let col = 0; col < 5; col++) {
        const backendId = rawGrid[col][fila];
        grid[fila][col] = SYMBOL_MAP[backendId] || backendId;
      }
    }

    // Mapeamos las wins al formato del frontend
    const wins = data.wins.map(w => ({
      line: w.line,
      symbol: SYMBOL_MAP[w.symbol] || w.symbol,
      count: w.count,
      positions: w.positions || [],
      payout: w.payout / 100 // Convertimos centavos a pesos
    }));

    // Si el backend no devuelve posiciones, las calculamos con las paylines
    if (wins.length > 0 && (!wins[0].positions || wins[0].positions.length === 0)) {
      const PAYLINES = [
        [1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [2, 2, 2, 2, 2], [0, 1, 2, 1, 0],
        [2, 1, 0, 1, 2], [0, 1, 0, 1, 0], [2, 1, 2, 1, 2], [1, 0, 0, 0, 1],
        [1, 2, 2, 2, 1], [1, 0, 1, 0, 1]
      ];
      wins.forEach(w => {
        const lineIdx = w.line - 1;
        const rows = PAYLINES[lineIdx];
        w.positions = rows.map((row, col) => [row, col]);
      });
    }

   return {
  grid: grid,
  wins: wins,
  scatters: 0,
  totalWin: data.totalWin,   // En centavos (el ui.js se encarga de dividir)
  balance: data.balance,     // En centavos (el ui.js se encarga de dividir)
  freeSpins: 0,
  bonusTriggered: false
};

  } catch (error) {
    console.error('Error al conectar con el backend:', error);
    throw error;
  }
}

export function getBalance() { return state.balance; }
export function getFreeSpins() { return state.freeSpins; }