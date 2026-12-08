// PROTOTYPE - NOT FOR PRODUCTION
// ---------- guarda-roupa: monte o figurino do seu herói ou heroína ----------
// Funciona sobre um "alvo" com { skin, hair, hairS, fem, ninja, scarf, outfit } (a campanha S ou a criação NG).
const WCOL = ['#1a1822', '#2e2a38', '#4a4458', '#7c8694', '#e8e4dc', '#f0f0f0', '#5a1420', '#d0202c', '#ff7a1a', '#f0c840', '#3a5a2a', '#8ac040', '#1e3a6a', '#3aa0ff', '#a8c8e0', '#7a4ae0', '#c050a0', '#6a4a2a', '#c8a070', '#24202c'];
const WEYE = ['#1a1420', '#e01828', '#3aa0ff', '#8ac040', '#ffb020', '#b080ff', '#f0f0f0'];
const WSLOTS = [['body', 'Roupa'], ['legs', 'Calça'], ['boots', 'Botas'], ['accent', 'Faixa e detalhes'], ['scarfc', 'Cachecol'], ['capec', 'Capa'], ['bandc', 'Faixa da cabeça'], ['hoodc', 'Capuz'], ['maskc', 'Máscara']];
const WHATS = [['auto', 'Da classe'], ['band', 'Faixa ninja'], ['hood', 'Capuz'], ['helm', 'Elmo'], ['wiz', 'Chapéu de mago'], ['crown', 'Coroa'], ['none', 'Nada']];
const WWPN = [['auto', 'Da classe'], ['katana', 'Katana'], ['sword', 'Espada'], ['dagger', 'Adagas'], ['hammer', 'Martelo']];
/** Figurinos prontos: um toque veste tudo, depois dá para trocar peça por peça. */
const FIGS = [
  { n: 'Assino Rubro', ninja: 1, scarf: 1, o: { body: '#2e2a38', legs: '#24202c', boots: '#16141c', accent: '#d0202c', scarfc: '#d8282c', capec: '#5a1420', eye: '#e01828', bandc: '#34303e', hat: 'band', cape: 1, wpn: 'katana', shield: 0 } },
  { n: 'Samurai Branco', ninja: 1, scarf: 0, o: { body: '#e8e4dc', legs: '#3a3a4a', boots: '#24202c', accent: '#c83a3a', bandc: '#f0f0f0', eye: '#1a1420', hat: 'band', mask: 0, cape: 0, wpn: 'katana', shield: 0 } },
  { n: 'Sombra da Noite', ninja: 1, scarf: 0, o: { body: '#1a1822', legs: '#121018', boots: '#0e0c12', accent: '#7a4ae0', hoodc: '#1a1822', maskc: '#2a2238', eye: '#b080ff', hat: 'hood', mask: 1, cape: 1, capec: '#24203a', wpn: 'dagger', shield: 0 } },
  { n: 'Cavaleiro Real', ninja: 0, scarf: 0, o: { body: '#7c8694', legs: '#4a4458', boots: '#2e2a38', accent: '#f0c840', capec: '#1e3a6a', eye: '#1a1420', hat: 'helm', cape: 1, wpn: 'sword', shield: 1 } },
  { n: 'Rei Dourado', ninja: 0, scarf: 1, o: { body: '#c8a040', legs: '#5a1420', boots: '#3a2a1a', accent: '#f0c840', scarfc: '#f0c840', capec: '#8a1a2a', eye: '#1a1420', hat: 'crown', cape: 1, wpn: 'sword', shield: 1 } },
  { n: 'Caçador da Mata', ninja: 0, scarf: 0, o: { body: '#3a5a2a', legs: '#4a3a2e', boots: '#2a1e14', accent: '#8ac040', hoodc: '#2a4a22', eye: '#2a6a1a', hat: 'hood', mask: 0, cape: 1, capec: '#2a3a1a' } },
  { n: 'Lâmina de Gelo', ninja: 1, scarf: 1, o: { body: '#a8c8e0', legs: '#3a4a6a', boots: '#24304a', accent: '#3aa0ff', scarfc: '#e8f4ff', bandc: '#e8f4ff', eye: '#3aa0ff', hat: 'band', cape: 0, wpn: 'katana', shield: 0 } },
  { n: 'Dragão de Fogo', ninja: 1, scarf: 1, o: { body: '#3a1a14', legs: '#24120e', boots: '#140a08', accent: '#ff7a1a', scarfc: '#ff4a1a', capec: '#7a1a0a', bandc: '#2a1410', eye: '#ffb020', hat: 'band', cape: 1, wpn: 'katana', shield: 0 } },
  { n: 'Sem figurino', ninja: null, scarf: null, o: {} },
];
const FIGKEY = 'ultima_coroa_figurinos';
function figSaved() { try { return JSON.parse(lsGet(FIGKEY) || '[]'); } catch (e) { return []; } }
/** Look de prévia para o alvo (S usa kingdom/cls, NG usa k/c). */
function wardLook(T) { return playerLook({ k: T.kingdom != null ? T.kingdom : T.k, c: T.cls || T.c, skin: T.skin, hair: T.hair, hairS: T.hairS, rank: T.rank || 0, it: T.eq && T.eq.arma, fem: T.fem, scarf: T.scarf, ninja: T.ninja, outfit: T.outfit }); }
function drawFig(cn, L, dir, sc) { const g = cn.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, cn.width, cn.height); const s = rimShade(genHeroHD(L, dir, 'i', 0)); const fit = Math.max(1, Math.floor(Math.min(cn.width / s.width, cn.height / s.height))), k = sc ? Math.min(sc, fit) : fit; g.drawImage(s, Math.round((cn.width - s.width * k) / 2), Math.round((cn.height - s.height * k) / 2), s.width * k, s.height * k); }
/** Abre o guarda-roupa num modal. onDone é chamado a cada troca (para atualizar o herói no mundo). */
function openWardrobe(T, onDone) {
  T.outfit = T.outfit || {};
  let tab = 'figs';
  const changed = () => { if (onDone) onDone(); fill($('mdB')); };
  const fill = b => {
    const F = T.outfit, C = CLS[T.cls || T.c], melee = !C.ranged;
    const sw = (key, list, cur) => `<div class="sw">${list.map(c => `<button class="b${cur === c ? ' wsel' : ''}" style="background:${c}" data-wc="${key}|${c}" aria-label="${key} ${c}"></button>`).join('')}<button class="b dk mini" data-wc="${key}|" title="Voltar ao padrão">padrão</button></div>`;
    const opt = (key, list, cur) => `<div class="sw">${list.map(([v, n]) => `<button class="b ${String(cur) === String(v) ? 'grn' : 'dk'}" data-wo="${key}|${v}">${n}</button>`).join('')}</div>`;
    const tabs = [['figs', 'Figurinos prontos'], ['pecas', 'Peças e cores'], ['corpo', 'Corpo e cabelo'], ['meus', 'Meus figurinos']];
    let body = '';
    if (tab === 'figs') body = `<p>Toque num figurino para vestir. Depois ajuste peça por peça em <b>Peças e cores</b>.</p><div class="figs">${FIGS.map((f, i) => `<button class="box card fig" data-fig="${i}"><canvas data-fc="${i}" width="56" height="56" style="width:56px;height:56px"></canvas><small>${f.n}</small></button>`).join('')}</div>`;
    else if (tab === 'pecas') body = `<b>Cabeça</b>${opt('hat', WHATS, F.hat || 'auto')}<b>Máscara no rosto</b>${opt('mask', [['', 'Da classe'], ['1', 'Sim'], ['0', 'Não']], F.mask == null ? '' : F.mask)}<b>Capa</b>${opt('cape', [['', 'Pelo posto'], ['1', 'Sim'], ['0', 'Não']], F.cape == null ? '' : F.cape)}<b>Cachecol</b>${opt('scarfOn', [['1', 'Sim'], ['0', 'Não']], T.scarf ? 1 : 0)}` +
      (melee ? `<b>Arma</b>${opt('wpn', WWPN, F.wpn || 'auto')}<b>Escudo</b>${opt('shield', [['', 'Da classe'], ['1', 'Sim'], ['0', 'Não']], F.shield == null ? '' : F.shield)}` : '') +
      WSLOTS.map(([k, n]) => `<b>${n}</b>${sw(k, WCOL, F[k])}`).join('') + `<b>Olhos</b>${sw('eye', WEYE, F.eye)}`;
    else if (tab === 'corpo') body = `<b>Estilo</b>${opt('ninja', [['1', 'Assino Guerreiro'], ['0', 'Clássico']], T.ninja ? 1 : 0)}<b>Herói ou heroína</b>${opt('fem', [['0', 'Herói'], ['1', 'Heroína']], T.fem ? 1 : 0)}<b>Penteado</b>${opt('hairS', [['short', 'Curto'], ['long', 'Longo'], ['spiky', 'Espetado'], ['pony', 'Rabo']], T.hairS)}<b>Pele</b><div class="sw">${SKINS.map(c => `<button class="b${T.skin === c ? ' wsel' : ''}" style="background:${c}" data-wb="skin|${c}" aria-label="Pele"></button>`).join('')}</div><b>Cabelo</b><div class="sw">${HAIRS.concat(['#e8e8f0', '#3a6ad0', '#c050a0']).map(c => `<button class="b${T.hair === c ? ' wsel' : ''}" style="background:${c}" data-wb="hair|${c}" aria-label="Cabelo"></button>`).join('')}</div>`;
    else { const sv = figSaved(); body = `<p>Guarde até 6 figurinos seus e vista quando quiser (ficam salvos neste aparelho).</p><button class="b grn" id="figSave">Guardar o figurino atual</button>` + (sv.length ? sv.map((f, i) => `<div class="row"><canvas data-mc="${i}" width="52" height="52" style="width:52px;height:52px"></canvas><div class="tx"><b>${esc(f.n)}</b></div><div class="bs"><button class="b grn" data-mv="${i}">Vestir</button><button class="b dk" data-md="${i}">Apagar</button></div></div>`).join('') : '<p><small>Nenhum ainda.</small></p>'); }
    b.innerHTML = `<div class="ward"><div class="wprev"><canvas id="wfF" width="104" height="104"></canvas><canvas id="wfS" width="104" height="104"></canvas><canvas id="wfB" width="104" height="104"></canvas></div>
      <div class="sw wtabs">${tabs.map(([v, n]) => `<button class="b ${tab === v ? 'grn' : 'dk'}" data-wt="${v}">${n}</button>`).join('')}</div><div class="pw wbody">${body}</div></div>`;
    const L = wardLook(T); drawFig($('wfF'), L, 0, 3); drawFig($('wfS'), L, 2, 3); drawFig($('wfB'), L, 1, 3);
    b.querySelectorAll('[data-fc]').forEach(cn => { const f = FIGS[+cn.dataset.fc]; drawFig(cn, wardLook(Object.assign({}, T, { outfit: f.o, ninja: f.ninja == null ? T.ninja : !!f.ninja, scarf: f.scarf == null ? T.scarf : !!f.scarf })), 0, 2); });
    const sv = figSaved(); b.querySelectorAll('[data-mc]').forEach(cn => { const f = sv[+cn.dataset.mc]; drawFig(cn, wardLook(Object.assign({}, T, f.t)), 0); });
    b.querySelectorAll('[data-wt]').forEach(x => x.onclick = () => { sfx('click'); tab = x.dataset.wt; fill(b); });
    b.querySelectorAll('[data-fig]').forEach(x => x.onclick = () => { const f = FIGS[+x.dataset.fig]; T.outfit = JSON.parse(JSON.stringify(f.o)); if (f.ninja != null) T.ninja = !!f.ninja; if (f.scarf != null) T.scarf = !!f.scarf; sfx('coin'); toast('Vestiu: ' + f.n); changed(); });
    b.querySelectorAll('[data-wc]').forEach(x => x.onclick = () => { const [k, v] = x.dataset.wc.split('|'); if (v) T.outfit[k] = v; else delete T.outfit[k]; if (k === 'scarfc' && v) T.scarf = true; if (k === 'capec' && v && T.outfit.cape == null) T.outfit.cape = 1; if ((k === 'hoodc') && v) T.outfit.hat = 'hood'; if (k === 'bandc' && v) T.outfit.hat = 'band'; if (k === 'maskc' && v) T.outfit.mask = 1; sfx('click'); changed(); });
    b.querySelectorAll('[data-wo]').forEach(x => x.onclick = () => { const [k, v] = x.dataset.wo.split('|'); sfx('click');
      if (k === 'scarfOn') T.scarf = v === '1'; else if (k === 'ninja') T.ninja = v === '1'; else if (k === 'fem') T.fem = v === '1'; else if (k === 'hairS') T.hairS = v;
      else if (k === 'mask' || k === 'cape' || k === 'shield') { if (v === '') delete T.outfit[k]; else T.outfit[k] = +v; }
      else T.outfit[k] = v; changed(); });
    b.querySelectorAll('[data-wb]').forEach(x => x.onclick = () => { const [k, v] = x.dataset.wb.split('|'); T[k] = v; sfx('click'); changed(); });
    if ($('figSave')) $('figSave').onclick = () => { const s2 = figSaved(); const n = 'Figurino ' + (s2.length + 1); s2.unshift({ n, t: { outfit: JSON.parse(JSON.stringify(T.outfit)), ninja: T.ninja, scarf: T.scarf, fem: T.fem, hairS: T.hairS, hair: T.hair, skin: T.skin } }); lsSet(FIGKEY, JSON.stringify(s2.slice(0, 6))); sfx('level'); toast('Guardado: ' + n); fill(b); };
    b.querySelectorAll('[data-mv]').forEach(x => x.onclick = () => { const f = figSaved()[+x.dataset.mv]; Object.assign(T, JSON.parse(JSON.stringify(f.t))); sfx('coin'); toast('Vestiu: ' + f.n); changed(); });
    b.querySelectorAll('[data-md]').forEach(x => x.onclick = () => { const s2 = figSaved(); s2.splice(+x.dataset.md, 1); lsSet(FIGKEY, JSON.stringify(s2)); sfx('click'); fill(b); });
  };
  openModal('Guarda-roupa', fill);
}
/** Guarda-roupa da campanha: atualiza o herói em jogo a cada troca. */
function campaignWardrobe() { openWardrobe(S, () => { if (P) P.look = playerLook(); save(); }); }
