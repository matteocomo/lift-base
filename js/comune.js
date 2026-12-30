/* LiftBase — parti comuni a tutte le pagine: testata, piede, sigle, card, formattazione. */
const LB = (() => {
  /* ---------------------------------------------------------------- testi */
  const esc = (s) =>
    String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const SIGLE = {
    SL: 'Sciovia (skilift)',
    CLF: 'Seggiovia ad ammorsamento fisso',
    CLD: 'Seggiovia ad ammorsamento automatico',
    MGD: 'Cabinovia ad ammorsamento automatico, monocavo',
    MGF: 'Cestovia o cabinovia ad ammorsamento fisso, monocavo',
    ATW: 'Funivia va e vieni',
    FUF: 'Funifor, funivia a doppio ramo indipendente',
    BGD: 'Funivia bifune',
    TGD: 'Funivia trifune',
    DMC: 'Funitel, doppio monocavo',
    FUL: 'Funicolare',
  };

  /* Scompone il codice tipo: "4-CLD/B" -> posti 4, sigla CLD, variante B. */
  function spiegaTipo(tipo) {
    const voci = [];
    String(tipo || '').split(/[\/,]/).forEach((pezzo) => {
      const t = pezzo.trim();
      if (!t) return;
      if (/^[A-Za-z]$/.test(t) && voci.length) {
        voci[voci.length - 1].variante = t.toUpperCase();
        return;
      }
      const m = t.match(/^(\d+)?\s*-?\s*([A-Za-z]{2,5})$/);
      if (!m) return;
      let sigla = m[2].toUpperCase();
      let variante = '';
      if (!SIGLE[sigla] && sigla.length === 4 && SIGLE[sigla.slice(0, 3)]) {
        variante = sigla.slice(3);
        sigla = sigla.slice(0, 3);
      }
      voci.push({ posti: m[1] ? Number(m[1]) : null, sigla, variante, nome: SIGLE[sigla] || '' });
    });
    return voci;
  }

  function spiegazioneSigle(tipo) {
    return spiegaTipo(tipo)
      .map((v) => {
        const parti = [];
        if (v.posti) parti.push(`${v.posti} posti per veicolo`);
        parti.push(`${v.sigla} = ${v.nome || 'sigla non in elenco'}`);
        if (v.variante) parti.push(`variante ${v.variante}`);
        return `<li>${esc(parti.join(' — '))}</li>`;
      })
      .join('');
  }

  /* ------------------------------------------------------------- estetica */
  function badgeStato(gruppo, extra = '') {
    const stili = {
      'In servizio': 'bg-emerald-500/95 text-white',
      Sostituito: 'bg-amber-600/95 text-white',
      Demolito: 'bg-rose-700/95 text-white',
      Dismesso: 'bg-slate-600/95 text-white',
    };
    const punto = {
      'In servizio': 'bg-emerald-200',
      Sostituito: 'bg-amber-200',
      Demolito: 'bg-rose-200',
      Dismesso: 'bg-slate-300',
    };
    return `<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold shadow-sm ${stili[gruppo] || 'bg-slate-500/95 text-white'} ${extra}">
      <span class="w-1.5 h-1.5 rounded-full ${punto[gruppo] || 'bg-white/70'}"></span> ${esc(gruppo || 'non disponibile')}
    </span>`;
  }

  function gradiente(cat) {
    const mappa = {
      Cabinovie: 'from-[#0B2E4F] via-[#0F4C81] to-[#1D6FA5]',
      'Funivie e funifor': 'from-[#0F3D5E] via-[#13547A] to-[#2B7A9E]',
      'DMC e funitel': 'from-[#102A43] via-[#1E4E79] to-[#0284C7]',
      'Bifune e trifune': 'from-[#13293D] via-[#1B4B72] to-[#2E86AB]',
      'Impianti misti': 'from-[#1E3A5F] via-[#2C5282] to-[#3B82F6]',
      'Seggiovie ad ammorsamento automatico': 'from-[#1E3A5F] via-[#2C5282] to-[#3B82F6]',
      'Seggiovie fisse': 'from-[#243B53] via-[#334E68] to-[#4A7BA7]',
      'Cestovie e cabinovie fisse': 'from-[#123F55] via-[#1B5E7B] to-[#3E8FB0]',
      Sciovie: 'from-[#22333B] via-[#37505C] to-[#60808F]',
      Funicolari: 'from-[#12263A] via-[#254E70] to-[#37718E]',
    };
    return mappa[cat] || 'from-slate-800 via-slate-700 to-[#0F4C81]';
  }

  function icona(cat) {
    const tratto = 'class="w-12 h-12 text-white/85" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
    if (cat === 'Seggiovie fisse' || cat === 'Seggiovie ad ammorsamento automatico') {
      return `<svg ${tratto}><path d="M2 6l20-3" /><path d="M12 4.5V14" /><path d="M7 14h10" /><path d="M7 14l-1.5 5" /><path d="M17 14l1.5 5" /><path d="M5.5 19h13" /></svg>`;
    }
    if (cat === 'Sciovie') {
      return `<svg ${tratto}><path d="M3 19L21 5" /><path d="M13 11l-4 7" /><path d="M6.5 18h5" /></svg>`;
    }
    if (cat === 'Funicolari') {
      return `<svg ${tratto}><path d="M3 18h18" /><path d="M6 18V9h12v9" /><rect x="9" y="11" width="6" height="4" rx="1" /><path d="M12 9V5" /><path d="M9 5h6" /></svg>`;
    }
    return `<svg ${tratto}><path d="M2 7l20-4" /><path d="M12 5v4" /><rect x="5" y="9" width="14" height="10" rx="2.5" /><path d="M5 14h14" /><path d="M9.5 9v5" /><path d="M14.5 9v5" /></svg>`;
  }
  /* ------------------------------------------------------------ collegamenti */
  const url = (pagina, chiave, valore) => `${pagina}?${chiave}=${encodeURIComponent(valore)}`;
  const linkImpianto = (id) => url('impianto.html', 'id', id);
  const linkLocalita = (nome) => url('localita.html', 'nome', nome);
  const linkComprensorio = (nome) => url('comprensorio.html', 'nome', nome);
  const linkCostruttore = (nome) => url('costruttore.html', 'nome', nome);

  function parametro(nome) {
    return new URLSearchParams(location.search).get(nome) || '';
  }

  function anni(i) {
    if (i.da && i.a) return `${i.da}–${i.a}`;
    if (i.da) return `dal ${i.da}`;
    if (i.a) return `fino al ${i.a}`;
    return '';
  }

  /* ------------------------------------------------------------- testata/piede */
  function testata(attiva) {
    const inHome = attiva === 'archivio';
    const voci = [
      ['archivio', inHome ? '#archivio' : 'index.html#archivio', 'Archivio'],
      ['storico', inHome ? '#storico' : 'index.html#storico', 'Storici'],
      ['costruttori', inHome ? 'costruttore.html' : 'costruttore.html', 'Costruttori'],
      ['localita', 'localita.html', 'Località'],
      ['statistiche', 'statistiche.html', 'Statistiche'],
      ['mappa', 'mappa.html', 'Mappa'],
    ];
    const link = voci
      .map(([chiave, href, testo]) => {
        const attivo = chiave === attiva || (attiva === 'storico' && chiave === 'storico');
        return `<a href="${href}" class="px-3 py-2 rounded-lg hover:text-[#0F4C81] hover:bg-slate-100 transition-colors${attivo ? ' text-[#0F4C81] font-semibold' : ''}">${testo}</a>`;
      })
      .join('');
    return `<header class="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <a href="${inHome ? '#top' : 'index.html'}" class="flex items-center gap-2.5 group shrink-0">
          <div class="w-9 h-9 rounded-lg bg-[#0F4C81] text-white flex items-center justify-center shadow-sm group-hover:bg-[#0A3A63] transition-colors">
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M2 7L22 3" /><path d="M12 5V10" /><rect x="6" y="10" width="12" height="9" rx="2.5" />
              <path d="M6 14.5h12" /><path d="M10 10v4.5" /><path d="M14 10v4.5" />
            </svg>
          </div>
          <div class="leading-tight">
            <div class="font-extrabold text-lg tracking-tight text-slate-900">Lift<span class="text-[#0F4C81]">Base</span></div>
          </div>
        </a>
        <nav class="hidden md:flex items-center gap-1 lg:gap-2 text-sm font-medium text-slate-600">${link}</nav>
      </div>
    </header>`;
  }

  function piede() {
    return `<footer class="bg-slate-900 text-slate-300 border-t border-slate-800 mt-auto">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm">
        <div>
          <div class="font-extrabold text-white tracking-tight text-base">Lift<span class="text-[#38BDF8]">Base</span></div>
          <p class="text-slate-400 text-xs mt-1">Archivio degli impianti a fune italiani, attivi e storici.</p>
        </div>
        <nav class="flex flex-wrap gap-4 text-xs text-slate-400">
          <a href="index.html#archivio" class="hover:text-white transition-colors">Archivio</a>
          <a href="costruttore.html" class="hover:text-white transition-colors">Costruttori</a>
          <a href="localita.html" class="hover:text-white transition-colors">Località</a>
          <a href="comprensorio.html" class="hover:text-white transition-colors">Comprensori</a>
          <a href="statistiche.html" class="hover:text-white transition-colors">Statistiche</a>
          <a href="mappa.html" class="hover:text-white transition-colors">Mappa</a>
        </nav>
      </div>
    </footer>`;
  }

  function montaTestata(attiva) {
    const t = document.getElementById('testata');
    if (t) t.outerHTML = testata(attiva);
    const p = document.getElementById('piede');
    if (p) p.outerHTML = piede();
    pulsanteSu();
  }

  /* pulsante "torna su": compare dopo un po' di scorrimento */
  function pulsanteSu() {
    if (document.getElementById('tornaSu')) return;
    const bottone = document.createElement('button');
    bottone.type = 'button';
    bottone.id = 'tornaSu';
    bottone.setAttribute('aria-label', 'Torna su');
    bottone.className =
      'fixed bottom-6 right-6 z-40 p-3 rounded-full bg-[#0F4C81] text-white shadow-lg border border-white/20 ' +
      'opacity-0 pointer-events-none translate-y-2 transition-all duration-200 ' +
      'hover:bg-[#0A3A63] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]';
    bottone.innerHTML =
      '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 19V5" /><path d="m5 12 7-7 7 7" /></svg>';
    document.body.appendChild(bottone);

    const soglia = 400;
    const aggiorna = () => {
      const visibile = window.scrollY > soglia;
      bottone.classList.toggle('opacity-0', !visibile);
      bottone.classList.toggle('translate-y-2', !visibile);
      bottone.classList.toggle('pointer-events-none', !visibile);
    };
    window.addEventListener('scroll', aggiorna, { passive: true });
    aggiorna();
    bottone.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* -------------------------------------------- tendina personalizzata sui <select> */
  function selettoreSelect(select) {
    if (!select || !select.dataset || select.dataset.selettore === 'fatto') return;
    select.dataset.selettore = 'fatto';

    const box = document.createElement('span');
    box.className = 'selettore-box';
    select.parentNode.insertBefore(box, select);
    box.appendChild(select);

    const bottone = document.createElement('button');
    bottone.type = 'button';
    bottone.className = 'selettore-bottone';
    bottone.setAttribute('aria-haspopup', 'listbox');
    bottone.setAttribute('aria-expanded', 'false');
    if (select.getAttribute('aria-label')) bottone.setAttribute('aria-label', select.getAttribute('aria-label'));
    bottone.innerHTML =
      '<span class="selettore-testo"></span>' +
      '<svg class="selettore-freccia" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="m6 9 6 6 6-6" /></svg>';

    const pannello = document.createElement('div');
    pannello.className = 'selettore-pannello';
    pannello.setAttribute('role', 'listbox');
    pannello.hidden = true;

    box.appendChild(bottone);
    box.appendChild(pannello);
    select.classList.add('selettore-nativo');
    select.setAttribute('tabindex', '-1');
    select.setAttribute('aria-hidden', 'true');

    const testoScelto = bottone.querySelector('.selettore-testo');
    let attiva = -1;

    const voci = () => Array.from(pannello.querySelectorAll('.selettore-voce'));

    function segnaScelta() {
      voci().forEach((v, k) => v.setAttribute('aria-selected', k === select.selectedIndex ? 'true' : 'false'));
    }

    function aggiornaEtichetta() {
      const scelta = select.options[select.selectedIndex];
      testoScelto.textContent = scelta ? scelta.textContent : '';
      segnaScelta();
    }

    function costruisci() {
      pannello.innerHTML = '';
      Array.from(select.options).forEach((o, n) => {
        const voce = document.createElement('button');
        voce.type = 'button';
        voce.className = 'selettore-voce';
        voce.setAttribute('role', 'option');
        voce.setAttribute('aria-selected', o.selected ? 'true' : 'false');
        voce.textContent = o.textContent;
        voce.addEventListener('click', () => scegli(n));
        pannello.appendChild(voce);
      });
      aggiornaEtichetta();
    }

    function scegli(n) {
      if (!select.options[n]) return;
      select.selectedIndex = n;
      aggiornaEtichetta();
      select.dispatchEvent(new Event('change', { bubbles: true }));
      chiudi();
      bottone.focus();
    }

    function evidenzia(n) {
      const lista = voci();
      if (!lista.length) return;
      attiva = (n + lista.length) % lista.length;
      lista.forEach((v, k) => v.classList.toggle('attiva', k === attiva));
      if (lista[attiva].scrollIntoView) lista[attiva].scrollIntoView({ block: 'nearest' });
    }

    function apri() {
      if (!pannello.hidden) return;
      pannello.hidden = false;
      bottone.setAttribute('aria-expanded', 'true');
      pannello.classList.remove('a-destra');
      const r = bottone.getBoundingClientRect();
      if (r.left + pannello.offsetWidth > window.innerWidth - 8) pannello.classList.add('a-destra');
      const scelta = Array.from(select.options).findIndex((o) => o.selected);
      evidenzia(scelta < 0 ? 0 : scelta);
    }

    function chiudi() {
      pannello.hidden = true;
      bottone.setAttribute('aria-expanded', 'false');
      voci().forEach((v) => v.classList.remove('attiva'));
      attiva = -1;
    }

    bottone.addEventListener('click', () => (pannello.hidden ? apri() : chiudi()));

    bottone.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (pannello.hidden) apri();
        else evidenzia(attiva + (e.key === 'ArrowDown' ? 1 : -1));
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (pannello.hidden) apri();
        else if (attiva >= 0) scegli(attiva);
      } else if (e.key === 'Escape') {
        chiudi();
      } else if (e.key === 'Tab') {
        chiudi();
      } else if (e.key === 'Home' && !pannello.hidden) {
        e.preventDefault();
        evidenzia(0);
      } else if (e.key === 'End' && !pannello.hidden) {
        e.preventDefault();
        evidenzia(voci().length - 1);
      }
    });

    document.addEventListener('click', (e) => {
      if (!pannello.hidden && !box.contains(e.target)) chiudi();
    });

    // le pagine ripopolano le opzioni: si ricostruisce l'elenco da soli
    if (typeof MutationObserver === 'function') new MutationObserver(() => costruisci()).observe(select, { childList: true });

    // il valore cambia anche da codice (es. reset dei filtri): si riallinea l'etichetta
    const descrittore =
      typeof HTMLSelectElement === 'function' ? Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value') : null;
    if (descrittore && descrittore.get && descrittore.set) {
      Object.defineProperty(select, 'value', {
        configurable: true,
        get() {
          return descrittore.get.call(select);
        },
        set(valore) {
          descrittore.set.call(select, valore);
          aggiornaEtichetta();
        },
      });
    }

    costruisci();
  }

  /* ------------------------------------------------------------------ card */
  function chipTipo(tipo) {
    if (!tipo) return '';
    return `<span class="inline-flex items-center px-2 py-0.5 rounded-md bg-sky-50 text-[#0F4C81] border border-sky-200 font-mono text-[11px] font-semibold">${esc(tipo)}</span>`;
  }

  function card(i) {
    const cat = i.cat || '';
    const dati = [
      ['Anni', anni(i)],
      ['Comprensorio', i.comp],
      ['Zona', i.zona],
    ].filter(([, v]) => v);
    const tags = [i.costr, i.da].filter(Boolean);
    return `<a href="${linkImpianto(i.id)}" class="lift-card bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#38BDF8]">
      <div class="relative h-36 bg-gradient-to-br ${gradiente(cat)} p-4 flex items-center justify-center overflow-hidden">
        <div class="absolute inset-0 hero-grid-pattern opacity-70"></div>
        <div class="relative z-10 flex flex-col items-center">
          ${icona(cat)}
          <span class="mt-1 font-mono text-[11px] tracking-widest uppercase text-white/75 text-center">${esc(cat)}</span>
        </div>
        <div class="absolute top-3 left-3 z-10">${badgeStato(i.gruppo)}</div>
        <div class="absolute top-3 right-3 z-10">${
          i.tipo
            ? `<span class="px-2 py-0.5 rounded bg-black/30 backdrop-blur-sm border border-white/15 font-mono text-[10px] text-white/90">${esc(i.tipo)}</span>`
            : ''
        }</div>
      </div>
      <div class="p-4 flex-1 flex flex-col">
        <h3 class="font-bold text-slate-900 text-base leading-snug">${esc(i.nome || 'Senza nome')}</h3>
        <p class="text-xs text-slate-500 mt-0.5">${esc(i.luogo)}${i.pr ? ` (${esc(i.pr)})` : ''}${i.reg ? ` • <span class="text-slate-600 font-medium">${esc(i.reg)}</span>` : ''}</p>
        ${tags.length ? `<div class="mt-3 flex flex-wrap items-center gap-1.5">${i.costr ? `<span class="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium">${esc(i.costr)}</span>` : ''}${i.da ? `<span class="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-mono text-[11px]">${i.da}</span>` : ''}</div>` : ''}
        ${dati.length ? `<div class="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-x-3 gap-y-2.5 text-xs">${dati
          .map(([k, v]) => `<div><div class="text-[10px] uppercase tracking-wider text-slate-400">${esc(k)}</div><div class="font-mono font-semibold text-slate-800 mt-0.5">${esc(v)}</div></div>`)
          .join('')}</div>` : ''}
      </div>
    </a>`;
  }

  function riga(i, conLuogo) {
    const voci = [];
    if (conLuogo && i.luogo) voci.push(`${i.luogo}${i.pr ? ` (${i.pr})` : ''}`);
    if (i.tipo) voci.push(i.tipo);
    if (i.costr) voci.push(i.costr);
    const periodo = anni(i);
    if (periodo) voci.push(periodo);
    return `<a href="${linkImpianto(i.id)}" class="lift-card block bg-white border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#38BDF8]">
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <div class="font-semibold text-slate-900 text-sm leading-snug">${esc(i.nome || 'Senza nome')}</div>
          <div class="text-xs text-slate-500 mt-0.5 font-mono">${esc(voci.join(' • '))}</div>
        </div>
        <div class="shrink-0">${badgeStato(i.gruppo)}</div>
      </div>
    </a>`;
  }

  /* --------------------------------------------------- pagine elenco (località, comprensori, costruttori) */
  function elenco(conf) {
    const nome = parametro('nome');
    const titoloEl = document.getElementById('titolo');
    const sottoEl = document.getElementById('sottotitolo');
    const contenuto = document.getElementById('contenuto');

    if (!nome) {
      const conta = {};
      IMPIANTI.forEach((i) => {
        const v = i[conf.chiave];
        if (v) conta[v] = (conta[v] || 0) + 1;
      });
      const voci = Object.keys(conta).sort((a, b) => conta[b] - conta[a] || a.localeCompare(b, 'it'));
      document.title = `${conf.titolo} — LiftBase`;
      titoloEl.textContent = conf.titolo;
      sottoEl.textContent = `${voci.length} ${conf.plurale} con impianti in archivio`;
      contenuto.innerHTML = `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">${voci
        .map((v) => {
          const esempio = IMPIANTI.find((i) => i[conf.chiave] === v);
          const extra = conf.dettaglio ? conf.dettaglio(esempio) : '';
          return `<a href="${conf.link(v)}" class="lift-card block bg-white border border-slate-200 rounded-xl px-4 py-3">
            <div class="flex items-baseline justify-between gap-3">
              <span class="font-semibold text-slate-900 text-sm leading-snug">${esc(v)}</span>
              <span class="font-mono text-xs text-slate-500 shrink-0">${conta[v]}</span>
            </div>
            ${extra ? `<p class="text-xs text-slate-500 mt-1">${esc(extra)}</p>` : ''}
          </a>`;
        })
        .join('')}</div>`;
      return;
    }

    const lista = IMPIANTI.filter((i) => i[conf.chiave] === nome);
    document.title = `${nome} — ${conf.titolo} — LiftBase`;
    titoloEl.textContent = nome;
    sottoEl.textContent = lista.length
      ? `${lista.length} ${lista.length === 1 ? 'impianto' : 'impianti'} in archivio${conf.sommario ? ` • ${conf.sommario(lista)}` : ''}`
      : 'Nessun impianto in archivio';

    if (!lista.length) {
      contenuto.innerHTML = `<div class="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center">
        <p class="text-sm text-slate-500">Nessun impianto trovato per questa voce.</p>
        <a href="${conf.pagina}" class="inline-block mt-4 px-4 py-2 rounded-lg bg-[#0F4C81] text-white text-sm font-semibold hover:bg-[#0A3A63] transition">Vedi l'elenco completo</a>
      </div>`;
      return;
    }

    const ordinate = lista.slice().sort(conf.ordina || ((a, b) => String(a.nome).localeCompare(String(b.nome), 'it')));
    contenuto.innerHTML = `<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">${ordinate.map((i) => riga(i)).join('')}</div>`;
  }

  return {
    esc, SIGLE, spiegaTipo, spiegazioneSigle, badgeStato, gradiente, icona,
    url, linkImpianto, linkLocalita, linkComprensorio, linkCostruttore, parametro, anni,
    testata, piede, montaTestata, pulsanteSu, selettoreSelect, chipTipo, card, riga, elenco,
  };
})();
