// =========================================================
// DECOR — Fondo de ciudad destruida (sin lógica de juego).
// =========================================================

const root = document.getElementById('battlefield');

if (root) {
  root.innerHTML = `
    <div class="city-silhouette"></div>
    <div class="city-smoke"></div>
    <div class="city-vignette"></div>
  `;
}