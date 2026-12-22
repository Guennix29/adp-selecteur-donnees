// Maxton Design : création des pages voitures, des rayons et des fiches (masquées), contrôle, mise en ligne. À lancer dans l'onglet admin.dropizi.fr.
(() => {
  const SHOP = 70757, API = 'https://api.wizishop.com', CLE = 'adp_mx_etat', DELAI = 'Sur commande : livré sous 1 à 4 semaines', V3 = '/v3/shops/' + SHOP, P = id => '/v4/shops/' + SHOP + '/products/' + id;
  const RAY = { 'lames-avant': 'Lames de pare-chocs avant', 'bas-de-caisse': 'Bas de caisse', 'splitters-lames-arriere': 'Splitters & lames arrière', 'becquets-spoilers': 'Becquets & ailerons', 'kits-complets': 'Kits carrosserie & pare-chocs' };
  const tok = () => JSON.parse(localStorage.getItem('wizi_api_credentials_key')).data.token, dors = ms => new Promise(r => setTimeout(r, ms)), E = window.__mxE = window.__mxE || {};
  async function call(m, p, b) {
    let der = '';
    for (let i = 1; i <= 14; i++) {
      let r; try { r = await fetch(API + p, { method: m, headers: { Authorization: 'Bearer ' + tok(), 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); } catch (e) { der = 'réseau'; await dors(3000 * i); continue; }
      if (r.status === 401) { der = 'session'; E.session = Date.now(); await dors(20000 * i); continue; }
      if (r.status === 429 || r.status >= 500) { der = '' + r.status; E.lents = (E.lents || 0) + 1; await dors(2000 * i); continue; }
      const t = await r.text(); if (!r.ok) throw new Error(m + ' ' + p.replace(/\/v[34]\/(image-manager\/)?shops\/70757/, '') + ' ' + r.status + ' ' + t.replace(/\s+/g, ' ').slice(0, 220));
      return t ? JSON.parse(t) : {};
    }
    throw new Error('serveur indisponible (' + der + ') ' + p);
  }
  window.__mxCall = call;
  const slug = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 100);
  const liste = r => r.results || r.categories || r.brands || r.data || r;
  async function cats() { const o = {}; const w = (l, par) => l.forEach(x => { o[x.url] = { id: x.id, par, n: x.name, v: x.visible }; if (x.children) w(x.children, x.id); }); w(liste(await call('GET', V3 + '/categories?limit=3000')), 0); return o; }
  window.__mxInit = async d => {
    if (d) Object.assign(E, d); E.cat = await cats(); E.moto = {}; (await call('GET', V3 + '/product-filters/label/2')).values.forEach(v => { E.moto[v.value] = v.id; E.moto['§' + v.value.toLowerCase()] = v.id; });
    const b = liste(await call('GET', V3 + '/brands?limit=300')).find(x => /^maxton design$/i.test(x.name)); E.marque = b && b.id;
    const pg = [...new Set(E.fiches.flatMap(f => f.mp.map(x => x[0])))], ms = [...new Set(E.fiches.flatMap(f => f.mp.flatMap(x => x[1])))];
    E.manque = pg.filter(s => !E.cat[s]); E.mots = ms.filter(n => !E.moto[n] && !E.moto['§' + n.toLowerCase()]); E.ray = {}; for (const u in RAY) if (E.cat[u]) E.ray[u] = E.cat[u].id;
    return { fiches: E.fiches.length, manque: E.manque.length, inconnues: E.manque.filter(s => !E.PAGES[s]), mots: E.mots, marque: E.marque, ray: E.ray };
  };
  window.__mxPages = async () => {
    const S = window.__mxPS = { n: 0, j: [], err: [] };
    if (!E.marque) await call('POST', V3 + '/brands', { name: 'Maxton Design' });
    for (const u in RAY) if (!E.cat[u]) await call('POST', V3 + '/categories', { id_parent: 1083, name: RAY[u], url: u, menu_title: RAY[u], visible: false, meta: { title: RAY[u] + ' | ADP Shop', description: RAY[u] + ' pour votre voiture sur ADP Shop. Filtrez par véhicule et par marque.' }, content: '' });
    for (const s of E.manque) {
      const q = E.PAGES[s];
      try {
        if (!E.cat[q[0]]) { await call('POST', V3 + '/categories', { id_parent: 0, name: q[1], url: q[0], menu_title: q[1], visible: false, meta: { title: 'Pièces performance ' + q[1] + ' | ADP Shop', description: 'Pièces performance pour ' + q[1] + ' sur ADP Shop : choisissez votre modèle, puis filtrez par motorisation, marque et type de pièce.' }, content: '' }); E.cat = await cats(); S.j.push('marque auto ' + q[1]); }
        const an = q[4] ? ' (' + (q[5] ? q[4] + '-' + q[5] : 'depuis ' + q[4]) + ')' : '', nom = (q[2] + ' ' + (q[3].startsWith(q[2]) ? q[3].slice(q[2].length).trim() : q[3])).trim() + an, long = q[1] + ' ' + nom;
        await call('POST', V3 + '/categories', { id_parent: E.cat[q[0]].id, name: nom, url: s, menu_title: nom, visible: false, meta: { title: 'Pièces performance ' + long + ' | ADP Shop', description: ('Pièces performance pour ' + long + ' sur ADP Shop. Filtrez par motorisation, marque et type de pièce.').slice(0, 160) }, content: '' }); S.n++;
      } catch (e) { S.err.push(s + ' ' + e.message.slice(0, 160)); }
    }
    S.fin = await window.__mxInit(); S.fini = true; return S;
  };
  async function photo(num, nom) {
    const base = 'https://www.maxtondesign.fr/img/p/' + String(num).split('').join('/') + '/' + num; let der;
    for (const u of [base + '.jpg', base + '-large_default.jpg']) { try { const r = await call('POST', '/v3/image-manager/shops/' + SHOP + '/images/template', { url: u, fileName: nom }), x = Array.isArray(r) ? r[0] : (r.image || r.data || r); if (x && (x.id || x.id_file)) return +(x.id || x.id_file); } catch (e) { der = e; if (/indisponible/.test(e.message)) throw e; } }
    throw der || new Error('photo sans identifiant');
  }
  const mots = f => [...new Set(f.mp.flatMap(x => x[1]))].map(n => E.moto[n] || E.moto['§' + n.toLowerCase()]);
  const rayon = f => typeof f.ray === 'number' ? f.ray : E.ray[f.ray];
  async function creer(f, modele) {
    const j = []; let id = f.__id;
    if (!id) {
      const d = await call('POST', P(modele || E.modele) + '/duplicate'); id = (d.summary && d.summary.id) || d.id || (d.product && d.product.id) || (d.data && d.data.id); if (!id) throw new Error('copie sans identifiant'); f.__id = id;
      if (modele) { const c0 = await call('GET', P(id)); for (const g of (c0.variants.groups || [])) await call('DELETE', P(id) + '/variant-groups/' + g.id); }
    }
    try {
      const gens = f.mp.map(x => (E.cat[x[0]] || {}).id), ms = mots(f), ry = rayon(f); if (gens.some(x => !x) || ms.some(x => !x) || !ry || !E.marque) throw new Error('page, rayon ou motorisation manquante');
      const n0 = slug(f.nom), res = await Promise.all(f.img.map((n, i) => photo(n, n0 + (i ? '-vue-' + (i + 1) : '') + '.jpg').catch(e => { if (/indisponible/.test(e.message)) throw e; j.push('photo ' + (i + 1) + ' refusée'); return 0; }))), gal = res.filter(Boolean); if (!gal.length) throw new Error('aucune photo');
      const fl = [{ label_id: 1, value_ids: [f.tp] }]; if (ms.length) fl.push({ label_id: 2, value_ids: [...new Set(ms)] });
      const G = { name: f.nom, description: f.desc, short_description: f.courte, features: f.cles, brand_id: E.marque, main_category_id: gens[0], category_ids: [...new Set(gens.concat([ry]))].filter(c => c !== gens[0]), filters: fl, sku: f.ref };
      for (let k = 0; ; k++) { try { await call('PATCH', P(id) + '/general', G); break; } catch (e) { if (!/sku/i.test(e.message) || k > 2) throw e; G.sku = f.ref + '-' + f.id + (k || ''); j.push('réf. ' + G.sku); } }
      await call('PATCH', P(id) + '/pricing', { price_tax_included: f.prix });
      if (modele || f.poids !== 5000) await call('PATCH', P(id) + '/shipping', { weight: f.poids, enabled: true });
      if (modele) await call('PATCH', P(id) + '/stock', { managed: false });
      await call('PATCH', P(id) + '/images', { image_ids: gal });
      await call('PATCH', P(id) + '/seo', { title: f.nom.slice(0, 70), meta_description: (f.nom + '. Pièce sur commande, livrée sous 1 à 4 semaines.').slice(0, 160), use_default: { title: false, meta_description: false, url: true } });
      // toujours : une copie est masquée, mais son brouillon porte « visible » et passerait en ligne à l'enregistrement
      await call('PATCH', P(id) + '/publication', { status: 'hidden', variables: [{ id: 2, value: DELAI }] });
      await call('POST', P(id) + '/draft/commit', { complete: true });
    } catch (e) { try { await call('DELETE', P(id) + '/draft'); } catch (e2) {} e.message = 'fiche ' + id + ' : ' + e.message; throw e; }
    return { id, j };
  }
  window.__mxCreer = creer;
  const lit = () => JSON.parse(localStorage.getItem(CLE) || '{}');
  window.__mxPar = async (fiches, n, modele) => {
    const ET = window.__mxET = lit(), S = window.__mxS = { total: fiches.length, ok: 0, err: 0, suite: 0, fini: false, arret: '', t0: Date.now() }, Q = fiches.slice(); let k = 0;
    const un = async () => {
      while (Q.length && !window.__mxStop && !S.arret) {
        const f = Q.shift(), a = ET[f.id] || ''; if (/^ok/.test(a)) { S.ok++; continue; }
        const rep = (a.match(/^ERREUR fiche (\d+)/) || [])[1]; if (rep) f.__id = +rep;
        try { const r = await creer(f, modele); ET[f.id] = 'ok ' + r.id + (r.j.length ? ' | ' + r.j.join(' ; ').slice(0, 160) : ''); S.ok++; S.suite = 0; } catch (e) { ET[f.id] = 'ERREUR ' + e.message.slice(0, 240); S.err++; if (++S.suite > 25) S.arret = e.message.slice(0, 200); }
        if (++k % 5 === 0 || Q.length < 10) localStorage.setItem(CLE, JSON.stringify(ET));
      }
    };
    await Promise.all(Array.from({ length: n }, un)); localStorage.setItem(CLE, JSON.stringify(ET)); S.fini = true; return S;
  };
  window.__mxEt = () => JSON.stringify([window.__mxS, Math.round((Date.now() - window.__mxS.t0) / 1000), E.lents || 0, E.session || 0, Object.entries(window.__mxET).filter(([, v]) => !/^ok \d+$/.test(v)).slice(-5)]);
  const idDe = f => +((window.__mxET[f.id] || '').match(/^ok (\d+)/) || [])[1];
  window.__mxVerif = async (fiches, n, pub) => {
    window.__mxET = window.__mxET || lit(); const K = window.__mxK = { n: 0, ok: 0, pb: [], ph: [], fini: false }, Q = fiches.slice();
    const un = async () => {
      while (Q.length) {
        const f = Q.shift(), id = idDe(f), p = []; K.n++; if (!id) { K.pb.push(f.id + ' non créée'); continue; }
        try {
          const d = await call('GET', P(id)), g = d.general, e = (c, t) => { if (!c) p.push(t); }, im = (d.images.images || []).length, fv = l => { const x = (g.filters || []).find(y => y.label_id === l); return x ? (x.value_ids || x.values.map(v => v.id)) : []; }, cs = [g.main_category_id].concat(g.category_ids || []);
          e(!d.summary.has_draft, 'brouillon'); e(d.summary.publication === (pub || 'hidden'), d.summary.publication); e(d.summary.state === 'complete', d.summary.state); e(g.name === f.nom, 'nom'); e(+d.pricing.price_tax_included === f.prix, 'prix ' + d.pricing.price_tax_included); e(d.shipping.weight === f.poids && d.shipping.enabled, 'poids ' + d.shipping.weight); e(!d.stock.managed, 'stock'); e(g.brand_id === E.marque, 'marque'); e(im > 0, 'sans photo'); if (im !== f.img.length) K.ph.push(id + ':' + im + '/' + f.img.length);
          e(cs.length === new Set(f.mp.map(x => E.cat[x[0]].id).concat([rayon(f)])).size && f.mp.every(x => cs.includes(E.cat[x[0]].id)) && cs.includes(rayon(f)), 'rangement'); e(fv(1).join() === '' + f.tp, 'type'); const m1 = [...new Set(mots(f))].sort().join(), m2 = fv(2).slice().sort().join(); e(m1 === m2, 'motorisations'); e(!(d.variants.groups || []).length, 'choix'); e(JSON.stringify(d.publication.variables || '').includes('1 à 4 semaines'), 'délai'); e((d.images.images || []).every(x => !/milltek|rm-motors/i.test(x.file_name)), 'photo étrangère');
        } catch (x) { p.push(x.message.slice(0, 100)); }
        if (p.length) K.pb.push(id + ' ' + p.join(', ')); else K.ok++;
      }
    };
    await Promise.all(Array.from({ length: n }, un)); K.fini = true; return K;
  };
  window.__mxPublier = async (fiches, n) => {
    window.__mxET = window.__mxET || lit(); const L = JSON.parse(localStorage.getItem('adp_mx_pub') || '{}'), S = window.__mxL = { n: 0, ok: 0, br: [], err: [], fini: false }, Q = fiches.map(idDe).filter(i => i && !L[i]); let k = 0;
    const un = async () => { while (Q.length && !window.__mxStop) { const id = Q.shift(); S.n++; try { const d = await call('GET', P(id)); if (d.summary.has_draft) { S.br.push(id); continue; } if (d.summary.publication !== 'visible') { await call('PATCH', P(id) + '/publication', { status: 'visible', variables: [{ id: 2, value: DELAI }] }); await call('POST', P(id) + '/draft/commit', { complete: true }); } S.ok++; L[id] = 1; if (++k % 10 === 0) localStorage.setItem('adp_mx_pub', JSON.stringify(L)); } catch (e) { S.err.push(id + ' ' + e.message.slice(0, 120)); try { await call('DELETE', P(id) + '/draft'); } catch (e2) {} } } };
    await Promise.all(Array.from({ length: n }, un)); localStorage.setItem('adp_mx_pub', JSON.stringify(L)); S.fini = true; return S;
  };
})();
