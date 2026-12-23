(function () {
  var TRACOS_REBOCO = {
    '1-2-8': { label: '1:2:8', cimentoKg: 210, calKg: 210, areiaM3: 1.15, areiaTipo: 'média', desc: '1 parte cimento : 2 cal : 8 areia média (padrão interno/externo)' },
    '1-1-6': { label: '1:1:6', cimentoKg: 270, calKg: 140, areiaM3: 1.12, areiaTipo: 'média', desc: '1 parte cimento : 1 cal : 6 areia média (reboco mais resistente)' },
    '1-6':   { label: '1:6',   cimentoKg: 260, calKg: 0,   areiaM3: 1.18, areiaTipo: 'média', desc: '1 parte cimento : 6 areia média (com aditivo plastificante, sem cal)' }
  };

  var TRACOS_CONTRAPISO = {
    '1-4': { label: '1:4', cimentoKg: 360, calKg: 0, areiaM3: 1.10, areiaTipo: 'grossa', desc: '1 parte cimento : 4 areia grossa (farofa padrão de contrapiso)' },
    '1-3': { label: '1:3', cimentoKg: 450, calKg: 0, areiaM3: 1.05, areiaTipo: 'grossa', desc: '1 parte cimento : 3 areia grossa (reforçado para garagem e área molhada)' },
    '1-5': { label: '1:5', cimentoKg: 300, calKg: 0, areiaM3: 1.14, areiaTipo: 'grossa', desc: '1 parte cimento : 5 areia grossa (regularização leve)' }
  };

  var CHAPISCO = { espM: 0.005, cimentoKg: 460, areiaM3: 1.05 };

  function parseNum(v, fallback) {
    if (v === null || v === undefined) return fallback;
    var s = String(v).trim().replace(/\s+/g, '').replace(',', '.');
    var n = parseFloat(s);
    return isFinite(n) && n >= 0 ? n : fallback;
  }

  function fmt(n, d) {
    return Number(n).toLocaleString('pt-BR', {
      minimumFractionDigits: d,
      maximumFractionDigits: d
    });
  }

  function getVal(id, fallback) {
    var el = document.getElementById(id);
    if (!el) return fallback;
    return el.value !== undefined && el.value !== '' ? el.value : fallback;
  }

  function setVal(id, val) {
    var el = document.getElementById(id);
    if (!el) return;
    el.value = String(val);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function calcReboco(area, espCm, tracoKey, perdaPct, comChapisco) {
    var traco = TRACOS_REBOCO[tracoKey] || TRACOS_REBOCO['1-2-8'];
    var fator = 1 + perdaPct / 100;
    var vReboco = area * (espCm / 100) * fator;
    var cimReb = vReboco * traco.cimentoKg;
    var calReb = vReboco * traco.calKg;
    var areReb = vReboco * traco.areiaM3;

    var vChap = comChapisco ? area * CHAPISCO.espM * fator : 0;
    var cimChap = vChap * CHAPISCO.cimentoKg;
    var areChap = vChap * CHAPISCO.areiaM3;

    var cimKg = cimReb + cimChap;
    var calKg = calReb;
    var areM3 = areReb + areChap;

    return {
      modo: 'reboco',
      area: area,
      espessura: espCm,
      chapisco: comChapisco,
      tracoLabel: traco.label,
      tracoDesc: traco.desc,
      areiaTipo: traco.areiaTipo,
      volumeReboco: vReboco,
      volumeChapisco: vChap,
      volumeTotal: vReboco + vChap,
      cimentoKg: cimKg,
      cimentoSacosExato: cimKg / 50,
      cimentoSacos: Math.ceil(cimKg / 50),
      calKg: calKg,
      calSacosExato: calKg / 20,
      calSacos: calKg > 0 ? Math.ceil(calKg / 20) : 0,
      areiaM3: areM3,
      areiaLatas: Math.ceil((areM3 * 1000) / 18),
      areiaCarrinhos: Math.ceil((areM3 * 1000) / 55),
      cimChapKg: cimChap,
      areChapM3: areChap
    };
  }

  function calcContrapiso(area, espCm, tracoKey, perdaPct) {
    var traco = TRACOS_CONTRAPISO[tracoKey] || TRACOS_CONTRAPISO['1-4'];
    var fator = 1 + perdaPct / 100;
    var vTotal = area * (espCm / 100) * fator;
    var cimKg = vTotal * traco.cimentoKg;
    var areM3 = vTotal * traco.areiaM3;

    return {
      modo: 'contrapiso',
      area: area,
      espessura: espCm,
      chapisco: false,
      tracoLabel: traco.label,
      tracoDesc: traco.desc,
      areiaTipo: traco.areiaTipo,
      volumeReboco: vTotal,
      volumeChapisco: 0,
      volumeTotal: vTotal,
      cimentoKg: cimKg,
      cimentoSacosExato: cimKg / 50,
      cimentoSacos: Math.ceil(cimKg / 50),
      calKg: 0,
      calSacosExato: 0,
      calSacos: 0,
      areiaM3: areM3,
      areiaLatas: Math.ceil((areM3 * 1000) / 18),
      areiaCarrinhos: Math.ceil((areM3 * 1000) / 55),
      cimChapKg: 0,
      areChapM3: 0
    };
  }

  function init() {
    var modoSeg = document.getElementById('modo-seg');
    var pReb = document.getElementById('panel-reboco');
    var pCon = document.getElementById('panel-contrapiso');
    var svg = document.getElementById('fig');

    var resHeroLabel = document.getElementById('res-hero-label');
    var resHeroVal = document.getElementById('res-hero-val');
    var resHeroSub = document.getElementById('res-hero-sub');
    var cardCim = document.getElementById('card-cimento');
    var cardCimSub = document.getElementById('card-cimento-sub');
    var cardAre = document.getElementById('card-areia');
    var cardAreSub = document.getElementById('card-areia-sub');
    var cardCal = document.getElementById('card-cal');
    var cardCalSub = document.getElementById('card-cal-sub');
    var cardVol = document.getElementById('card-vol');
    var cardVolSub = document.getElementById('card-vol-sub');
    var noteBox = document.getElementById('res-note');

    function getModo() {
      return modoSeg && modoSeg.value === 'contrapiso' ? 'contrapiso' : 'reboco';
    }

    function updateModeVisibility() {
      var m = getModo();
      if (pReb) pReb.hidden = (m !== 'reboco');
      if (pCon) pCon.hidden = (m !== 'contrapiso');
    }

    function render() {
      updateModeVisibility();
      var m = getModo();
      var r;
      if (m === 'contrapiso') {
        var areaC = Math.max(1, parseNum(getVal('con-area', '40'), 40));
        var espC = Math.max(1, parseNum(getVal('con-esp', '4'), 4));
        var tracoC = String(getVal('con-traco', '1-4'));
        var perdaC = Math.min(50, Math.max(0, parseNum(getVal('con-perda', '10'), 10)));
        r = calcContrapiso(areaC, espC, tracoC, perdaC);
      } else {
        var areaR = Math.max(1, parseNum(getVal('reb-area', '50'), 50));
        var espR = Math.max(0.5, parseNum(getVal('reb-esp', '2'), 2));
        var tracoR = String(getVal('reb-traco', '1-2-8'));
        var perdaR = Math.min(50, Math.max(0, parseNum(getVal('reb-perda', '10'), 10)));
        var chapR = String(getVal('reb-chap', 'nao')) === 'sim';
        r = calcReboco(areaR, espR, tracoR, perdaR, chapR);
      }

      if (resHeroLabel) {
        resHeroLabel.textContent = m === 'contrapiso'
          ? 'Cimento para contrapiso (' + r.tracoLabel + ')'
          : 'Cimento para reboco (' + r.tracoLabel + (r.chapisco ? ' + chapisco' : '') + ')';
      }
      if (resHeroVal) {
        resHeroVal.textContent = r.cimentoSacos + (r.cimentoSacos === 1 ? ' saco de 50 kg' : ' sacos de 50 kg');
      }
      if (resHeroSub) {
        resHeroSub.textContent =
          fmt(r.cimentoKg, 1) + ' kg (' + fmt(r.cimentoSacosExato, 2) + ' sacos exatos) · ' +
          fmt(r.areiaM3, 2) + ' m³ de areia ' + r.areiaTipo +
          (r.calSacos > 0 ? ' · ' + r.calSacos + ' sc de cal (20 kg)' : '');
      }

      if (cardCim) cardCim.textContent = r.cimentoSacos + ' sc (50 kg)';
      if (cardCimSub) cardCimSub.textContent = fmt(r.cimentoKg, 1) + ' kg no total';

      if (cardAre) cardAre.textContent = fmt(r.areiaM3, 2) + ' m³';
      if (cardAreSub) cardAreSub.textContent = r.areiaLatas + ' latas (18 L) · ~' + r.areiaCarrinhos + ' carrinhos';

      if (cardCal) cardCal.textContent = r.calSacos > 0 ? r.calSacos + ' sc (20 kg)' : 'Não usa cal';
      if (cardCalSub) cardCalSub.textContent = r.calSacos > 0 ? fmt(r.calKg, 1) + ' kg de cal hidratada' : 'Traço somente cimento e areia';

      if (cardVol) cardVol.textContent = fmt(r.volumeTotal, 2) + ' m³';
      if (cardVolSub) {
        cardVolSub.textContent = r.chapisco
          ? fmt(r.volumeReboco, 2) + ' m³ reboco + ' + fmt(r.volumeChapisco, 2) + ' m³ chapisco'
          : fmt(r.area, 1) + ' m² × ' + fmt(r.espessura, 1) + ' cm (com perda)';
      }

      if (noteBox) {
        var extra = r.chapisco
          ? ' O chapisco (1:3, 0,5 cm) responde por ' + fmt(r.cimChapKg, 1) + ' kg de cimento e ' + fmt(r.areChapM3, 2) + ' m³ de areia grossa.'
          : '';
        noteBox.textContent = 'Traço ' + r.tracoLabel + ': ' + r.tracoDesc + '.' + extra + ' Consumo de referência TCPO/SINAPI; paredes fora de prumo ou pisos irregulares podem exigir camada mais espessa.';
      }

      if (window.renderRebocoSvg) window.renderRebocoSvg(svg, r);
    }

    document.querySelectorAll('ct-field, ct-select, ct-segmented').forEach(function (el) {
      el.addEventListener('input', render);
      el.addEventListener('change', render);
    });

    document.querySelectorAll('.quick-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-target');
        var val = btn.getAttribute('data-val');
        if (target && val !== null) setVal(target, val);
      });
    });

    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
