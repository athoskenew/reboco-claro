(function () {
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function fmt(n, d) {
    return Number(n).toLocaleString('pt-BR', {
      minimumFractionDigits: d,
      maximumFractionDigits: d
    });
  }

  window.renderRebocoSvg = function (svgEl, state) {
    if (!svgEl) return;
    var isContrapiso = state.modo === 'contrapiso';
    var esp = state.espessura;
    var chapisco = !isContrapiso && state.chapisco;
    var cimSacos = state.cimentoSacos;
    var calSacos = state.calSacos;
    var areiaM3 = state.areiaM3;

    // Cross-section diagram on left, material bars on right (viewBox 440x190)
    var maxBar = Math.max(cimSacos, calSacos, Math.ceil(areiaM3 * 10), 1);
    var wCim = Math.max(18, Math.round((cimSacos / maxBar) * 145));
    var wCal = calSacos > 0 ? Math.max(18, Math.round((calSacos / maxBar) * 145)) : 0;
    var wAre = Math.max(18, Math.round(((areiaM3 * 10) / maxBar) * 145));

    var layers = '';
    if (isContrapiso) {
      var hCapa = Math.min(48, Math.max(18, Math.round(esp * 6)));
      var yBase = 112;
      layers =
        '<rect x="18" y="' + yBase + '" width="150" height="44" rx="6" fill="#CBD5E1" stroke="#64748B" stroke-width="1.2"/>' +
        '<text x="93" y="' + (yBase + 26) + '" text-anchor="middle" font-size="11" font-weight="600" fill="#334155">Laje / Base</text>' +
        '<rect x="18" y="' + (yBase - hCapa) + '" width="150" height="' + hCapa + '" rx="6" fill="#B45309" opacity="0.9"/>' +
        '<text x="93" y="' + (yBase - Math.round(hCapa / 2) + 4) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="#FFFFFF">Contrapiso ' + esc(fmt(esp, 1)) + ' cm</text>' +
        '<text x="93" y="28" text-anchor="middle" font-size="11" font-weight="600" fill="#64748B">Corte da camada (Traço ' + esc(state.tracoLabel) + ')</text>';
    } else {
      var wReb = Math.min(54, Math.max(22, Math.round(esp * 14)));
      var xWall = 20;
      var wWall = 56;
      var xChap = xWall + wWall + 2;
      var wChap = chapisco ? 14 : 0;
      var xReb = xChap + wChap + (chapisco ? 2 : 0);
      layers =
        '<text x="93" y="24" text-anchor="middle" font-size="11" font-weight="600" fill="#64748B">Corte da parede (' + esc(state.tracoLabel) + ')</text>' +
        '<rect x="' + xWall + '" y="38" width="' + wWall + '" height="118" rx="6" fill="#CBD5E1" stroke="#64748B" stroke-width="1.2"/>' +
        '<text x="' + (xWall + wWall / 2) + '" y="101" text-anchor="middle" font-size="11" font-weight="600" fill="#334155">Alvenaria</text>' +
        (chapisco
          ? '<rect x="' + xChap + '" y="38" width="' + wChap + '" height="118" rx="3" fill="#64748B"/>'
          : '') +
        '<rect x="' + xReb + '" y="38" width="' + wReb + '" height="118" rx="6" fill="#B45309" opacity="0.92"/>' +
        '<text x="' + (xReb + wReb / 2) + '" y="96" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFFFFF">' + esc(fmt(esp, 1)) + '</text>' +
        '<text x="' + (xReb + wReb / 2) + '" y="110" text-anchor="middle" font-size="9.5" font-weight="600" fill="#FDE68A">cm</text>' +
        '<text x="93" y="174" text-anchor="middle" font-size="10.5" fill="#64748B">' + (chapisco ? 'Com chapisco 0,5 cm (1:3)' : 'Sem chapisco') + '</text>';
    }

    var right =
      '<text x="206" y="24" font-size="11" font-weight="700" fill="#64748B">LISTA ESTIMADA (' + esc(fmt(state.volumeTotal, 2)) + ' m³)</text>' +
      '<text x="206" y="54" font-size="11.5" font-weight="600" fill="currentColor">Cimento (50 kg)</text>' +
      '<rect x="206" y="61" width="145" height="14" rx="7" fill="#E2E8F0"/>' +
      '<rect x="206" y="61" width="' + wCim + '" height="14" rx="7" fill="#B45309"/>' +
      '<text x="358" y="72" font-size="11.5" font-weight="700" fill="currentColor">' + esc(cimSacos) + ' sc</text>' +

      '<text x="206" y="99" font-size="11.5" font-weight="600" fill="currentColor">Areia (' + esc(state.areiaTipo) + ')</text>' +
      '<rect x="206" y="106" width="145" height="14" rx="7" fill="#E2E8F0"/>' +
      '<rect x="206" y="106" width="' + wAre + '" height="14" rx="7" fill="#D97706"/>' +
      '<text x="358" y="117" font-size="11.5" font-weight="700" fill="currentColor">' + esc(fmt(areiaM3, 2)) + ' m³</text>' +

      '<text x="206" y="144" font-size="11.5" font-weight="600" fill="currentColor">Cal hidratada (20 kg)</text>' +
      '<rect x="206" y="151" width="145" height="14" rx="7" fill="#E2E8F0"/>' +
      (wCal > 0
        ? '<rect x="206" y="151" width="' + wCal + '" height="14" rx="7" fill="#0F766E"/>'
        : '') +
      '<text x="358" y="162" font-size="11.5" font-weight="700" fill="currentColor">' + (calSacos > 0 ? esc(calSacos) + ' sc' : '0 sc') + '</text>';

    svgEl.innerHTML =
      '<rect x="1" y="1" width="438" height="188" rx="14" fill="none" stroke="#CBD5E1" stroke-opacity="0.5"/>' +
      layers +
      '<line x1="188" y1="20" x2="188" y2="170" stroke="#CBD5E1" stroke-dasharray="4 4"/>' +
      right;
  };
})();
