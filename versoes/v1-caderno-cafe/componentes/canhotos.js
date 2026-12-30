/* =========================================================================
 * COMPONENTE: CANHOTOS DAS ÚLTIMAS LIVES
 * -------------------------------------------------------------------------
 * Recibos de papel térmico com borda serrilhada, um por live.
 * Independente: injeta o próprio CSS (prefixo .canhoto-) e não depende de
 * Tailwind nem do estado do blog. Só precisa das fontes (opcionais)
 * "JetBrains Mono" e "DM Sans"; sem elas cai em monospace / sans-serif.
 *
 * USO
 *   <div id="meus-canhotos"></div>
 *   <script src="componentes/canhotos.js"></script>
 *   <script>
 *     Canhotos.render(document.getElementById('meus-canhotos'), [
 *       { num: '#084', date: '29 Dez 2026', duration: '3h 45m',
 *         games: 'Rocket League, CS2', highlight: '5 vitórias seguidas!' }
 *     ], {
 *       titulo: 'Canhotos das Últimas Lives', // opcional ('' esconde)
 *       selo: 'Discord ✓',                    // opcional ('' esconde)
 *       onDetalhes: (canhoto) => { ... }      // opcional (sem ele, sem botão)
 *     });
 *   </script>
 *
 * FORMATO DE CADA CANHOTO
 *   { num, date, duration, games, highlight }  (todos texto)
 * ========================================================================= */
