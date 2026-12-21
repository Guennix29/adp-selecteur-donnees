/* ADP · Cobra Sport : prépare et crée les fiches Dropizi à partir du catalogue cobrasport.fr (936 produits auto).
 * Tourne dans un onglet admin.dropizi.fr, après outils/cobra/voitures.js (window.__CB_V).
 * Prix : prix public TTC de cobrasport.fr. Poids : poids réel Cobra. Délai : « sous 3 à 4 semaines » (bandeau cobrasport.fr).
 * Fiches créées MASQUÉES (mise en ligne après accord). Rien n'est supprimé.
 * __cbPrep() → stats ; __cbCreer(fiche) ; __cbLot(fiches, cle). */
(function () {
  'use strict';
  const SHOP = 70757, API = 'https://api.wizishop.com', MODELE = 799, MARQUE = 61;
  const tok = () => JSON.parse(localStorage.getItem('wizi_api_credentials_key')).data.token;
  const dors = ms => new Promise(r => setTimeout(r, ms));
  async function call(m, p, b) {
    for (let i = 1; i <= 12; i++) {
      let r;
      try { r = await fetch(API + p, { method: m, headers: { Authorization: 'Bearer ' + tok(), 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); }
      catch (e) { await dors(3000 * i); continue; }
      if (r.status === 429 || r.status >= 500) { await dors(3000 * i); continue; }
      const t = await r.text();
      if (!r.ok) throw new Error(m + ' ' + p.replace(/\/v[34]\/(image-manager\/)?shops\/70757/, '') + ' ' + r.status + ' ' + t.replace(/\s+/g, ' ').slice(0, 200));
      return t ? JSON.parse(t) : {};
    }
    throw new Error('serveur indisponible ' + p);
  }
  window.__cbCall = call;
  const P = id => '/v4/shops/' + SHOP + '/products/' + id;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const slug = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90);
  const MOTO = /^(Bike|Motorbike|Motorcycle)$/;
  const POIDS_FIXE = { catback: 10000, gpfback: 10000, complete: 10000, half: 10000, downpipe: 5000, frontpipe: 5000, decata: 5000, gpfdelete: 5000 };
  window.__cbPoids = f => POIDS_FIXE[f.fam] || Math.max(...f.membres.map(x => x.g || 0));
  const REF = s => String(s).replace(/[^A-Za-z0-9-]/g, '');

  // ---------- familles ----------
  const R = { ligne: '/echappement/lignes-catbacks-slip-on/', downpipe: '/echappement/downpipes-catalyseurs/', silencieux: '/echappement/silencieux/', tube: '/echappement/tubes-intermediaires/', embouts: '/echappement/embouts-sorties-montage/' };
  const FAM = {
    catback: { fr: 'Ligne Cat-Back', art: 'Ligne d\u2019échappement catback', r: R.ligne, t: 1, ex: 'Elle remplace la ligne d\u2019origine en aval du catalyseur.' },
    gpfback: { fr: 'Ligne GPF-back', art: 'Ligne d\u2019échappement GPF-back', r: R.ligne, t: 1, ex: 'Elle remplace la ligne d\u2019origine en aval du filtre à particules essence (GPF/OPF).' },
    complete: { fr: 'Ligne complète', art: 'Ligne d\u2019échappement complète', r: R.ligne, t: 1, ex: '' },
    half: { fr: 'Demi-ligne', art: 'Demi-ligne d\u2019échappement', r: R.ligne, t: 1, ex: '' },
    axle: { fr: 'Silencieux arrière', art: 'Silencieux arrière', r: R.silencieux, t: 1, ex: '' },
    conversion: { fr: 'Conversion de sorties', art: 'Kit de conversion de sorties d\u2019échappement', r: R.silencieux, t: 1, ex: '' },
    tube: { fr: 'Tube intermédiaire', art: 'Tube intermédiaire', r: R.tube, t: 1, ex: '' },
    downpipe: { fr: 'Downpipe', art: 'Downpipe', r: R.downpipe, t: 1, ex: '' },
    frontpipe: { fr: 'Front pipe', art: 'Front pipe', r: R.downpipe, t: 1, ex: '' },
    decata: { fr: 'Décatalyseur', art: 'Décatalyseur', r: R.downpipe, t: 1, ex: '' },
    gpfdelete: { fr: 'Suppression GPF / OPF', art: 'Tube de suppression du filtre à particules', r: R.downpipe, t: 1, ex: '' },
    collecteur: { fr: 'Collecteur', art: 'Collecteur d\u2019échappement', r: 'collecteur', t: 1, ex: '' },
    embouts: { fr: 'Embouts', art: 'Embouts d\u2019échappement', r: R.embouts, t: 1, ex: '' },
    diffuseur: { fr: 'Diffuseur arrière', art: 'Diffuseur arrière', r: 'diffuseur', t: 5, ex: '' }
  };
  function famille(p) {
    const ty = p.product_type, ti = p.title;
    if (/Rear Diffuser/i.test(ty) || /diffuseur/i.test(ti)) return 'diffuseur';
    if (/Tailpipes|Upgrades/i.test(ty) || /^(paire d.|ensemble de \d+ )?embout/i.test(ti)) return 'embouts';
    if (/Conversion/i.test(ty)) return 'conversion';
    if (/GPF Back/i.test(ty)) return 'gpfback';
    if (/Turbo Back|Full System|Front Flex Back/i.test(ty)) return 'complete';
    if (/Half System/i.test(ty)) return 'half';
    if (/Cat Back|Performance Exhaust|Centre and Rear/i.test(ty)) return 'catback';
    if (/Axle Back|Rear Exhaust|Rear Box/i.test(ty)) return 'axle';
    if (/Centre Section|Mid Pipe|Res(onator)? Delete|H-Pipe|Y Section|Over Pipe/i.test(ty)) return 'tube';
    if (/GPF Delete|PPF Delete/i.test(ty)) return 'gpfdelete';
    if (/De-Cat/i.test(ty)) return 'decata';
    if (/Downpipe/i.test(ty)) return 'downpipe';
    if (/Front Pipe|Front Flex/i.test(ty)) return 'frontpipe';
    if (/Manifold/i.test(ty)) return 'collecteur';
    return /down ?pipe/i.test(ti) ? 'downpipe' : 'catback';
  }

  // ---------- nom ----------
  const BACK = { catback: 'Cat-Back', gpfback: 'GPF-back', turboback: 'Turbo-back', axleback: 'Axle-back', 'catback/gpfback': 'Cat-Back / GPF-back' };
  function nettoieType(t) {
    return t.replace(/"\s*\/\s*"/g, '/').replace(/Ligne d['\u2019][EÉ]chappement\s*"([^"]+)"/i, (m, q) => 'Ligne ' + (BACK[q.toLowerCase().replace(/[\s-]/g, '').replace(/"/g, '')] || q))
      .replace(/Silencieux d['\u2019][EÉ]chappement Arri[eè]re/i, 'Silencieux arrière')
      .replace(/Embout\(s\) de Sortie\(s\) d['\u2019][EÉ]chappement en Carbone/i, 'Embouts carbone')
      .replace(/d['\u2019]Echappement/g, 'd\u2019échappement').replace(/\bEchappement/g, 'échappement').replace(/\s+/g, ' ').trim();
  }
  function nommer(p) {
    const t = p.title.replace(/\s+/g, ' ').trim().replace(/\.$/, '');
    const k = t.indexOf(' pour ');
    if (k < 0) return { nom: nettoieType(t) + ' Cobra Sport', veh: '' };
    const veh = t.slice(k + 6).trim();
    return { nom: nettoieType(t.slice(0, k)) + ' Cobra Sport ' + veh, veh };
  }

  // ---------- libellés des choix ----------
  const COUL = { 'sterling silver': 'argent', 'metallic black': 'noir métallisé', 'alaskan blue': 'bleu', 'performance white': 'blanc', 'copper': 'cuivre', 'chilled red': 'rouge' };
  const MOTS = [
    [/^road type \/ resonated \(quietest\)$/i, 'Route, résonné (le plus discret)'], [/^road type \/ non-resonated \(middle\)$/i, 'Route, non résonné (intermédiaire)'],
    [/^race type \/ non-resonated \(loudest\)$/i, 'Race, non résonné (le plus sonore)'],
    [/^non[- ]?resonated$/i, 'Non résonné'], [/^resonated$/i, 'Résonné'], [/^twin resonated$/i, 'Double résonateur'], [/^single resonated$/i, 'Simple résonateur'],
    [/^non[- ]?valved$/i, 'Sans valves'], [/^valved$/i, 'Avec valves'], [/^single valved$/i, 'Une valve'], [/^twin valved$/i, 'Deux valves'],
    [/^(front pipe with )?de-?cat( to (standard|cobra sport) fitment)?$/i, m => 'Décatalyseur' + (/standard/i.test(m) ? ', pour ligne d\u2019origine' : /cobra/i.test(m) ? ', pour ligne Cobra Sport' : '')],
    [/^(front pipe with )?sports?[- ]cat(alyst)?( to (standard|cobra sport) fitment)?$/i, m => 'Catalyseur sport' + (/standard/i.test(m) ? ', pour ligne d\u2019origine' : /cobra/i.test(m) ? ', pour ligne Cobra Sport' : '')],
    [/^sports catalyst & gpf delete$/i, 'Catalyseur sport et suppression GPF'], [/^de-cat & gpf delete$/i, 'Décatalyseur et suppression GPF'],
    [/^de-cat \((non-)?resonated\)$/i, m => 'Décatalyseur, ' + (/non/i.test(m) ? 'non résonné' : 'résonné')],
    [/^to standard fitment \(downpipe only\)$/i, 'Pour ligne d\u2019origine (downpipe seul)'],
    [/^(to )?standard( o\/e)?( exhaust| cat back)?( fitment)?$/i, 'Pour ligne d\u2019origine'],
    [/^to standard \(uk \/ european models\)$/i, 'Pour ligne d\u2019origine, modèles européens'], [/^to standard \(rest of the world models\)$/i, 'Pour ligne d\u2019origine, autres pays'],
    [/^(to )?cobra (sport )?(cat back|gpf back)( fitment)?$/i, 'Pour ligne Cobra Sport'], [/^to cobra sport (cat back|fitment)$/i, 'Pour ligne Cobra Sport'],
    [/^(to )?cobra cat back \+ gpf delete( fitment)?$/i, 'Pour ligne Cobra Sport avec suppression GPF'],
    [/^incl\. cobra sport flex upgrade.*$/i, 'Avec flexible Cobra Sport'], [/^exhaust only$/i, 'Échappement seul'],
    [/^(uk ?[\/&] ?europe|eu models only|uk \/ row \(excluding usa models\))$/i, 'Modèles européens'], [/^rest of (the )?world( models)?$/i, 'Autres pays'], [/^usa models$/i, 'Modèles USA'],
    [/^uk \/ europe: pre-ppf models$/i, 'Modèles européens sans PPF'], [/^uk \/ europe: ppf models$/i, 'Modèles européens avec PPF'],
    [/^gpf models( \/ rest of the world)?$/i, 'Modèles avec GPF'], [/^non-gpf models \/ rest of the world models$/i, 'Modèles sans GPF'],
    [/^pre-ppf (uk \/ europe|eu) models \(slip joint\)$/i, 'Modèles européens sans PPF (raccord emboîté)'], [/^ppf models.*\(olive joint\)$/i, 'Modèles avec PPF (raccord à olive)'],
    [/^flex type \(non-resonated\)$/i, 'Avec flexible, non résonné'], [/^non-flex type \((non-)?resonated\)$/i, m => 'Sans flexible, ' + (/non-res/i.test(m) ? 'non résonné' : 'résonné')],
    [/^boxed$|^with backbox \(rear silencer\)$/i, 'Avec silencieux arrière'], [/^venom (box delete|\(backbox delete\))$/i, 'Venom, sans silencieux arrière'],
    [/^performance \(resonated\)$/i, 'Performance (résonné)'], [/^venom \(non[- ]resonated\)$/i, 'Venom (non résonné)'],
    [/^manual$/i, 'Boîte manuelle'], [/^automatic$/i, 'Boîte automatique'], [/^pre june 2013 models$/i, 'Avant juin 2013'], [/^post june 2013 models$/i, 'Après juin 2013'],
    [/^3 door$/i, '3 portes'], [/^5 door sportback$/i, '5 portes Sportback'], [/^evolution (\d+)$/i, m => 'Evolution ' + m.replace(/\D/g, '')],
    [/^yes \(\+(\w+)\)$/i, m => 'Avec suppression du résonateur primaire (' + m.match(/\+(\w+)/)[1] + ')'], [/^no$/i, 'Sans suppression du résonateur primaire'],
    [/^dual exit$/i, 'Double sortie'], [/^quad exit$/i, 'Quadruple sortie'], [/^round tailpipe$/i, 'Embouts ronds'], [/^oval tailpipe$/i, 'Embouts ovales'],
    [/^to o\/e exhaust trims$/i, 'Embouts d\u2019origine'], [/^carbon fibre$/i, 'Embouts carbone'],
    [/^ceramic coated \((.+)\)$/i, m => 'Céramique ' + (COUL[m.match(/\((.+)\)/)[1].toLowerCase()] || m.match(/\((.+)\)/)[1].toLowerCase())]
  ];
  function embout(v) {
    const x = v.match(/^(?:(single|twin) tip - )?([BY]?M?Y?TP[\w&]+(?:-[A-Z]+)?|YT\d+\w*|YPT\d+\w*)\s*(?:\(([^)]*)\)?)?\s*(carbon(?: fibre)?)?$/i);
    if (!x) return null;
    const fin = String(x[3] || x[4] || '').toLowerCase();
    let s = 'Embouts ' + x[2].toUpperCase();
    if (/carbon/.test(fin) || /-CF$/i.test(x[2])) s += ' carbone';
    else if (/black ceramic|ceramic coated/.test(fin) || /-BLK$/i.test(x[2])) s += ' noirs (céramique)';
    else if (/stainless/.test(fin)) s += ' inox';
    if (x[1]) s = (/twin/i.test(x[1]) ? 'Embout double ' : 'Embout simple ') + x[2].toUpperCase();
    return s;
  }
  function traduire(v) {
    v = String(v).replace(/\s+/g, ' ').trim();
    if (/ \| /.test(v)) return v.split(' | ').map(traduire).join(' · ');
    const va = v.match(/^(.+?)\s*[\(|\-]\s*\(?((?:non[- ])?valved)\)?\s*(.*)$/i);
    if (va && embout(va[1].trim())) return [embout(va[1].trim()), traduire(va[2])].concat(va[3] && !/carbon/i.test(va[3]) ? [traduire(va[3].replace(/^\(|\)$/g, ''))] : []).join(' · ');
    const e = embout(v); if (e) return e;
    for (const [re, fr] of MOTS) if (re.test(v)) return typeof fr === 'function' ? fr(v) : fr;
    if (/ \/ /.test(v)) return v.split(' / ').map(traduire).join(' · ');
    return v;
  }

  // ---------- texte Cobra nettoyé ----------
  const GLOSS = [[/dos de (cat|chat)s?/gi, 'catback'], [/syst[eè]me de back-back/gi, 'système catback'], [/TIG[- ]W\w+(ed|é)/gi, 'soudé TIG'], [/Mandrel Bent/gi, 'cintré au mandrin'],
    [/tuyau de descente/gi, 'downpipe'], [/chats sportifs/gi, 'catalyseurs sport'], [/sports? cats?\b/gi, 'catalyseur sport'], [/r[ée]son[ée]e?s?\b/gi, m => m.replace(/r[ée]son/i, 'résonn')],
    [/\bnon r[ée]sonn/gi, 'non résonn'], [/\b(Wouded|Wonded)\b/gi, 'soudé'], [/échappements? de performances?/gi, 'échappements performance']];
  const anglais = t => { const w = t.toLowerCase().match(/[a-zàâçéèêëîïôûùüÿ']+/g) || []; const en = w.filter(x => /^(the|and|with|of|to|is|are|was|were|by|for|this|that|over|only|weighing|compared)$/.test(x)).length; const fr = w.filter(x => /^(le|la|les|et|de|du|des|un|une|est|pour|avec|sur|ce|cette|qui)$/.test(x)).length; return en > 2 && en > fr; };
  function texteCobra(html) {
    const d = document.createElement('div'); d.innerHTML = String(html || '').replace(/<iframe[\s\S]*?<\/iframe>/gi, '').replace(/iframe&gt;/gi, '');
    const out = [];
    for (const n of Array.from(d.childNodes)) {
      if (n.nodeType === 1 && /^H\d$/.test(n.tagName) && /communiqu|m[ée]dia|vid[ée]o|press/i.test(n.textContent)) break;
      if (n.nodeType === 3) { const t = n.textContent.replace(/\s+/g, ' ').trim(); if (t.length > 3) out.push('<p>' + esc(t) + '</p>'); continue; }
      if (n.nodeType !== 1) continue;
      const tag = n.tagName.toLowerCase();
      if (tag === 'ul' || tag === 'ol') {
        const li = Array.from(n.querySelectorAll('li')).map(x => x.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean);
        if (li.length) out.push('<ul>' + li.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>');
        continue;
      }
      let t = n.innerHTML.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ');
      const tx = document.createElement('textarea'); tx.innerHTML = t; t = tx.value;
      t.split(/\n+/).map(x => x.replace(/\s+/g, ' ').trim()).filter(x => x.length > 3 && !/^\.$/.test(x) && !/vid[ée]o|youtube|sounds? exemple|clip sonore|hampshire photography|exhaust talk/i.test(x) && !anglais(x))
        .forEach(x => out.push((/^h\d$/.test(tag) ? '<h3>' : '<p>') + esc(x) + (/^h\d$/.test(tag) ? '</h3>' : '</p>')));
    }
    let h = out.join('');
    GLOSS.forEach(([re, r]) => { h = h.replace(re, r); });
    return h;
  }

  // ---------- compatibilité lisible ----------
  const TAGFR = [[/\b3 Door\b/gi, '3 portes'], [/\b5 Door\b/gi, '5 portes'], [/\bSaloon\b/gi, 'berline'], [/\bSalon\b/gi, 'berline'], [/\bEstate\b/gi, 'break'], [/\bTouring\b/g, 'Touring'],
    [/\bConvertible\b|\bCovertible\b/gi, 'cabriolet'], [/\bCoupe\b/g, 'coupé'], [/\bPre-Facelift\b/gi, 'avant restylage'], [/\bFacelift\b/gi, 'restylée'], [/\bPetrol\b/gi, 'essence'],
    [/\bPre-GPF\b/gi, 'sans GPF'], [/\(GPF Models\)/gi, '(avec GPF)'], [/\bGPF Model\b/gi, 'avec GPF'], [/\bpre-GPF\b/gi, 'sans GPF'], [/\b2WD\b/g, 'traction'], [/(\d{2,4})>/g, '$1 et après'],
    [/(\d{2,3})Ps\b/gi, '$1 ch'], [/(\d{2,3})PS\b/g, '$1 ch'], [/\bN\/A\b/g, 'atmosphérique'], [/\bHatch\b/gi, 'berline compacte'], [/\bRoadster\b/g, 'roadster']];
  const tagFR = t => TAGFR.reduce((s, [re, r]) => s.replace(re, r), String(t)).replace(/\s+/g, ' ').trim();

  // ---------- préparation ----------
  window.__cbPrep = async function (opts) {
    opts = opts || {};
    const VV = window.__CB_V; if (!VV) throw new Error('voitures.js non chargé');
    const E = window.__cbE = { catDe: {}, motDe: {}, motsPage: {}, nomPage: {}, attr: null, optDe: {}, ex: new Set(), nonRelies: {}, doublons: [] };
    // catégories
    let all = [];
    for (let p = 1; p <= 10; p++) { const j = await call('GET', '/v3/shops/' + SHOP + '/categories?limit=100&page=' + p); const l = j.results || []; all = all.concat(l); if (l.length < 100) break; }
    (function walk(l, ch) { l.forEach(c => { const u = ch + c.url + '/'; E.catDe[u] = c.id; if (c.children && c.children.length) walk(c.children, u); }); })(all, '/');
    const trouveCat = re => Object.keys(E.catDe).find(u => re.test(u));
    E.rayonCollecteur = trouveCat(/^\/echappement\/collect/) || R.downpipe;
    E.rayonDiffuseur = trouveCat(/diffuseur/) || trouveCat(/^\/[^/]*carross[^/]*\/$/) || null;
    // motorisations (valeurs du filtre) et arbre en ligne
    const L2 = await call('GET', '/v3/shops/' + SHOP + '/product-filters/label/2');
    L2.values.forEach(v => { E.motDe[v.value.trim()] = v.id; });
    const data = await fetch('https://raw.githubusercontent.com/Guennix29/adp-selecteur-donnees/main/donnees-en-ligne.json?x=' + Date.now()).then(r => r.json());
    data.vehicules.forEach(M => M.modeles.forEach(Mo => Mo.versions.forEach(Vv => {
      if (!Vv.url) return; const pth = new URL(Vv.url).pathname;
      (E.motsPage[pth] = E.motsPage[pth] || new Set()); (Vv.motorisations || []).forEach(m => E.motsPage[pth].add(String(m.name || m).split(' \u00b7 ')[0].trim()));
      if (!E.nomPage[pth] || !Mo.sport) E.nomPage[pth] = M.name + ' ' + Mo.name;
    })));
    // fiches Cobra déjà sur la boutique (références)
    if (opts.ex) opts.ex.forEach(x => E.ex.add(String(x).toUpperCase()));
    else for (let p = 1; p <= 5; p++) { const j = await call('GET', '/v4/shops/' + SHOP + '/products?limit=100&page=' + p + '&search=Cobra'); (j.products || []).forEach(x => { if (/cobra/i.test(x.name) && x.sku) E.ex.add(String(x.sku).toUpperCase()); }); if (!j.products || j.products.length < 100) break; }
    // catalogue Cobra
    let cat = [];
    for (let p = 1; p <= 10; p++) { const j = await fetch('https://cobrasport.fr/products.json?limit=250&page=' + p).then(r => r.json()); if (!j.products || !j.products.length) break; cat = cat.concat(j.products); await dors(700); }
    E.catalogue = cat;
    const pageDe = s => Object.keys(E.catDe).find(u => u.endsWith('/' + s + '/'));
    const fiches = [];
    for (const p of cat) {
      if (p.tags.some(t => MOTO.test(t))) continue;
      const vs = p.variants.filter(v => v.available !== false);
      if (vs.some(v => v.sku && E.ex.has(String(v.sku).toUpperCase()))) { E.doublons.push(p.title); continue; }
      // sans référence ou sans poids chez Cobra : laissé de côté (rien n'est inventé)
      if (vs.some(v => !String(v.sku || '').trim() || !(+v.grams > 0))) { (E.incomplets = E.incomplets || []).push(p.title); continue; }
      const marques = p.tags.filter(t => t.startsWith('Make_')).map(t => t.slice(5)).concat(['Porsche']);
      const modeles = p.tags.filter(t => t.startsWith('Model_')).map(t => t.slice(6));
      const gens = new Set(), mots = new Set(), compat = [];
      for (const md of modeles) {
        const ent = VV.entrees(VV.trouver(marques, md));
        if (!ent.length) { (E.nonRelies[md] = E.nonRelies[md] || []).push(p.title); continue; }
        for (const [pg, ms] of ent) {
          const s = pg.replace(/^N:/, ''), u = pageDe(s);
          if (!u) { (E.nonRelies['page ' + s] = E.nonRelies['page ' + s] || []).push(p.title); continue; }
          gens.add(u);
          ms.forEach(m => { if (m === '*') (E.motsPage[u] || []).forEach(x => mots.add(x)); else mots.add(m); });
          compat.push((E.nomPage[u] || '') + ' ' + tagFR(md));
        }
      }
      const fk = famille(p), F = FAM[fk];
      const { nom, veh } = nommer(p);
      // dimensions de choix (attributs) : deux au plus ; deux options du même type sont réunies
      const dims = [];
      p.options.forEach((o, i) => { if (o.name === 'Title') return; const a = attrDe(o.name); const d = dims.find(x => x.a === a); if (d) d.idx.push(i); else dims.push({ a, idx: [i] }); });
      // plus de deux types de choix : les deux plus petits sont réunis dans un menu « Version »
      while (dims.length > 2) {
        const nb = d => new Set(vs.map(v => d.idx.map(i => v['option' + (i + 1)]).join('|'))).size;
        const tri = dims.slice().sort((x, y) => nb(x) - nb(y)), a1 = tri[0], a2 = tri[1];
        const pos = Math.min(dims.indexOf(a1), dims.indexOf(a2));
        const fus = { a: dims.some(d => d.a === 'ver') ? a1.a : 'ver', idx: a1.idx.concat(a2.idx).sort((x, y) => x - y) };
        dims.splice(dims.indexOf(a1), 1); dims.splice(dims.indexOf(a2), 1); dims.splice(pos, 0, fus);
      }
      const lab = (d, v) => { const parts = d.idx.map(i => v['option' + (i + 1)]).filter(x => x && x !== 'Default Title').map(traduire); let l = parts.join(' · '); if (d.a === 'emb') l = l.replace(/^Embouts /, '').replace(/ · Embouts /g, ' · '); return l || 'Standard'; };
      const membres = vs.map(v => {
        const labels = dims.map(d => lab(d, v));
        return { labels, label: labels.join(' · ') || 'Standard', sku: String(v.sku || '').trim(), prix: +v.price, g: +v.grams || 0, img: v.featured_image && v.featured_image.src };
      });
      const vu = {}; membres.forEach(m => { const k = m.labels.join('§'); if (vu[k]) { m.labels[m.labels.length - 1] += ' (' + m.sku + ')'; m.label = m.labels.join(' · '); } vu[m.labels.join('§')] = 1; });
      fiches.push({ src: p.id, handle: p.handle, titre: p.title, nom: nom.slice(0, 180), veh, fam: fk, F, gens: [...gens], mots: [...mots], compat: [...new Set(compat.map(x => x.trim()))], membres,
        imgs: p.images.map(i => i.src), corps: texteCobra(p.body_html), dims: dims.map(d => d.a), universel: !modeles.length });
    }
    E.fiches = fiches;
    if (opts.attribut !== false) await preparerAttribut(fiches);
    const st = { fiches: fiches.length, doublons: E.doublons.length, universels: fiches.filter(f => f.universel).length, sansPage: fiches.filter(f => !f.universel && !f.gens.length).length,
      avecChoix: fiches.filter(f => f.membres.length > 1).length, choixMax: Math.max(...fiches.map(f => f.membres.length)), nonRelies: Object.keys(E.nonRelies).length,
      motsAbsents: [...new Set(fiches.flatMap(f => f.mots).filter(m => !E.motDe[m]))], rayonCollecteur: E.rayonCollecteur, rayonDiffuseur: E.rayonDiffuseur,
      libellesAnglais: [...new Set(fiches.flatMap(f => f.membres.map(m => m.label)).filter(l => /\b(the|with|fitment|models?|resonated|valved|exhaust|tips?)\b/i.test(l)))].slice(0, 40),
      sansSku: fiches.filter(f => f.membres.some(m => !m.sku)).length, sansPoids: fiches.filter(f => f.membres.some(m => !m.g)).length, attributs: E.attrs, options: Object.fromEntries(Object.entries(E.optDe || {}).map(([k, v]) => [k, Object.keys(v).length])) };
    return st;
  };

  const ATTRS = { sil: ['Silencieux Cobra Sport', 'Silencieux'], emb: ['Embouts Cobra Sport', 'Embouts'], val: ['Valves Cobra Sport', 'Valves'], cat: ['Catalyseur Cobra Sport', 'Catalyseur'],
    mon: ['Montage Cobra Sport', 'Montage'], fin: ['Finition Cobra Sport', 'Finition'], opt: ['Option Cobra Sport', 'Option'], ver: ['Version Cobra Sport', 'Version'] };
  function attrDe(n) {
    n = String(n).toLowerCase();
    if (/tip.*valve/.test(n)) return 'emb';
    if (/centre section|silencer|exhaust style|configuration|rear section/.test(n)) return 'sil';
    if (/^(tips?|tailpipes?|tip options?|tailpipe options?)$/.test(n)) return 'emb';
    if (/valve/.test(n)) return 'val';
    if (/front (pipe|downpipe|section)|catalyst/.test(n)) return 'cat';
    if (/fitment|model variant/.test(n)) return 'mon';
    if (/colou?r/.test(n)) return 'fin';
    if (/resonator delete/.test(n)) return 'opt';
    return 'ver';
  }
  async function preparerAttribut(fiches) {
    const E = window.__cbE; E.attrs = {}; E.optDe = {};
    for (const k of Object.keys(ATTRS)) {
      const labels = [...new Set(fiches.filter(f => f.membres.length > 1).flatMap(f => f.membres.map(m => f.dims.indexOf(k) >= 0 ? m.labels[f.dims.indexOf(k)] : null)).filter(Boolean))];
      if (!labels.length) continue;
      let A = await call('GET', '/v4/shops/' + SHOP + '/attributes');
      let a = (A.attributes || []).find(x => x.name === ATTRS[k][0]);
      if (!a) { await call('POST', '/v4/shops/' + SHOP + '/attributes', { name: ATTRS[k][0], title: ATTRS[k][1], options: labels.slice(0, 150) }); a = (await call('GET', '/v4/shops/' + SHOP + '/attributes')).attributes.find(x => x.name === ATTRS[k][0]); }
      for (let tour = 0; a && tour < 20; tour++) {
        const manque = labels.filter(l => !a.options.some(o => o.name === l));
        if (!manque.length) break;
        await call('PATCH', '/v4/shops/' + SHOP + '/attributes/' + a.id, { name: a.name, title: a.title, options: a.options.map(o => ({ id: o.id, name: o.name })).concat(manque.slice(0, 150).map(n => ({ name: n }))), apply_new_order: false });
        a = (await call('GET', '/v4/shops/' + SHOP + '/attributes')).attributes.find(x => x.id === a.id);
      }
      if (a) { E.attrs[k] = a.id; E.optDe[k] = {}; a.options.forEach(o => { E.optDe[k][o.name] = o.option_id || o.id; }); }
    }
  }

  // ---------- textes ----------
  const DELAI = 'Pièce sur commande, expédiée sous 3 à 4 semaines.';
  function description(f, m) {
    const F = f.F;
    let h = '<p>' + esc(F.art) + ' Cobra Sport' + (f.veh ? ' pour ' + esc(f.veh) : '') + (m.length > 1 ? ', en ' + m.length + ' versions au choix' : '') + '. ' + esc(F.ex || '') + '</p>';
    h += '<p><strong>' + DELAI + '</strong></p>';
    if (f.corps) h += '<h2>Présentation Cobra Sport</h2>' + f.corps;
    h += '<h2>Caractéristiques</h2><ul><li>Type : ' + esc(F.fr.toLowerCase()) + '</li><li>Marque : Cobra Sport</li><li>Fabrication : à la main et sur commande</li>' +
      (m.length === 1 ? '<li>Référence Cobra Sport : ' + esc(m[0].sku) + '</li>' : '') + '</ul>';
    if (m.length > 1) h += '<h2>Versions disponibles</h2><ul>' + m.map(x => '<li><strong>' + esc(x.label) + '</strong> — réf. ' + esc(x.sku) + '</li>').join('') + '</ul>';
    if (f.compat.length) h += '<h2>Compatibilité</h2><ul>' + f.compat.map(c => '<li>' + esc(c) + '</li>').join('') + '</ul>';
    h += '<h2>Cobra Sport</h2><p>Cobra Sport fabrique des échappements en inox pour voitures et motos. Ils sont produits à Sheffield, au Royaume-Uni, fabriqués à la main et sur commande.</p>';
    h += '<h2>Pose et conseils</h2><p>Notre atelier du Pontet, près d\u2019Avignon, peut monter la pièce. Partout en France, nos centres partenaires (BR-Performance, Shiftech, Motortech…) s\u2019en chargent aussi, notamment à Paris, Lille, Bordeaux, Toulon et Toulouse.</p>';
    h += '<p>Un doute sur la compatibilité avec votre ' + esc(f.veh || 'voiture') + ' ? Contactez-nous avant de commander, avec la carte grise si besoin : nous vous confirmons la bonne référence et vous conseillons sur le montage.</p>';
    h += '<h2>Commande</h2><p>' + DELAI + ' Pour une pose à l\u2019atelier du Pontet, appelez-nous au 04 69 00 13 28 afin de réserver un créneau.</p>';
    return h;
  }
  const courte = (f, m) => '<p>' + esc(f.F.art) + ' Cobra Sport' + (f.veh ? ' pour ' + esc(f.veh) : '') + (m.length > 1 ? ' : ' + m.length + ' versions au choix' : '') + '. ' + DELAI + '</p>';
  function motsCles(f) {
    const v = new Set(['cobra sport', f.F.fr.toLowerCase()]);
    String(f.veh).toLowerCase().split(/[\s/()]+/).filter(w => w.length > 1 && !/^(et|ch|de|du|pour)$/.test(w)).slice(0, 8).forEach(w => v.add(w));
    return [...v];
  }

  async function envoyerImage(url, nom) {
    const cache = JSON.parse(localStorage.getItem('adp_cb_imgs') || '{}');
    if (cache[url + '|' + nom]) return cache[url + '|' + nom];
    const r = await call('POST', '/v3/image-manager/shops/' + SHOP + '/images/template', { url, fileName: nom });
    const x = Array.isArray(r) ? r[0] : (r.image || r.data || r);
    const id = x && +(x.id || x.id_file || x.image_id);
    if (id) { cache[url + '|' + nom] = id; localStorage.setItem('adp_cb_imgs', JSON.stringify(cache)); }
    return id;
  }

  window.__cbCreer = async function (f) {
    const E = window.__cbE, journal = [];
    const m = f.membres.slice().sort((a, b) => a.prix - b.prix);
    const base = m[0], gMin = Math.min(...m.map(x => x.g || 0));
    let id;
    if (f.__id) { id = f.__id; journal.push('reprise ' + id); }
    else {
      const d = await call('POST', P(MODELE) + '/duplicate');
      id = (d.summary && d.summary.id) || d.id || (d.product && d.product.id) || (d.data && d.data.id);
      if (!id) throw new Error('copie sans identifiant : ' + JSON.stringify(d).slice(0, 120));
      f.__id = id; journal.push('créée ' + id);
      const c0 = await call('GET', P(id));
      for (const g0 of (c0.variants.groups || [])) await call('DELETE', P(id) + '/variant-groups/' + g0.id);
      await call('PATCH', P(id) + '/publication', { status: 'hidden', variables: [] });
    }
    try {
      // photos : celles du produit (12 au plus), puis celles des versions qui n'y sont pas ; nom de fichier = nom du produit, « vue 2 »…
      const urls = [...new Set(f.imgs.slice(0, 12).concat(m.map(x => x.img).filter(Boolean)))].slice(0, 20);
      const idDe = {}, galerie = [];
      for (let i = 0; i < urls.length; i++) {
        const ext = (urls[i].split('?')[0].match(/\.(jpe?g|png|webp|gif)$/i) || [, 'jpg'])[1].toLowerCase();
        try { const iid = await envoyerImage(urls[i], slug(f.nom + (i ? ' vue ' + (i + 1) : '')) + '.' + ext); if (iid) { galerie.push(iid); idDe[urls[i]] = iid; } }
        catch (e) { journal.push('photo ' + (i + 1) + ' : ' + e.message.slice(0, 80)); }
      }
      const gens = f.gens.map(u => E.catDe[u]).filter(Boolean);
      const rayon = E.catDe[f.F.r === 'collecteur' ? E.rayonCollecteur : f.F.r === 'diffuseur' ? E.rayonDiffuseur : f.F.r];
      const main = gens[0] || rayon;
      const cats = [...new Set(gens.concat([rayon]))].filter(c => c && c !== main);
      const mots = [...new Set(f.mots.map(n => E.motDe[n]).filter(Boolean))];
      const filtres = [{ label_id: 1, value_ids: [f.F.t] }]; if (mots.length) filtres.push({ label_id: 2, value_ids: mots });
      const skuFiche = m.length > 1 ? 'COB-' + REF(base.sku) : REF(base.sku);
      const corpsG = { name: f.nom, description: description(f, m), short_description: courte(f, m), features: motsCles(f), brand_id: MARQUE, main_category_id: main, category_ids: cats, filters: filtres, sku: skuFiche };
      for (let k = 0; ; k++) {
        try { await call('PATCH', P(id) + '/general', corpsG); break; }
        catch (e) { if (!/sku/i.test(e.message) || k > 3) throw e; corpsG.sku = skuFiche + '-COB' + (k ? k : ''); journal.push('réf. fiche ' + corpsG.sku); }
      }
      await call('PATCH', P(id) + '/pricing', { price_tax_included: base.prix });
      // poids (règle ADP 21/12) : catback et lignes 10 kg, downpipe 5 kg ; sinon poids Cobra le plus élevé. Un seul poids par fiche.
      const varie = false;
      await call('PATCH', P(id) + '/shipping', { weight: POIDS_FIXE[f.fam] || Math.max(...m.map(x => x.g || 0)) || 1000 });
      if (galerie.length) await call('PATCH', P(id) + '/images', { image_ids: galerie });
      await call('PATCH', P(id) + '/seo', { title: f.nom.slice(0, 70), meta_description: (f.F.art + ' Cobra Sport' + (f.veh ? ' pour ' + f.veh : '') + (m.length > 1 ? ', ' + m.length + ' versions au choix' : '') + '. Pièce sur commande, expédiée sous 3 à 4 semaines.').slice(0, 160), use_default: { title: false, meta_description: false, url: true } });
      if (m.length === 1) {
        // la copie du modèle peut recevoir ses choix après coup : on les retire
        const c1 = await call('GET', P(id));
        for (const g1 of (c1.variants.groups || [])) await call('DELETE', P(id) + '/variant-groups/' + g1.id);
      }
      if (m.length > 1) {
        const dims = f.dims;
        const optsDim = dims.map((k, j) => { const ids = [...new Set(m.map(x => E.optDe[k] && E.optDe[k][x.labels[j]]))]; if (ids.some(o => !o)) throw new Error('choix manquant (' + k + ')'); return ids; });
        let cur = await call('GET', P(id));
        if ((cur.variants.groups || []).length) for (const g0 of cur.variants.groups) await call('DELETE', P(id) + '/variant-groups/' + g0.id);
        for (let j = 0; j < dims.length; j++) await call('POST', P(id) + '/variant-groups', { attribute_id: E.attrs[dims[j]], option_ids: optsDim[j], title: ATTRS[dims[j]][1], required: true });
        cur = await call('GET', P(id));
        const gs = dims.map(k => cur.variants.groups.find(g => g.attributes.length === 1 && g.attributes[0].attribute_id === E.attrs[k]));
        if (gs.some(g => !g)) throw new Error('groupes introuvables');
        if (gs.length === 2) {
          try { await call('PUT', P(id) + '/variant-groups/order', { group_ids: gs.map(g => g.id) }); } catch (e) { journal.push('ordre : ' + e.message.slice(0, 60)); }
          await call('POST', P(id) + '/variant-groups/cross', { group_ids: gs.map(g => g.id) });
          cur = await call('GET', P(id));
        }
        const gx = gs.length === 2 ? cur.variants.groups.find(g => g.attributes.length === 2) : cur.variants.groups.find(g => g.id === gs[0].id);
        if (!gx) throw new Error('groupe croisé introuvable');
        await call('PATCH', P(id) + '/variant-groups/' + gx.id, { settings: Object.assign({}, gx.settings, { stock_mode: 'none', manage_price: true, manage_weight: varie, manage_images: true, manage_sku: true }) });
        const vx = (await call('GET', P(id))).variants.groups.find(g => g.id === gx.id).variants;
        const cle = opts => dims.map(k => (opts.find(o => o.attribute_id === E.attrs[k]) || {}).option_id).join('§');
        const parCombo = {}; m.forEach(x => { parCombo[dims.map((k, j) => E.optDe[k][x.labels[j]]).join('§')] = x; });
        let actifs = 0;
        const lignes = vx.map(v => {
          const x = parCombo[cle(v.options)];
          if (!x) return { id: v.id, active: false };
          actifs++;
          return { id: v.id, active: true, price_tax_included: Math.round((x.prix - base.prix) * 100) / 100, weight: varie ? x.g - gMin + 1 : 0, sku: REF(x.sku), image_id: idDe[x.img] || galerie[0] };
        });
        if (actifs !== m.length) throw new Error('combinaisons trouvées ' + actifs + '/' + m.length);
        for (let k = 0; ; k++) {
          try { await call('PATCH', P(id) + '/variants', { variants: lignes }); break; }
          catch (e) {
            const n = (e.message.match(/variants\[(\d+)\]\.sku[^}]*sku_used/) || [])[1];
            if (n === undefined || k > 60) throw e;
            lignes[+n].sku += '-COB'; journal.push('réf. ' + lignes[+n].sku);
          }
        }
      }
      await call('PATCH', P(id) + '/publication', { status: 'hidden', variables: [] });
      await call('POST', P(id) + '/draft/commit', { complete: true });
    } catch (e) {
      try { await call('DELETE', P(id) + '/draft'); } catch (e2) {}
      e.message = 'fiche ' + id + ' : ' + e.message; throw e;
    }
    return { id, journal };
  };

  // poids d'une fiche déjà créée : règle 10 kg / 5 kg, un seul poids
  window.__cbFixPoids = async function (id, f) {
    const d = await call('GET', P(id));
    if (d.summary.has_draft) return 'brouillon en cours';
    const w = window.__cbPoids(f);
    const gs = (d.variants.groups || []).filter(g => g.settings && g.settings.manage_weight);
    if (d.shipping.weight === w && !gs.length) return 'déjà';
    try {
      await call('PATCH', P(id) + '/shipping', { weight: w });
      for (const g of gs) await call('PATCH', P(id) + '/variant-groups/' + g.id, { settings: Object.assign({}, g.settings, { manage_weight: false }) });
      await call('POST', P(id) + '/draft/commit', { complete: true });
      return 'ok ' + w;
    } catch (e) { try { await call('DELETE', P(id) + '/draft'); } catch (e2) {} return 'ERR ' + e.message.slice(0, 120); }
  };

  window.__cbLot = async function (fiches, cle) {
    const ET = JSON.parse(localStorage.getItem(cle) || '{}');
    const S = (window.__cbEtats = window.__cbEtats || {})[cle] = { total: fiches.length, faits: 0, ok: 0, erreurs: 0, en: '', arret: '' };
    for (let i = 0; i < fiches.length; i++) {
      if (window.__cbStop) { S.arret = 'arrêt demandé'; break; }
      const f = fiches[i], k = String(f.src);
      if (ET[k] && /^ok/.test(ET[k])) { S.faits++; S.ok++; continue; }
      const repris = ET[k] && (ET[k].match(/^ERREUR fiche (\d+)/) || [])[1];
      if (repris) f.__id = +repris;
      S.en = f.nom;
      try { const r = await window.__cbCreer(f); ET[k] = 'ok ' + r.id + (r.journal.length ? ' | ' + r.journal.join(' ; ').slice(0, 300) : ''); S.ok++; }
      catch (e) { ET[k] = 'ERREUR ' + e.message.slice(0, 300); S.erreurs++; if (/limit|quota|plan|forfait/i.test(e.message)) { S.arret = e.message.slice(0, 200); localStorage.setItem(cle, JSON.stringify(ET)); break; } }
      S.faits++; localStorage.setItem(cle, JSON.stringify(ET));
    }
    if (!S.arret) S.en = 'fini';
    return S;
  };
})();
