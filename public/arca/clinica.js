// ARCA · Clínica: agenda de pacientes, internações e financeiro.
// Carregado antes do app.js: aqui só se definem funções; elas usam as do app.js
// (sb, db, esc, fmt, hoje, chips, L, ICONE, gravar, nomeDe, render...) na hora em que rodam.

const LC = {
  origem: { tutor: 'Tem tutor', arca: 'Já é da ARCA', rua: 'Animal de rua (resgate)' },
  pagador: { tutor: 'Tutor (pessoa final)', arca: 'ARCA' },
  proc: { consulta: 'Consulta', castracao: 'Castração', vacina: 'Vacina', exame: 'Exame', cirurgia: 'Cirurgia', curativo: 'Curativo', retorno: 'Retorno', outro: 'Outro' },
  forma: { pix: 'Pix', dinheiro: 'Dinheiro', cartao: 'Cartão', outro: 'Outro' },
  status: { agendado: 'Agendado', concluido: 'Atendido', cancelado: 'Cancelado' },
};
const brl = v => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const addDias = (iso, n) => { const d = new Date(iso + 'T12:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const rotDia = iso => new Date(iso + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });
const diasDesde = iso => Math.max(0, Math.round((new Date(hoje() + 'T12:00') - new Date(iso + 'T12:00')) / 864e5));
const lerValor = t => {
  t = String(t || '').trim().replace(/[R$\s]/g, '');
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  const n = parseFloat(t); return isNaN(n) ? 0 : Math.round(n * 100) / 100;
};
const internado = o => o.internacao && !o.alta_data && o.status !== 'cancelado';
const procTxt = o => (o.procedimentos || []).map(p => LC.proc[p] || p).join(', ') + (o.descricao ? ' · ' + o.descricao : '');
const somaValor = l => l.reduce((s, o) => s + Number(o.valor || 0), 0);
let clin = { aba: 'agenda', dia: null, mes: null };

// ---------- banco ----------
async function carregarClinica() {
  const { data, error } = await sb.from('atendimentos').select('*').order('data', { ascending: false }).range(0, 19999);
  if (error) { console.warn(error); db.atendimentos = []; db.clinicaErro = error.code === 'PGRST205' ? 'sem_tabela' : error.message; return; }
  db.clinicaErro = null;
  db.atendimentos = data.map(r => ({ ...r, hora: r.hora ? r.hora.slice(0, 5) : '' }));
}

const atdProBanco = o => ({
  data: o.data, hora: o.hora || null, paciente: o.paciente, especie: o.especie, origem: o.origem || 'tutor',
  animal_id: o.animal_id || null, tutor_nome: o.tutor_nome || null, tutor_telefone: o.tutor_telefone || null,
  procedimentos: o.procedimentos || [], descricao: o.descricao || null, pagador: o.pagador, valor: o.valor || 0,
  pago: !!o.pago, forma_pagamento: o.forma_pagamento || null, internacao: !!o.internacao,
  internacao_inicio: o.internacao_inicio || null, alta_data: o.alta_data || null, status: o.status || 'agendado',
  obs: o.obs || null, atualizado: new Date().toISOString(),
});

async function gravarAtend(o) {
  const q = o.id ? sb.from('atendimentos').update(atdProBanco(o)).eq('id', o.id).select().single()
                 : sb.from('atendimentos').insert(atdProBanco(o)).select().single();
  const { data, error } = await q;
  if (error) throw error;
  const salvo = { ...data, hora: data.hora ? data.hora.slice(0, 5) : '' };
  const i = db.atendimentos.findIndex(x => x.id === salvo.id);
  if (i >= 0) db.atendimentos[i] = salvo; else db.atendimentos.unshift(salvo);
  return salvo;
}

async function excluirAtend(o) {
  const { error } = await sb.from('atendimentos').delete().eq('id', o.id);
  if (error) throw error;
  db.atendimentos = db.atendimentos.filter(x => x.id !== o.id);
}

// Animal de rua que, depois da clínica, fica na ARCA: cria a ficha e liga ao atendimento.
async function ficarNaArca(o, data) {
  const animal = await gravar({
    nome: o.paciente, especie: o.especie, castrado: (o.procedimentos || []).includes('castracao') ? 'sim' : '?',
    raca: '', pelagem: '', fotos: [], obs: `Veio da clínica em ${fmt(o.data)} (${procTxt(o)}).`,
    entrada: { tipo: 'resgate', data }, situacao: 'abrigo', saida: null,
  });
  await gravarAtend({ ...o, animal_id: animal.id });
  return animal;
}

// ---------- pedaços de tela ----------
function cardAtend(o) {
  const tagPag = o.pagador === 'arca' ? '<span class="tag arca">ARCA paga</span>'
    : `<span class="tag ${o.pago ? 'pago' : 'pendente'}">${o.pago ? 'Pago' : 'A receber'}</span>`;
  return `<a class="atend ${o.status}" href="#atend/${o.id}">
    <div class="atend-hora">${o.hora || '—'}</div>
    <div class="info"><div class="nome">${ICONE[o.especie]} ${esc(o.paciente)}</div><div class="det">${esc(procTxt(o))}</div>
      <div class="atend-tags">${tagPag}${o.origem === 'rua' ? '<span class="tag rua">De rua</span>' : ''}
      ${internado(o) ? `<span class="tag lar_temp">Internado · ${diasDesde(o.internacao_inicio || o.data)}d</span>` : ''}
      ${o.status !== 'agendado' ? `<span class="tag ${o.status}">${LC.status[o.status]}</span>` : ''}</div></div>
    <div class="atend-valor">${brl(o.valor)}</div></a>`;
}

function resumoClinicaHoje() {
  if (db.clinicaErro || !db.atendimentos) return '';
  const hj = db.atendimentos.filter(o => o.data === hoje() && o.status !== 'cancelado').length;
  const int = db.atendimentos.filter(internado).length;
  return `<a class="cartao resumo-clinica" href="#clinica">🩺 <b>Hoje na clínica:</b> ${hj} ${hj === 1 ? 'paciente' : 'pacientes'}${int ? ` · ${int} internado${int > 1 ? 's' : ''}` : ''}<span>›</span></a>`;
}

function historicoClinica(a) {
  const l = (db.atendimentos || []).filter(o => o.animal_id === a.id).sort((x, y) => y.data.localeCompare(x.data));
  return l.length ? `<h2>Passagens pela clínica</h2>${l.map(o => `<div class="suave" style="margin:2px 0 4px">${fmt(o.data)}</div>${cardAtend(o)}`).join('')}` : '';
}

// ---------- telas ----------
function telaClinica() {
  if (db.clinicaErro) return `<h1>Clínica</h1><div class="cartao">${db.clinicaErro === 'sem_tabela'
    ? 'A parte da clínica ainda não foi ativada no banco. Falta rodar o SQL da clínica no Supabase.'
    : 'Não consegui carregar a clínica: ' + esc(db.clinicaErro)}</div>`;
  clin.dia = clin.dia || hoje();
  const nInt = db.atendimentos.filter(internado).length;
  const abas = [['agenda', '📅 Agenda'], ['internados', `🛏️ Internados${nInt ? ` (${nInt})` : ''}`], ['financeiro', '💰 Financeiro']];
  return `<h1>Clínica</h1>
  <div class="abas">${abas.map(([k, v]) => `<button data-c-aba="${k}" class="${clin.aba === k ? 'on' : ''}">${v}</button>`).join('')}</div>
  ${clin.aba === 'agenda' ? abaAgenda() : clin.aba === 'internados' ? abaInternados() : abaFinanceiro()}`;
}

function abaAgenda() {
  const dia = clin.dia;
  const ordem = o => o.data + (o.hora || '99');
  const lista = db.atendimentos.filter(o => o.data === dia).sort((x, y) => ordem(x).localeCompare(ordem(y)));
  const ativos = lista.filter(o => o.status !== 'cancelado');
  const prox = db.atendimentos.filter(o => o.data > dia && o.status === 'agendado').sort((x, y) => ordem(x).localeCompare(ordem(y))).slice(0, 5);
  return `
  <div class="mes-sel"><button data-c-dia="-1">‹</button><strong>${dia === hoje() ? 'Hoje · ' : ''}${rotDia(dia)}</strong><button data-c-dia="1">›</button></div>
  ${dia !== hoje() ? '<button class="limpar" data-c-dia="0">← Voltar para hoje</button>' : ''}
  <a class="btn" href="#atend-novo">＋ Agendar paciente</a>
  <p class="suave">${ativos.length} ${ativos.length === 1 ? 'atendimento' : 'atendimentos'} neste dia · ${brl(somaValor(ativos))}</p>
  ${lista.map(cardAtend).join('') || '<div class="cartao suave">Nenhum paciente neste dia.</div>'}
  ${prox.length ? `<h2>Próximos agendamentos</h2>${prox.map(o => `<div class="suave" style="margin:2px 0 4px">${rotDia(o.data)}</div>${cardAtend(o)}`).join('')}` : ''}`;
}

function abaInternados() {
  const l = db.atendimentos.filter(internado).sort((x, y) => (x.internacao_inicio || x.data).localeCompare(y.internacao_inicio || y.data));
  return `<p class="suave">${l.length} ${l.length === 1 ? 'paciente internado' : 'pacientes internados'} agora</p>
  ${l.map(cardAtend).join('') || '<div class="cartao suave">Nenhum paciente internado.</div>'}`;
}

function abaFinanceiro() {
  const d = new Date(); clin.mes = clin.mes || { ano: d.getFullYear(), mes: d.getMonth() };
  const pre = `${clin.mes.ano}-${String(clin.mes.mes + 1).padStart(2, '0')}`;
  const lista = db.atendimentos.filter(o => o.data.startsWith(pre) && o.status !== 'cancelado');
  const tut = lista.filter(o => o.pagador === 'tutor'), arca = lista.filter(o => o.pagador === 'arca');
  const recebido = tut.filter(o => o.pago), aReceber = tut.filter(o => !o.pago);
  const previsto = lista.filter(o => o.status === 'agendado');
  const porProc = {};
  lista.forEach(o => (o.procedimentos.length ? o.procedimentos : ['outro']).forEach(p => {
    porProc[p] = porProc[p] || { tutor: 0, arca: 0 }; porProc[p][o.pagador]++;
  }));
  const resultado = somaValor(tut) - somaValor(arca);
  return `
  <div class="mes-sel nao-imprime"><button data-c-mes="-1">‹</button><strong>${MESES[clin.mes.mes]} de ${clin.mes.ano}</strong><button data-c-mes="1">›</button></div>
  <div class="grade-fin">
    <div class="cartao fin entra"><small>Entra (tutores)</small><b>${brl(somaValor(tut))}</b>
      <span>${brl(somaValor(recebido))} recebido · ${brl(somaValor(aReceber))} a receber</span></div>
    <div class="cartao fin sai"><small>Sai (custeado pela ARCA)</small><b>${brl(somaValor(arca))}</b>
      <span>${arca.length} ${arca.length === 1 ? 'atendimento' : 'atendimentos'}</span></div>
  </div>
  <div class="cartao saldo"><span>Resultado do mês</span><b style="color:${resultado < 0 ? 'var(--verde)' : 'var(--ok)'}">${brl(resultado)}</b></div>
  ${previsto.length ? `<p class="suave">Desses valores, ${brl(somaValor(previsto))} ainda são de ${previsto.length} ${previsto.length === 1 ? 'paciente agendado' : 'pacientes agendados'} (não atendidos ainda).</p>` : ''}
  <div class="cartao">
    <table><thead><tr><th>Procedimento</th><th>Tutor</th><th>ARCA</th></tr></thead><tbody>
    ${Object.entries(porProc).sort((x, y) => (y[1].tutor + y[1].arca) - (x[1].tutor + x[1].arca)).map(([p, n]) =>
      `<tr><td>${LC.proc[p] || p}</td><td>${n.tutor}</td><td>${n.arca}</td></tr>`).join('') || '<tr><td colspan="3" class="suave">Nenhum atendimento no mês.</td></tr>'}
    </tbody></table>
  </div>
  ${aReceber.length ? `<h2>A receber</h2>${aReceber.sort((x, y) => x.data.localeCompare(y.data)).map(o => `<div class="suave" style="margin:2px 0 4px">${fmt(o.data)}${o.tutor_nome ? ' · ' + esc(o.tutor_nome) : ''}</div>${cardAtend(o)}`).join('')}` : ''}
  <button class="btn nao-imprime" onclick="window.print()">🖨️ Imprimir / salvar PDF</button>`;
}

function telaAtendForm(o) {
  const novo = !o;
  o = o || { data: clin.dia || hoje(), especie: 'cao', origem: 'tutor', pagador: 'tutor', procedimentos: [], pago: false, internacao: false, status: 'agendado' };
  const daArca = o.animal_id ? db.animais.find(a => a.id === o.animal_id) : null;
  const multi = (nome, op, vals) => `<div class="chips">${Object.entries(op).map(([k, v]) =>
    `<label><input type="checkbox" name="${nome}" value="${k}" ${vals.includes(k) ? 'checked' : ''}><span>${v}</span></label>`).join('')}</div>`;
  return `
  <h1>${novo ? 'Agendar paciente' : 'Editar atendimento'}</h1>
  <form id="form-atend" data-id="${o.id || ''}">
    <div class="cartao">
      <div class="btn-linha">
        <div class="campo"><label for="a_data">Data *</label><input type="date" id="a_data" name="data" value="${o.data}" required></div>
        <div class="campo"><label for="a_hora">Horário</label><input type="time" id="a_hora" name="hora" value="${o.hora || ''}"></div>
      </div>
      <div class="campo"><span class="rot">De onde vem o paciente? *</span>${chips('origem', LC.origem, o.origem)}</div>
      <p class="suave" data-so-origem="rua">Depois do atendimento ou da alta, se ele ficar na ARCA, é só tocar em <b>"Ficou na ARCA"</b> que a ficha dele é criada.</p>
    </div>
    <div class="cartao">
      <div class="campo" data-so-origem="arca"><label for="a_animal">Qual animal da ARCA?</label>
        <input type="text" id="a_animal" name="animal" list="dl-arca" value="${esc(daArca ? daArca.nome : '')}" placeholder="Digite o nome do animal cadastrado">
        <datalist id="dl-arca">${db.animais.filter(a => ativo(a) && a.nome).map(a => `<option value="${esc(a.nome)}">`).join('')}</datalist></div>
      <div class="campo"><label for="a_paciente">Nome do paciente *</label><input type="text" id="a_paciente" name="paciente" value="${esc(o.paciente)}" required placeholder="Se não tiver nome, descreva: ex. caramelo da praça"></div>
      <div class="campo"><span class="rot">Tipo *</span>${chips('especie', L.especie, o.especie)}</div>
      <div data-so-origem="tutor">
        <div class="campo"><label for="a_tutor">Nome do tutor</label><input type="text" id="a_tutor" name="tutor_nome" value="${esc(o.tutor_nome)}"></div>
        <div class="campo"><label for="a_tel">Telefone / WhatsApp</label><input type="text" id="a_tel" name="tutor_telefone" inputmode="tel" value="${esc(o.tutor_telefone)}" placeholder="(51) 99999-9999"></div>
      </div>
    </div>
    <div class="cartao">
      <div class="campo"><span class="rot">O que vai fazer? *</span>${multi('procedimentos', LC.proc, o.procedimentos)}</div>
      <div class="campo"><label for="a_desc">Detalhes</label><input type="text" id="a_desc" name="descricao" value="${esc(o.descricao)}" placeholder="Ex.: vacina V10, exame de sangue"></div>
      <div class="campo"><label for="a_valor">Valor (R$)</label><input type="text" id="a_valor" name="valor" inputmode="decimal" value="${o.valor ? String(o.valor).replace('.', ',') : ''}" placeholder="0,00"></div>
      <div class="campo"><span class="rot">Quem paga? *</span>${chips('pagador', LC.pagador, o.pagador)}</div>
      <div data-so-pagador="tutor">
        <div class="campo"><span class="rot">Já foi pago?</span>${chips('pago', { nao: 'Ainda não', sim: 'Sim' }, o.pago ? 'sim' : 'nao')}</div>
        <div class="campo" data-so-pago><span class="rot">Forma de pagamento</span>${chips('forma_pagamento', LC.forma, o.forma_pagamento)}</div>
      </div>
    </div>
    <div class="cartao">
      <div class="campo"><span class="rot">Vai ficar internado?</span>${chips('internacao', { nao: 'Não', sim: 'Sim' }, o.internacao ? 'sim' : 'nao')}</div>
      <div class="btn-linha" data-so-int>
        <div class="campo"><label for="a_ini">Início da internação</label><input type="date" id="a_ini" name="internacao_inicio" value="${o.internacao_inicio || o.data}"></div>
        <div class="campo"><label for="a_alta">Alta</label><input type="date" id="a_alta" name="alta_data" value="${o.alta_data || ''}"></div>
      </div>
      <div class="campo"><label for="a_obs">Observações</label><textarea id="a_obs" name="obs" rows="2">${esc(o.obs)}</textarea></div>
    </div>
    <button class="btn" type="submit">${novo ? 'Agendar' : 'Salvar alterações'}</button>
    <a class="btn sec" href="${novo ? '#clinica' : '#atend/' + o.id}">Cancelar</a>
    ${novo ? '' : `<div class="zona-excluir"><p class="suave">Lançou por engano? Excluir apaga o atendimento e ele sai do financeiro. Se o paciente só não veio, use "Cancelar agendamento".</p>
    <button type="button" class="btn-excluir" data-c-acao="excluir">🗑️ Excluir atendimento</button></div>`}
  </form>`;
}

function ajustaAtend(mudouOrigem) {
  const f = $('#form-atend'); if (!f) return;
  const val = n => f.querySelector(`[name=${n}]:checked`)?.value;
  if (mudouOrigem) { // sugere quem paga conforme a origem
    const p = f.querySelector(`[name=pagador][value=${val('origem') === 'tutor' ? 'tutor' : 'arca'}]`); if (p) p.checked = true;
  }
  f.querySelectorAll('[data-so-origem]').forEach(el => el.hidden = el.dataset.soOrigem !== val('origem'));
  f.querySelectorAll('[data-so-pagador]').forEach(el => el.hidden = el.dataset.soPagador !== val('pagador'));
  f.querySelector('[data-so-pago]').hidden = val('pago') !== 'sim';
  f.querySelector('[data-so-int]').hidden = val('internacao') !== 'sim';
}

function telaAtend(o) {
  if (!o) return '<div class="cartao">Atendimento não encontrado.</div>';
  const ficha = o.animal_id && db.animais.find(a => a.id === o.animal_id);
  const campo = (rot, v) => `<div><small>${rot}</small><b>${v || '—'}</b></div>`;
  const tel = (o.tutor_telefone || '').replace(/\D/g, '');
  const podeFicar = o.origem === 'rua' && !o.animal_id && o.status !== 'cancelado' && !internado(o);
  return `
  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h1 style="margin:0">${ICONE[o.especie]} ${esc(o.paciente)}</h1><span class="tag ${o.status}">${LC.status[o.status]}</span></div>
  <p class="suave">${rotDia(o.data)}${o.hora ? ' às ' + o.hora : ''} · ${LC.origem[o.origem || 'tutor']}</p>
  <div class="cartao dados">
    ${campo('O que vai fazer', esc(procTxt(o)))}${campo('Valor', brl(o.valor))}
    ${campo('Quem paga', LC.pagador[o.pagador])}${o.pagador === 'tutor' ? campo('Pagamento', o.pago ? 'Pago' + (o.forma_pagamento ? ' (' + LC.forma[o.forma_pagamento] + ')' : '') : 'A receber') : ''}
    ${o.tutor_nome || o.tutor_telefone ? campo('Tutor', esc(o.tutor_nome)) + campo('Telefone', esc(o.tutor_telefone)) : ''}
    ${o.internacao ? campo('Internação', fmt(o.internacao_inicio)) + campo('Alta', o.alta_data ? fmt(o.alta_data) : 'Ainda internado') : ''}
    ${ficha ? campo('Ficha na ARCA', `<a href="#animal/${ficha.id}">${esc(nomeDe(ficha))} ›</a>`) : ''}
  </div>
  ${o.obs ? `<div class="cartao"><small class="suave">Observações</small><div>${esc(o.obs).replace(/\n/g, '<br>')}</div></div>` : ''}
  ${o.status === 'agendado' ? '<button class="btn" data-c-acao="atendido">✅ Marcar como atendido</button>' : ''}
  ${o.pagador === 'tutor' && !o.pago && o.status !== 'cancelado' ? '<button class="btn azul" data-c-acao="pagar">💰 Registrar pagamento</button>' : ''}
  ${internado(o) ? '<button class="btn terra" data-c-acao="alta">🏠 Dar alta</button>' : ''}
  ${podeFicar ? '<button class="btn terra" data-c-acao="ficar">🐾 Ficou na ARCA (criar ficha)</button>' : ''}
  ${!o.internacao && o.status !== 'cancelado' ? '<button class="btn sec" data-c-acao="internar">🛏️ Internar</button>' : ''}
  ${tel ? `<a class="btn sec" href="https://wa.me/${tel.length <= 11 ? '55' + tel : tel}" target="_blank" rel="noopener">💬 Chamar o tutor no WhatsApp</a>` : ''}
  <a class="btn sec" href="#atend-editar/${o.id}">✏️ Editar</a>
  ${o.status === 'agendado' ? '<button class="btn sec" data-c-acao="cancelar">Cancelar agendamento</button>' : '<button class="btn sec" data-c-acao="reabrir">Voltar para agendado</button>'}`;
}

function modalPagar(o) {
  $('#modal').innerHTML = `<div class="fundo"><div class="caixa">
    <h2 style="margin-top:0">💰 Pagamento · ${esc(o.paciente)}</h2>
    <p>Valor: <b>${brl(o.valor)}</b></p>
    <div class="campo"><span class="rot">Forma de pagamento</span>${chips('m_forma', LC.forma, 'pix')}</div>
    <button class="btn azul" data-c-acao="confirma-pagar">Confirmar pagamento</button>
    <button class="btn sec" data-fecha>Cancelar</button></div></div>`;
}

function modalAlta(o) {
  const rua = o.origem === 'rua' && !o.animal_id;
  $('#modal').innerHTML = `<div class="fundo"><div class="caixa">
    <h2 style="margin-top:0">🏠 Alta · ${esc(o.paciente)}</h2>
    <div class="campo"><label for="m_alta">Data da alta</label><input type="date" id="m_alta" value="${hoje()}"></div>
    ${rua ? `<label class="check"><input type="checkbox" id="m_ficar" checked> Vai ficar na ARCA (criar a ficha do animal)</label>` : ''}
    <button class="btn terra" data-c-acao="confirma-alta">Confirmar alta</button>
    <button class="btn sec" data-fecha>Cancelar</button></div></div>`;
}

// ---------- eventos ----------
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-c-aba],[data-c-dia],[data-c-mes],[data-c-acao]'); if (!t) return;
  const d = t.dataset;
  if (d.cAba) { clin.aba = d.cAba; return render(); }
  if (d.cDia !== undefined) { clin.dia = +d.cDia === 0 ? hoje() : addDias(clin.dia || hoje(), +d.cDia); return render(); }
  if (d.cMes) {
    clin.mes.mes += +d.cMes;
    if (clin.mes.mes < 0) { clin.mes.mes = 11; clin.mes.ano--; } if (clin.mes.mes > 11) { clin.mes.mes = 0; clin.mes.ano++; }
    return render();
  }
  const [, id] = location.hash.slice(1).split('/');
  const o = db.atendimentos.find(x => x.id === id); if (!o) return;
  const salva = async mud => {
    t.disabled = true;
    try { await gravarAtend({ ...o, ...mud }); $('#modal').innerHTML = ''; render(); }
    catch (err) { erro(err); t.disabled = false; }
  };
  const fichaNova = async data => {
    t.disabled = true;
    try {
      const atual = db.atendimentos.find(x => x.id === o.id);
      const animal = await ficarNaArca(atual, data);
      $('#modal').innerHTML = '';
      alert(`Ficha de ${animal.nome || 'o animal'} criada na ARCA! Agora complete sexo, porte e fotos.`);
      location.hash = '#editar/' + animal.id;
    } catch (err) { erro(err); t.disabled = false; }
  };
  switch (d.cAcao) {
    case 'atendido': return salva({ status: 'concluido' });
    case 'reabrir': return salva({ status: 'agendado' });
    case 'cancelar': if (confirm('Cancelar este agendamento? Ele sai do financeiro.')) salva({ status: 'cancelado' }); return;
    case 'internar': return salva({ internacao: true, internacao_inicio: hoje(), alta_data: null });
    case 'pagar': return modalPagar(o);
    case 'confirma-pagar': return salva({ pago: true, forma_pagamento: $('#modal [name=m_forma]:checked')?.value || null });
    case 'alta': return modalAlta(o);
    case 'confirma-alta': {
      const data = $('#m_alta').value || hoje(), ficar = $('#m_ficar')?.checked;
      if (!ficar) return salva({ alta_data: data, status: o.status === 'agendado' ? 'concluido' : o.status });
      t.disabled = true;
      try { await gravarAtend({ ...o, alta_data: data, status: o.status === 'agendado' ? 'concluido' : o.status }); }
      catch (err) { erro(err); t.disabled = false; return; }
      return fichaNova(data);
    }
    case 'ficar': if (confirm(`Criar a ficha de ${o.paciente} na ARCA, com entrada hoje?`)) fichaNova(hoje()); return;
    case 'excluir':
      if (!confirm(`Excluir o atendimento de ${o.paciente}?\n\nEle sai do financeiro e NÃO dá para desfazer.`)) return;
      t.disabled = true;
      try { await excluirAtend(o); location.hash = '#clinica'; } catch (err) { erro(err); t.disabled = false; }
  }
});