(function (global) {
  const STYLE_ID = 'canhotos-style';

  const CSS = `
    .canhotos-wrap { display: flex; flex-direction: column; gap: 16px; }
    .canhotos-titulo {
      font-family: 'Zilla Slab', Georgia, serif; font-size: 1.5rem; font-weight: 700;
      color: #2c1d14; margin: 0;
    }
    .canhotos-grid {
      display: grid; gap: 20px; padding-bottom: 16px;
      grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
    }
    .canhoto {
      position: relative; background: #f7f1e3; color: #2c1d14;
      padding: 16px 16px 24px;
      font-family: 'JetBrains Mono', monospace; font-size: 12px;
      display: flex; flex-direction: column; justify-content: space-between; gap: 12px;
      box-shadow: 0 4px 14px -6px rgba(44, 29, 20, 0.22);
      border: 1px solid rgba(122, 97, 80, 0.2); border-bottom: none;
    }
    .canhoto::after {
      content: ""; position: absolute; left: -1px; right: -1px; bottom: -9px; height: 10px;
      background:
        linear-gradient(-45deg, transparent 6px, #f7f1e3 6px, #f7f1e3 10px, transparent 10px),
        linear-gradient(45deg, transparent 6px, #f7f1e3 6px, #f7f1e3 10px, transparent 10px);
      background-size: 14px 14px; background-repeat: repeat-x; transform: rotate(180deg);
    }
    .canhoto-topo {
      display: flex; align-items: center; justify-content: space-between;
      border-bottom: 1px dashed rgba(122, 97, 80, 0.4); padding-bottom: 6px;
    }
    .canhoto-num { font-weight: 700; }
    .canhoto-data, .canhoto-rotulo { color: #7a6150; }
    .canhoto-data { font-size: 10px; }
    .canhoto-linhas { display: flex; flex-direction: column; gap: 4px; font-size: 11px; margin-top: 8px; }
    .canhoto-destaque {
      font-family: 'DM Sans', system-ui, sans-serif; color: #594132; line-height: 1.6;
      border-top: 1px dashed rgba(122, 97, 80, 0.3); padding-top: 8px; margin: 8px 0 0;
    }
    .canhoto-rodape { display: flex; align-items: center; justify-content: space-between; padding-top: 8px; }
    .canhoto-selo {
      display: inline-flex; border: 1.5px solid currentColor; border-radius: 3px;
      padding: 2px 7px; font-size: 9px; font-weight: 700; letter-spacing: 0.04em;
      text-transform: uppercase; color: #495d40; opacity: 0.92;
    }
    .canhoto-btn {
      background: none; border: 0; padding: 0; cursor: pointer;
      font: inherit; font-size: 10px; font-weight: 700; color: #38536e;
    }
    .canhoto-btn:hover { text-decoration: underline; }
    .canhotos-vazio { font-family: 'DM Sans', system-ui, sans-serif; color: #594132; font-size: 14px; }
  `;

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cardHtml(r, idx, opts) {
    return `
      <div class="canhoto">
        <div>
          <div class="canhoto-topo">
            <span class="canhoto-num">LIVE ${esc(r.num)}</span>
            <span class="canhoto-data">${esc(r.date)}</span>
          </div>
          <div class="canhoto-linhas">
            <div><span class="canhoto-rotulo">DURAÇÃO:</span> <strong>${esc(r.duration)}</strong></div>
            <div><span class="canhoto-rotulo">JOGOS:</span> ${esc(r.games)}</div>
          </div>
          <p class="canhoto-destaque">"${esc(r.highlight)}"</p>
        </div>
        ${(opts.selo || opts.onDetalhes) ? `
        <div class="canhoto-rodape">
          ${opts.selo ? `<span class="canhoto-selo">${esc(opts.selo)}</span>` : '<span></span>'}
          ${opts.onDetalhes ? `<button type="button" class="canhoto-btn" data-idx="${idx}">Detalhes</button>` : ''}
        </div>` : ''}
      </div>`;
  }

  /**
   * Renderiza os canhotos dentro de `container`, substituindo o conteúdo.
   * @param {HTMLElement} container
   * @param {Array<{num,date,duration,games,highlight}>} canhotos
   * @param {{titulo?: string, selo?: string, vazio?: string, onDetalhes?: Function}} [options]
   */
  function render(container, canhotos, options) {
    if (!container) return;
    injectStyle();
    const opts = Object.assign({
      titulo: 'Canhotos das Últimas Lives',
      selo: 'Discord ✓',
      vazio: 'Nenhum canhoto emitido ainda.',
      onDetalhes: null
    }, options || {});
    const list = Array.isArray(canhotos) ? canhotos : [];

    container.innerHTML = `
      <div class="canhotos-wrap">
        ${opts.titulo ? `<h3 class="canhotos-titulo">${esc(opts.titulo)}</h3>` : ''}
        ${list.length
          ? `<div class="canhotos-grid">${list.map((r, i) => cardHtml(r, i, opts)).join('')}</div>`
          : `<p class="canhotos-vazio">${esc(opts.vazio)}</p>`}
      </div>`;

    if (opts.onDetalhes) {
      container.querySelectorAll('.canhoto-btn').forEach((btn) => {
        btn.addEventListener('click', () => opts.onDetalhes(list[Number(btn.dataset.idx)]));
      });
    }
  }

  /** Dados de exemplo, os mesmos que o blog usava no Mural. */
  const EXEMPLO = [
    { num: '#084', date: '29 Dez 2026', duration: '3h 45m', games: 'Rocket League, CS2', highlight: '5 vitórias seguidas e selo Rei do Octane desbloqueado!' },
    { num: '#083', date: '27 Dez 2026', duration: '4h 10m', games: 'Alan Wake', highlight: 'Capítulo 2 inteiro no escuro só com a luminária da mesa.' },
    { num: '#082', date: '23 Dez 2026', duration: '3h 20m', games: 'Zelda: BotW, INSIDE', highlight: 'O chat votou na rota inteira da montanha em Hyrule.' },
    { num: '#081', date: '20 Dez 2026', duration: '5h 00m', games: 'Assetto Corsa, FC 26', highlight: 'Grid lotado em Monza e final nos pênaltis contra o mod.' }
  ];

  global.Canhotos = { render, EXEMPLO };
})(window);
