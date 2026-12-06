// ARCA · Controle de animais
// Dados e fotos no Supabase; só quem faz login lê e grava.

const sb = supabase.createClient(ARCA_SUPABASE.url, ARCA_SUPABASE.key);

const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hoje = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const fmt = iso => iso ? iso.split('-').reverse().join('/') : '—';
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const L = {
  especie: { cao: 'Cachorro', gato: 'Gato' },
  sexo: { M: 'Macho', F: 'Fêmea' },
  porte: { P: 'Pequeno', M: 'Médio', G: 'Grande' },
  idade: { filhote: 'Filhote', adulto: 'Adulto', idoso: 'Idoso' },
  castrado: { sim: 'Castrado', nao: 'Não castrado', '?': 'Não sei' },
  situacao: { abrigo: 'No abrigo', lar_temp: 'Lar temporário', adotado: 'Adotado', obito: 'Óbito' },
  entrada: { resgate: 'Resgate', nascimento: 'Nasceu no abrigo', devolucao: 'Devolução de adoção', ja_estava: 'Já estava no abrigo' },
};
const ICONE = { cao: '🐶', gato: '🐱' };

let db = { config: { base: 650, dataBase: hoje() }, animais: [] };

// ---------- banco ----------
const doBanco = r => ({
  id: r.id, nome: r.nome || '', especie: r.especie, sexo: r.sexo, idade: r.idade, porte: r.porte,
  castrado: r.castrado, raca: r.raca || '', pelagem: r.pelagem || '', obs: r.obs || '', fotos: r.fotos || [],
  entrada: { tipo: r.entrada_tipo, data: r.entrada_data || '' }, situacao: r.situacao,
  saida: r.saida_data ? { data: r.saida_data, obs: r.saida_obs || '' } : null, criado: r.criado,
});
const proBanco = a => ({
  nome: a.nome || null, especie: a.especie, sexo: a.sexo || null, idade: a.idade || null, porte: a.porte || null,
  castrado: a.castrado || '?', raca: a.raca || null, pelagem: a.pelagem || null, obs: a.obs || null, fotos: a.fotos,
  entrada_tipo: a.entrada.tipo, entrada_data: a.entrada.data || null, situacao: a.situacao,
  saida_data: a.saida?.data || null, saida_obs: a.saida?.obs || null, atualizado: new Date().toISOString(),
});

function erro(e) { console.error(e); alert('Não consegui salvar. Confira a internet e tente de novo.\n\n' + (e.message || e)); }

async function carregar() {
  const [c, a] = await Promise.all([
    sb.from('config').select('*').eq('id', 1).single(),
    sb.from('animais').select('*').order('criado', { ascending: false }).range(0, 9999),
  ]);
  if (c.error) throw c.error;
  if (a.error) throw a.error;
  db.config = { base: c.data.base, dataBase: c.data.data_base };
  db.animais = a.data.map(doBanco);
  await carregarClinica();
}

async function gravar(a) {
  const novo = !a.id;
  const q = novo ? sb.from('animais').insert(proBanco(a)).select().single()
                 : sb.from('animais').update(proBanco(a)).eq('id', a.id).select().single();
  const { data, error } = await q;
  if (error) throw error;
  const salvo = doBanco(data);
  const i = db.animais.findIndex(x => x.id === salvo.id);
  if (i >= 0) db.animais[i] = salvo; else db.animais.unshift(salvo);
  return salvo;
}

async function excluir(a) {
  const { error } = await sb.from('animais').delete().eq('id', a.id);
  if (error) throw error;
  const caminhos = (a.fotos || []).map(u => u.split('/object/public/fotos/')[1]).filter(Boolean);
  if (caminhos.length) await sb.storage.from('fotos').remove(caminhos); // se falhar, só sobra a foto solta
  db.animais = db.animais.filter(x => x.id !== a.id);
}

async function enviaFoto(blob) {
  const caminho = `${new Date().toISOString().slice(0, 7)}/${uid()}.jpg`;
  const { error } = await sb.storage.from('fotos').upload(caminho, blob, { contentType: 'image/jpeg', cacheControl: '31536000' });
  if (error) throw error;
  return sb.storage.from('fotos').getPublicUrl(caminho).data.publicUrl;
}