document.addEventListener('change', e => {
  if (!e.target.closest('#form-atend')) return;
  if (e.target.name === 'animal' || e.target.id === 'a_animal') {
    const a = db.animais.find(x => semAcento(x.nome) === semAcento(e.target.value));
    if (a) { $('#a_paciente').value = a.nome; const r = $(`#form-atend [name=especie][value=${a.especie}]`); if (r) r.checked = true; }
  }
  ajustaAtend(e.target.name === 'origem');
});

document.addEventListener('submit', async e => {
  if (e.target.id !== 'form-atend') return;
  e.preventDefault();
  const f = e.target, fd = new FormData(f), id = f.dataset.id;
  const procedimentos = fd.getAll('procedimentos');
  if (!procedimentos.length) return alert('Marque o que vai ser feito.');
  const origem = fd.get('origem'), pagador = fd.get('pagador'), intern = fd.get('internacao') === 'sim';
  const nomeArca = (fd.get('animal') || '').trim();
  const daArca = origem === 'arca' && nomeArca ? db.animais.find(a => semAcento(a.nome) === semAcento(nomeArca)) : null;
  const atual = db.atendimentos.find(x => x.id === id);
  const pago = pagador === 'tutor' && fd.get('pago') === 'sim';
  const dados = {
    data: fd.get('data'), hora: fd.get('hora'), paciente: fd.get('paciente').trim(), especie: fd.get('especie'), origem,
    animal_id: daArca ? daArca.id : (origem === 'arca' ? null : atual?.animal_id || null),
    tutor_nome: origem === 'tutor' ? fd.get('tutor_nome').trim() : null,
    tutor_telefone: origem === 'tutor' ? fd.get('tutor_telefone').trim() : null,
    procedimentos, descricao: fd.get('descricao').trim(), pagador, valor: lerValor(fd.get('valor')),
    pago, forma_pagamento: pago ? fd.get('forma_pagamento') : null,
    internacao: intern, internacao_inicio: intern ? (fd.get('internacao_inicio') || fd.get('data')) : null,
    alta_data: intern ? (fd.get('alta_data') || null) : null, obs: fd.get('obs').trim(),
  };
  const bt = f.querySelector('[type=submit]'), txt = bt.textContent;
  bt.disabled = true; bt.textContent = 'Salvando...';
  try {
    const salvo = await gravarAtend(atual ? { ...atual, ...dados } : { status: 'agendado', ...dados });
    clin.dia = salvo.data;
    location.hash = '#atend/' + salvo.id;
  } catch (err) { erro(err); bt.disabled = false; bt.textContent = txt; }
});