// ---------- contas ----------
// Conta só quem tem ficha. Quem "já estava no abrigo" passa a contar no dia em que foi
// cadastrado (aparece como "cadastrado", não como entrada nova).
const dataLocal = iso => { const d = new Date(iso); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const jaEstava = a => a.entrada.tipo === 'ja_estava';
const ehEntrada = a => !jaEstava(a) && !!a.entrada.data;
const ehSaida = a => !!a.saida;
const ativo = a => a.situacao === 'abrigo' || a.situacao === 'lar_temp';
const desde = a => jaEstava(a) ? dataLocal(a.criado) : (a.entrada.data || dataLocal(a.criado));

function saldoAte(dataExclusiva) {
  return db.animais.filter(a => desde(a) < dataExclusiva && !(a.saida && a.saida.data < dataExclusiva)).length;
}
const sobCuidado = () => db.animais.filter(ativo).length;

function movimentoMes(ano, mes) {
  const ini = `${ano}-${String(mes + 1).padStart(2, '0')}-01`;
  const fim = mes === 11 ? `${ano + 1}-01-01` : `${ano}-${String(mes + 2).padStart(2, '0')}-01`;
  const no = d => d >= ini && d < fim;
  const entradas = db.animais.filter(a => ehEntrada(a) && no(a.entrada.data));
  const cadastrados = db.animais.filter(a => jaEstava(a) && no(desde(a)));
  const adocoes = db.animais.filter(a => ehSaida(a) && a.situacao === 'adotado' && no(a.saida.data));
  const obitos = db.animais.filter(a => ehSaida(a) && a.situacao === 'obito' && no(a.saida.data));
  return { ini, fim, entradas, cadastrados, adocoes, obitos, inicial: saldoAte(ini), final: saldoAte(fim) };
}

function eventos() {
  const ev = [];
  db.animais.forEach(a => {
    if (ehEntrada(a)) ev.push({ data: a.entrada.data, tipo: 'entrada', a });
    if (ehSaida(a)) ev.push({ data: a.saida.data, tipo: a.situacao, a });
  });
  return ev.sort((x, y) => y.data.localeCompare(x.data));
}

// ---------- pedaços de tela ----------
const nomeDe = a => a.nome || `Sem nome (${L.especie[a.especie]})`;
const fotoDe = (a, cls = 'foto') => a.fotos?.length ? `<img class="${cls}" src="${a.fotos[0]}" alt="">` : `<div class="${cls}">${ICONE[a.especie]}</div>`;
const detalhe = a => [L.sexo[a.sexo], L.porte[a.porte], L.idade[a.idade], a.raca].filter(Boolean).join(' · ');
const tagSit = a => `<span class="tag ${a.situacao}">${L.situacao[a.situacao]}</span>`;

function chips(nome, opcoes, valor, tipo = 'radio') {
  return `<div class="chips">${Object.entries(opcoes).map(([k, v]) =>
    `<label><input type="${tipo}" name="${nome}" value="${k}" ${valor === k ? 'checked' : ''}><span>${v}</span></label>`).join('')}</div>`;
}

// ---------- telas ----------
function telaInicio() {
  const d = new Date(), m = movimentoMes(d.getFullYear(), d.getMonth());
  const total = sobCuidado(), meta = db.config.base;
  const jaCad = db.animais.filter(a => jaEstava(a) && ativo(a)).length;
  const pct = Math.min(100, Math.round(total / Math.max(meta, 1) * 100));
  const ev = eventos().slice(0, 8);
  return `
  <div class="cartao destaque"><small>Animais sob cuidado hoje</small><div class="num">${total}</div><small>cadastrados no sistema · ${fmt(hoje())}</small></div>
  <h2>Em ${MESES[d.getMonth()]}</h2>
  <div class="grade3">
    <div class="cartao kpi entrada"><div class="num">${m.entradas.length}</div><div class="rot">Entraram</div></div>
    <div class="cartao kpi adocao"><div class="num">${m.adocoes.length}</div><div class="rot">Adotados</div></div>
    <div class="cartao kpi obito"><div class="num">${m.obitos.length}</div><div class="rot">Óbitos</div></div>
  </div>
  <div class="cartao">
    <strong>Cadastro em andamento</strong>
    <div class="barra"><i style="width:${pct}%"></i></div>
    <div class="suave">${total} de cerca de ${meta} animais já têm ficha (${pct}%)${jaCad ? ` · ${jaCad} que já estavam no abrigo` : ''}</div>
  </div>
  ${resumoClinicaHoje()}
  <h2>Últimos movimentos</h2>
  <div class="cartao">${ev.length ? ev.map(e => `
    <a class="evento" href="#animal/${e.a.id}">${fotoDe(e.a)}<div style="flex:1"><b>${esc(nomeDe(e.a))}</b><div class="suave">${fmt(e.data)}</div></div>
    <span class="tag ${e.tipo === 'entrada' ? '' : e.tipo}">${e.tipo === 'entrada' ? 'Entrou' : L.situacao[e.tipo]}</span></a>`).join('')
    : '<div class="suave">Nenhum movimento ainda. Toque em <b>＋ Novo</b> para cadastrar o primeiro animal.</div>'}</div>`;
}

let filtro = { esp: 'todos', sit: 'ativos', q: '', sexo: [], idade: [], porte: [], castrado: [], aberto: false, vitrine: false };
const semAcento = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const GRUPOS = [['sexo', 'Sexo', L.sexo], ['idade', 'Idade', L.idade], ['porte', 'Porte', L.porte], ['castrado', 'Castrado?', { sim: 'Castrado', nao: 'Não castrado' }]];

function telaAnimais() {
  const f = filtro, q = semAcento(f.q);
  const lista = db.animais.filter(a =>
    (f.esp === 'todos' || a.especie === f.esp) &&
    (f.sit === 'todos' || (f.sit === 'ativos' ? ativo(a) : a.situacao === f.sit)) &&
    GRUPOS.every(([g]) => !f[g].length || f[g].includes(a[g])) &&
    (!q || semAcento([a.nome, a.raca, a.pelagem, a.obs].join(' ')).includes(q))
  ).sort((x, y) => (y.criado || '').localeCompare(x.criado || ''));
  const bt = (grupo, k, v) => `<button data-filtro="${grupo}:${k}" class="${f[grupo] === k ? 'on' : ''}">${v}</button>`;
  const bm = (grupo, k, v) => `<button data-multi="${grupo}:${k}" class="${f[grupo].includes(k) ? 'on' : ''}">${v}</button>`;
  const nExtras = GRUPOS.reduce((n, [g]) => n + f[g].length, 0);
  const cartao = a => f.vitrine ? `
    <a class="vitrine-card" href="#animal/${a.id}">${fotoDe(a, 'vitrine-foto')}
      <div class="vitrine-info"><b>${esc(nomeDe(a))}</b><span>${esc([L.sexo[a.sexo], L.idade[a.idade], L.porte[a.porte] && 'Porte ' + L.porte[a.porte].toLowerCase()].filter(Boolean).join(' · '))}</span>
      ${a.castrado === 'sim' ? '<span class="tag">Castrado</span>' : ''}</div></a>` : `
    <a class="animal" href="#animal/${a.id}">${fotoDe(a)}
      <div class="info"><div class="nome">${esc(nomeDe(a))}</div><div class="det">${esc(detalhe(a))}</div></div>${tagSit(a)}</a>`;
  return `
  <div style="display:flex;justify-content:space-between;align-items:center"><h1>Animais</h1>
    <button class="bt-vista" data-vitrine>${f.vitrine ? '☰ Lista' : '🖼️ Fotos grandes'}</button></div>
  <input class="busca" id="busca" placeholder="Buscar por nome, raça, pelagem..." value="${esc(f.q)}">
  <div class="filtros">${bt('esp', 'todos', 'Todos')}${bt('esp', 'cao', '🐶 Cães')}${bt('esp', 'gato', '🐱 Gatos')}</div>
  <div class="filtros">${bt('sit', 'ativos', 'Sob cuidado')}${bt('sit', 'lar_temp', 'Lar temporário')}${bt('sit', 'adotado', 'Adotados')}${bt('sit', 'obito', 'Óbitos')}${bt('sit', 'todos', 'Todos')}</div>
  <button class="mais-filtros ${nExtras ? 'ativo' : ''}" data-abre-filtros>⚙️ ${f.aberto ? 'Esconder filtros' : 'Mais filtros'}${nExtras ? ` (${nExtras})` : ''}</button>
  ${f.aberto ? `<div class="cartao painel-filtros">
    ${GRUPOS.map(([g, rot, op]) => `<div class="grupo-filtro"><small>${rot}</small><div class="filtros">${Object.entries(op).map(([k, v]) => bm(g, k, v)).join('')}</div></div>`).join('')}
    ${nExtras ? '<button class="limpar" data-limpa>Limpar filtros</button>' : ''}
  </div>` : ''}
  <p class="suave">${lista.length} ${lista.length === 1 ? 'animal encontrado' : 'animais encontrados'}</p>
  <div id="lista" class="${f.vitrine ? 'grade-vitrine' : ''}">${lista.map(cartao).join('')
    || '<div class="cartao suave">Nenhum animal com essas características.</div>'}</div>`;
}

let fotosTmp = [];
function telaForm(a) {
  const novo = !a;
  a = a || { especie: 'cao', entrada: { tipo: 'resgate', data: hoje() }, situacao: 'abrigo', castrado: '?' };
  fotosTmp = [...(a.fotos || [])];
  return `
  <h1>${novo ? 'Novo animal' : 'Editar ' + esc(nomeDe(a))}</h1>
  <form id="form" data-id="${a.id || ''}">
    <div class="cartao">
      <div class="campo"><span class="rot">Como chegou? <span class="obrig">*</span></span>${chips('entrada_tipo', L.entrada, a.entrada.tipo)}</div>
      <div class="campo" id="campo-data"><label for="entrada_data">Data de entrada</label><input type="date" id="entrada_data" name="entrada_data" value="${a.entrada.data || ''}"></div>
      <p class="suave" id="dica-ja" hidden>Animais que já estavam no abrigo entram no total, mas aparecem no relatório como "cadastrados", não como entrada nova.</p>
    </div>
    <div class="cartao">
      <div class="campo"><span class="rot">Fotos</span><div class="fotos" id="fotos"></div>
        <input type="file" id="foto-input" accept="image/*" multiple hidden></div>
      <div class="campo"><label for="nome">Nome</label><input type="text" id="nome" name="nome" value="${esc(a.nome)}" placeholder="Pode deixar em branco se ainda não tiver"></div>
      <div class="campo"><span class="rot">Tipo <span class="obrig">*</span></span>${chips('especie', L.especie, a.especie)}</div>
      <div class="campo"><span class="rot">Sexo</span>${chips('sexo', L.sexo, a.sexo)}</div>
      <div class="campo"><span class="rot">Idade</span>${chips('idade', L.idade, a.idade)}</div>
      <div class="campo"><span class="rot">Porte</span>${chips('porte', L.porte, a.porte)}</div>
      <div class="campo"><span class="rot">Castrado?</span>${chips('castrado', L.castrado, a.castrado)}</div>
      <div class="campo"><label for="raca">Raça aproximada</label><input type="text" id="raca" name="raca" value="${esc(a.raca)}" placeholder="Ex.: SRD, mistura de labrador"></div>
      <div class="campo"><label for="pelagem">Pelagem</label><input type="text" id="pelagem" name="pelagem" value="${esc(a.pelagem)}" placeholder="Ex.: caramelo, preto e branco, tigrado"></div>
      <div class="campo"><label for="obs">Observações</label><textarea id="obs" name="obs" rows="3" placeholder="Saúde, temperamento, onde foi resgatado...">${esc(a.obs)}</textarea></div>
    </div>
    <button class="btn" type="submit">${novo ? 'Cadastrar animal' : 'Salvar alterações'}</button>
    <a class="btn sec" href="${novo ? '#inicio' : '#animal/' + a.id}">Cancelar</a>
    ${novo ? '' : `<div class="zona-excluir"><p class="suave">Cadastrou por engano ou em duplicidade? Excluir apaga a ficha e as fotos, e o animal sai de todas as contas e relatórios. Para adoção ou óbito, use os botões da ficha.</p>
    <button type="button" class="btn-excluir" data-exclui>🗑️ Excluir esta ficha</button></div>`}
  </form>`;
}

function desenhaFotos() {
  $('#fotos').innerHTML = fotosTmp.map((f, i) => `<div class="mini"><img src="${typeof f === 'string' ? f : f.url}" alt=""><button type="button" data-tira-foto="${i}">×</button></div>`).join('')
    + `<label class="add-foto" for="foto-input">📷</label>`;
}

function ajustaEntrada() {
  const ja = $('input[name=entrada_tipo]:checked')?.value === 'ja_estava';
  $('#dica-ja').hidden = !ja;
  $('#campo-data label').textContent = ja ? 'Desde quando está no abrigo? (se souber)' : 'Data de entrada *';
}

function comprime(arquivo) {
  return new Promise(res => {
    const img = new Image();
    img.onload = () => {
      const max = 900, k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      c.toBlob(blob => res({ blob, url: URL.createObjectURL(blob) }), 'image/jpeg', 0.75);
    };
    img.src = URL.createObjectURL(arquivo);
  });
}

function telaAnimal(a) {
  if (!a) return '<div class="cartao">Animal não encontrado.</div>';
  const campo = (rot, v) => `<div><small>${rot}</small><b>${esc(v || '—')}</b></div>`;
  return `
  <div class="galeria">${a.fotos?.length ? a.fotos.map(f => `<img src="${f}" alt="">`).join('') : `<div class="vazia">${ICONE[a.especie]}</div>`}</div>
  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h1 style="margin:0">${esc(nomeDe(a))}</h1>${tagSit(a)}</div>
  <p class="suave">${esc(detalhe(a))}</p>
  <div class="cartao dados">
    ${campo('Tipo', L.especie[a.especie])}${campo('Sexo', L.sexo[a.sexo])}
    ${campo('Idade', L.idade[a.idade])}${campo('Porte', L.porte[a.porte])}
    ${campo('Castrado', L.castrado[a.castrado])}${campo('Raça aproximada', a.raca)}
    ${campo('Pelagem', a.pelagem)}${campo('Como chegou', L.entrada[a.entrada.tipo])}
    ${campo('Entrada', fmt(a.entrada.data))}${a.saida ? campo(a.situacao === 'obito' ? 'Data do óbito' : 'Data da adoção', fmt(a.saida.data)) : ''}
  </div>
  ${a.obs ? `<div class="cartao"><small class="suave">Observações</small><div>${esc(a.obs).replace(/\n/g, '<br>')}</div></div>` : ''}
  ${a.saida?.obs ? `<div class="cartao"><small class="suave">Sobre a saída</small><div>${esc(a.saida.obs)}</div></div>` : ''}
  ${ativo(a) ? `
    <div class="btn-linha">
      <button class="btn azul" data-saida="adotado">🏡 Foi adotado</button>
      <button class="btn vermelho" data-saida="obito">Óbito</button>
    </div>
    <button class="btn terra" data-lar>${a.situacao === 'lar_temp' ? 'Voltou para o abrigo' : 'Foi para lar temporário'}</button>`
    : `<button class="btn sec" data-desfaz>Desfazer saída (voltou ao abrigo)</button>`}
  <a class="btn sec" href="#editar/${a.id}">✏️ Editar ficha</a>
  ${historicoClinica(a)}`;
}

function modalSaida(a, tipo) {
  $('#modal').innerHTML = `<div class="fundo"><div class="caixa">
    <h2 style="margin-top:0">${tipo === 'adotado' ? '🏡 Registrar adoção' : 'Registrar óbito'} · ${esc(nomeDe(a))}</h2>
    <div class="campo"><label for="saida_data">Data</label><input type="date" id="saida_data" value="${hoje()}"></div>
    <div class="campo"><label for="saida_obs">${tipo === 'adotado' ? 'Quem adotou / observações' : 'Causa / observações'}</label><textarea id="saida_obs" rows="2"></textarea></div>
    <button class="btn ${tipo === 'adotado' ? 'azul' : 'vermelho'}" data-confirma-saida="${tipo}">Confirmar</button>
    <button class="btn sec" data-fecha>Cancelar</button></div></div>`;
}

let relMes = null;
function telaRelatorio() {
  const d = new Date(); relMes = relMes || { ano: d.getFullYear(), mes: d.getMonth() };
  const m = movimentoMes(relMes.ano, relMes.mes);
  const por = (lista, esp) => lista.filter(a => a.especie === esp).length;
  const linha = (rot, lista) => `<tr><td>${rot}</td><td>${por(lista, 'cao')}</td><td>${por(lista, 'gato')}</td><td><b>${lista.length}</b></td></tr>`;
  const nomes = lista => lista.length ? lista.map(a => esc(nomeDe(a))).join(', ') : '—';
  return `
  <h1>Relatório mensal</h1>
  <div class="mes-sel nao-imprime"><button data-mes="-1">‹</button><strong>${MESES[relMes.mes]} de ${relMes.ano}</strong><button data-mes="1">›</button></div>
  <div class="cartao">
    <p style="margin:0 0 6px"><b>ARCA – Associação Protetora aos Animais de Rua</b></p>
    <p class="suave" style="margin:0">Movimento de animais · ${MESES[relMes.mes]} de ${relMes.ano}</p>
  </div>
  <div class="cartao">
    <div class="saldo"><span>Animais no início do mês</span><b>${m.inicial}</b></div>
    <table><thead><tr><th></th><th>🐶 Cães</th><th>🐱 Gatos</th><th>Total</th></tr></thead><tbody>
      ${linha('Entraram', m.entradas)}${m.cadastrados.length ? linha('Cadastrados (já estavam no abrigo)', m.cadastrados) : ''}${linha('Adotados', m.adocoes)}${linha('Óbitos', m.obitos)}
    </tbody></table>
    <div class="saldo"><span>Animais no fim do mês</span><b>${m.final}</b></div>
  </div>
  <div class="cartao"><b>Adotados:</b> <span class="suave">${nomes(m.adocoes)}</span></div>
  <div class="cartao"><b>Entraram:</b> <span class="suave">${nomes(m.entradas)}</span></div>
  <div class="cartao"><b>Óbitos:</b> <span class="suave">${nomes(m.obitos)}</span></div>
  <button class="btn nao-imprime" onclick="window.print()">🖨️ Imprimir / salvar PDF</button>`;
}

function telaConfig() {
  return `
  <h1>Configurações</h1>
  <form id="form-config" class="cartao">
    <div class="campo"><label for="base">Quantos animais vocês estimam ter hoje?</label><input type="number" id="base" min="0" value="${db.config.base}"></div>
    <p class="suave">Serve só para a barra de "Cadastro em andamento". O total sob cuidado conta apenas os animais cadastrados.</p>
    <button class="btn" type="submit">Salvar</button>
  </form>
  <div class="cartao">
    <b>Cópia de segurança</b>
    <p class="suave">Os dados ficam guardados online. Se quiser, baixe uma cópia em arquivo de vez em quando.</p>
    <button class="btn sec" data-exporta>Baixar cópia (arquivo)</button>
  </div>
  <button class="btn sec" data-sair>Sair da conta</button>`;
}

// ---------- roteamento ----------
let pronto = false;
function render() {
  if (!pronto) return;
  const [rota, id] = (location.hash.slice(1) || 'inicio').split('/');
  const a = id && db.animais.find(x => x.id === id);
  const telas = { inicio: telaInicio, animais: telaAnimais, novo: () => telaForm(), editar: () => telaForm(a), animal: () => telaAnimal(a), relatorio: telaRelatorio, config: telaConfig,
    clinica: telaClinica, atend: () => telaAtend(db.atendimentos.find(x => x.id === id)), 'atend-novo': () => telaAtendForm(),
    'atend-editar': () => telaAtendForm(db.atendimentos.find(x => x.id === id)) };
  $('#view').innerHTML = (telas[rota] || telaInicio)();
  document.querySelectorAll('[data-nav]').forEach(n => n.classList.toggle('on', n.dataset.nav === (rota.startsWith('atend') ? 'clinica' : rota)));
  if (rota === 'atend-novo' || rota === 'atend-editar') ajustaAtend();
  if (rota === 'novo' || rota === 'editar') { desenhaFotos(); ajustaEntrada(); }
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', render);

// ---------- eventos ----------
document.addEventListener('click', e => {
  const t = e.target.closest('button,[data-fecha]'); if (!t) return;
  const [, id] = location.hash.slice(1).split('/');
  const a = db.animais.find(x => x.id === id);

  if (t.dataset.filtro) { const [g, v] = t.dataset.filtro.split(':'); filtro[g] = v; render(); }
  else if (t.hasAttribute('data-exclui')) {
    if (!confirm(`Excluir a ficha de ${nomeDe(a)}?

Ela sai de todas as contas e relatórios e NÃO dá para desfazer.`)) return;
    t.disabled = true; t.textContent = 'Excluindo...';
    excluir(a).then(() => { location.hash = '#animais'; }).catch(e => { erro(e); t.disabled = false; t.textContent = '🗑️ Excluir esta ficha'; });
  }
  else if (t.dataset.multi) { const [g, v] = t.dataset.multi.split(':'), l = filtro[g]; l.includes(v) ? l.splice(l.indexOf(v), 1) : l.push(v); render(); }
  else if (t.hasAttribute('data-abre-filtros')) { filtro.aberto = !filtro.aberto; render(); }
  else if (t.hasAttribute('data-limpa')) { GRUPOS.forEach(([g]) => filtro[g] = []); render(); }
  else if (t.hasAttribute('data-vitrine')) { filtro.vitrine = !filtro.vitrine; render(); }
  else if (t.dataset.tiraFoto !== undefined) { fotosTmp.splice(+t.dataset.tiraFoto, 1); desenhaFotos(); }
  else if (t.dataset.saida) modalSaida(a, t.dataset.saida);
  else if (t.dataset.confirmaSaida) {
    t.disabled = true; t.textContent = 'Salvando...';
    gravar({ ...a, situacao: t.dataset.confirmaSaida, saida: { data: $('#saida_data').value || hoje(), obs: $('#saida_obs').value.trim() } })
      .then(() => { $('#modal').innerHTML = ''; render(); }).catch(e => { erro(e); t.disabled = false; t.textContent = 'Confirmar'; });
  }
  else if (t.hasAttribute('data-fecha')) $('#modal').innerHTML = '';
  else if (t.hasAttribute('data-lar')) { t.disabled = true; gravar({ ...a, situacao: a.situacao === 'lar_temp' ? 'abrigo' : 'lar_temp' }).then(render).catch(e => { erro(e); t.disabled = false; }); }
  else if (t.hasAttribute('data-desfaz')) { if (confirm('Desfazer a saída e voltar o animal para o abrigo?')) gravar({ ...a, situacao: 'abrigo', saida: null }).then(render).catch(erro); }
  else if (t.dataset.mes) { relMes.mes += +t.dataset.mes; if (relMes.mes < 0) { relMes.mes = 11; relMes.ano--; } if (relMes.mes > 11) { relMes.mes = 0; relMes.ano++; } render(); }
  else if (t.hasAttribute('data-exporta')) {
    const url = URL.createObjectURL(new Blob([JSON.stringify(db)], { type: 'application/json' }));
    Object.assign(document.createElement('a'), { href: url, download: `arca-backup-${hoje()}.json` }).click();
  }
  else if (t.hasAttribute('data-sair')) { sb.auth.signOut().then(() => location.reload()); }
});

document.addEventListener('input', e => {
  if (e.target.id === 'busca') {
    filtro.q = e.target.value;
    const pos = e.target.selectionStart; render();
    const b = $('#busca'); b.focus(); b.setSelectionRange(pos, pos);
  }
});

document.addEventListener('change', async e => {
  if (e.target.name === 'entrada_tipo') ajustaEntrada();
  if (e.target.id === 'foto-input') {
    for (const f of e.target.files) fotosTmp.push(await comprime(f));
    e.target.value = ''; desenhaFotos();
  }
});

document.addEventListener('submit', async e => {
  e.preventDefault();
  if (e.target.id === 'login') return entrar(e.target);
  if (e.target.id === 'form-atend') return;
  if (e.target.id === 'form-config') {
    const base = Math.max(0, parseInt($('#base').value) || 0), dataBase = db.config.dataBase;
    const { error } = await sb.from('config').update({ base }).eq('id', 1);
    if (error) return erro(error);
    db.config = { base, dataBase };
    alert('Configurações salvas.'); location.hash = '#inicio'; return;
  }
  const fd = new FormData(e.target), id = e.target.dataset.id;
  const tipo = fd.get('entrada_tipo'), data = fd.get('entrada_data');
  if (tipo !== 'ja_estava' && !data) { alert('Informe a data de entrada.'); return; }
  const dados = {
    nome: fd.get('nome').trim(), especie: fd.get('especie'), sexo: fd.get('sexo'), idade: fd.get('idade'),
    porte: fd.get('porte'), castrado: fd.get('castrado') || '?', raca: fd.get('raca').trim(),
    pelagem: fd.get('pelagem').trim(), obs: fd.get('obs').trim(), entrada: { tipo, data },
  };
  const bt = e.target.querySelector('[type=submit]'), txt = bt.textContent;
  bt.disabled = true; bt.textContent = 'Salvando...';
  try {
    dados.fotos = [];
    for (const f of fotosTmp) dados.fotos.push(typeof f === 'string' ? f : await enviaFoto(f.blob));
    const atual = db.animais.find(x => x.id === id);
    const salvo = await gravar(atual ? { ...atual, ...dados } : { situacao: 'abrigo', saida: null, ...dados });
    location.hash = '#animal/' + salvo.id;
  } catch (err) { erro(err); bt.disabled = false; bt.textContent = txt; }
});

// ---------- login ----------
function telaLogin(msg = '') {
  $('.menu').hidden = true;
  $('#view').innerHTML = `
  <div class="cartao" style="margin-top:24px">
    <h1>Entrar</h1>
    <form id="login">
      <div class="campo"><label for="email">E-mail</label><input type="text" id="email" inputmode="email" autocomplete="username" required></div>
      <div class="campo"><label for="senha">Senha</label><input type="password" id="senha" autocomplete="current-password" required></div>
      ${msg ? `<p style="color:var(--verde)">${esc(msg)}</p>` : ''}
      <button class="btn" type="submit">Entrar</button>
    </form>
  </div>`;
}

async function entrar(form) {
  const bt = form.querySelector('button'); bt.disabled = true; bt.textContent = 'Entrando...';
  const { error } = await sb.auth.signInWithPassword({ email: $('#email').value.trim(), password: $('#senha').value });
  if (error) return telaLogin('E-mail ou senha incorretos.');
  iniciar();
}

async function iniciar() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return telaLogin();
  $('#view').innerHTML = '<p class="suave" style="text-align:center;margin-top:40px">Carregando...</p>';
  try { await carregar(); }
  catch (e) { console.error(e); $('#view').innerHTML = `<div class="cartao">Não consegui carregar os dados. Confira a internet e recarregue a página.<br><small class="suave">${esc(e.message)}</small></div>`; return; }
  $('.menu').hidden = false;
  pronto = true;
  render();
}

iniciar();
