(function () {
  var modalidadeSelect = document.getElementById('modalidade');
  var jogoSelect = document.getElementById('jogo');
  var campoJogo = document.getElementById('campo-jogo');
  var formEquipe = document.getElementById('form-equipe');
  var dadosEquipe = document.getElementById('dados-equipe');
  var jogadoresSection = document.getElementById('jogadores-section');
  var jogadoresContainer = document.getElementById('jogadores-container');
  var mensagem = document.getElementById('mensagem');
  var funcoesAtuais = [];
  var selecaoAtual = null;
  var listas = { esporte: [], jogo: [] };

  function escapeHtml(texto) {
    return String(texto).replace(/[&<>'"]/g, function (caractere) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[caractere];
    });
  }

  function mostrarMensagem(texto, tipo) {
    mensagem.textContent = texto || '';
    mensagem.className = texto ? 'message ' + (tipo || 'error') : 'message';
    if (texto) mensagem.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function ocultar(elemento) { elemento.classList.add('is-hidden'); }
  function mostrar(elemento) { elemento.classList.remove('is-hidden'); }

  async function buscarJson(url, opcoes) {
    var resposta = await fetch(url, opcoes);
    var dados = await resposta.json();
    if (!resposta.ok) throw new Error(dados.erro || 'Não foi possível concluir a operação.');
    return dados;
  }

  function fecharCatalogo(tipo) {
    var form = document.getElementById('form-catalogo-' + tipo);
    form.reset(); listas[tipo] = []; renderTags(tipo); ocultar(form); mostrar(formEquipe);
    if (tipo === 'esporte') {
      form.dataset.editId = '';
      form.querySelector('.eyebrow').textContent = 'NOVA MODALIDADE';
      form.querySelector('h2').textContent = 'Adicionar esporte';
      form.querySelector('button[type="submit"]').textContent = 'Salvar esporte';
    } else if (tipo === 'jogo') {
      form.dataset.editId = '';
      form.querySelector('.eyebrow').textContent = 'NOVO JOGO';
      form.querySelector('h2').textContent = 'Adicionar jogo';
      form.querySelector('button[type="submit"]').textContent = 'Salvar jogo';
    }
  }

  document.querySelectorAll('[data-close]').forEach(function (botao) {
    botao.addEventListener('click', function () { fecharCatalogo(botao.dataset.close); });
  });

  function renderTags(tipo) {
    var lista = document.getElementById('lista-funcoes-' + tipo);
    lista.innerHTML = listas[tipo].map(function (funcao, indice) {
      return '<span class="tag">' + escapeHtml(funcao) + '<button type="button" data-remove-tag="' + indice + '" data-tag-type="' + tipo + '" aria-label="Remover">×</button></span>';
    }).join('');
    lista.querySelectorAll('[data-remove-tag]').forEach(function (botao) {
      botao.addEventListener('click', function () {
        listas[botao.dataset.tagType].splice(Number(botao.dataset.removeTag), 1); renderTags(botao.dataset.tagType);
      });
    });
  }

  document.querySelectorAll('[data-add-function]').forEach(function (botao) {
    botao.addEventListener('click', function () {
      var tipo = botao.dataset.addFunction;
      var input = document.getElementById('funcao-' + tipo);
      var nome = input.value.trim();
      if (!nome) return;
      if (listas[tipo].indexOf(nome) === -1) listas[tipo].push(nome);
      input.value = ''; renderTags(tipo); input.focus();
    });
  });

  function configurarJogadores(funcoes, quantidade, nomeModalidade, tipo, nomeJogo) {
    funcoesAtuais = funcoes;
    selecaoAtual = { tipo: tipo, nome: nomeModalidade, jogo: nomeJogo || null, quantidade: quantidade };
    document.getElementById('resumo-modalidade').textContent = nomeJogo ? nomeJogo : nomeModalidade;
    document.getElementById('contador-jogadores').textContent = quantidade + ' jogadores';
    jogadoresContainer.innerHTML = '';
    var botaoReservaAnterior = document.getElementById('adicionar-reserva');
    if (botaoReservaAnterior) botaoReservaAnterior.remove();
    for (var indice = 0; indice < quantidade; indice += 1) {
      var opcoes = '<option value="">Selecione uma função</option>' + funcoes.map(function (funcao) {
        return '<option value="' + funcao.id + '">' + escapeHtml(funcao.nome) + '</option>';
      }).join('');
      var especificos = '';
      var nomeNormalizado = (nomeJogo || nomeModalidade).toLowerCase();
      if (nomeNormalizado === 'futebol' || nomeNormalizado === 'futsal') especificos = '<label>Nº da camisa<input data-specific="numeroCamisa" type="number" min="0" max="999"></label><label>Pé dominante<select data-specific="peDominante"><option value="">Não informado</option><option>Direito</option><option>Esquerdo</option><option>Ambos</option></select></label>';
      if (nomeNormalizado === 'basquete') especificos = '<label>Altura (m)<input data-specific="altura" type="number" min="0.5" max="3" step="0.01" placeholder="Ex.: 1.85"></label><label>Nº da camisa<input data-specific="numeroCamisa" type="number" min="0" max="999"></label>';
      if (nomeNormalizado === 'valorant') especificos = '<label>Função principal<input data-specific="funcaoPrincipal" maxlength="100" placeholder="Ex.: Duelista"></label>';
      jogadoresContainer.insertAdjacentHTML('beforeend', '<article class="player-card" data-reserva="false"><div class="player-card-heading"><span class="player-index">' + String(indice + 1).padStart(2, '0') + '</span><div><p class="eyebrow">TITULAR ' + (indice + 1) + '</p><h3>Jogador</h3></div></div><div class="form-grid two-columns"><label>Nome completo<input data-field="nomeCompleto" maxlength="160" required placeholder="Nome do jogador"></label><label>Apelido ou nickname<input data-field="nickname" maxlength="100" required placeholder="Como será conhecido"></label><label>Idade<input data-field="idade" type="number" min="5" max="100" required></label><label>País<input data-field="pais" maxlength="100" required value="Brasil"></label><label>Posição ou função<select data-field="funcaoId" required>' + opcoes + '</select></label>' + especificos + '</div></article>');
    }
    var botaoReserva = document.createElement('button');
    botaoReserva.type = 'button';
    botaoReserva.id = 'adicionar-reserva';
    botaoReserva.className = 'secondary-button reserve-button';
    botaoReserva.textContent = '+ Adicionar jogador reserva';
    botaoReserva.addEventListener('click', function () {
      var modelo = jogadoresContainer.querySelector('.player-card');
      if (!modelo) return;
      var reserva = modelo.cloneNode(true);
      var numero = jogadoresContainer.querySelectorAll('.player-card').length + 1;
      reserva.dataset.reserva = 'true';
      reserva.classList.add('reserve-card');
      reserva.querySelector('.player-index').textContent = String(numero).padStart(2, '0');
      reserva.querySelector('.eyebrow').textContent = 'RESERVA';
      reserva.querySelector('h3').textContent = 'Jogador reserva';
      reserva.querySelectorAll('input').forEach(function (input) {
        input.value = input.dataset.field === 'pais' ? 'Brasil' : '';
      });
      reserva.querySelectorAll('select').forEach(function (select) { select.selectedIndex = 0; });
      var remover = document.createElement('button');
      remover.type = 'button'; remover.className = 'icon-button remove-reserve'; remover.textContent = '×'; remover.setAttribute('aria-label', 'Remover reserva');
      remover.addEventListener('click', function () { reserva.remove(); });
      reserva.querySelector('.player-card-heading').appendChild(remover);
      jogadoresContainer.appendChild(reserva);
    });
    jogadoresContainer.insertAdjacentElement('afterend', botaoReserva);
    mostrar(dadosEquipe); mostrar(jogadoresSection);
  }

  async function atualizarSelecao() {
    var option = modalidadeSelect.options[modalidadeSelect.selectedIndex];
    ocultar(dadosEquipe); ocultar(jogadoresSection); mostrarMensagem('');
    if (modalidadeSelect.value === 'novo-esporte') {
      mostrar(document.getElementById('form-catalogo-esporte')); modalidadeSelect.value = ''; ocultar(formEquipe); return;
    }
    if (!modalidadeSelect.value) { ocultar(formEquipe); ocultar(campoJogo); return; }
    mostrar(formEquipe);
    if (option.dataset.tipo === 'esports') {
      mostrar(campoJogo);
      if (jogoSelect.value && jogoSelect.value !== 'novo-jogo') await atualizarJogo();
      else { ocultar(dadosEquipe); ocultar(jogadoresSection); }
    } else {
      ocultar(campoJogo); jogoSelect.value = '';
      try {
        var funcoes = await buscarJson('/api/modalidades/' + modalidadeSelect.value + '/funcoes');
        configurarJogadores(funcoes, Number(option.dataset.quantidade), option.textContent.split(' · ')[0], 'modalidade');
      } catch (erro) { mostrarMensagem(erro.message); }
    }
  }

  async function atualizarJogo() {
    ocultar(dadosEquipe); ocultar(jogadoresSection);
    if (jogoSelect.value === 'novo-jogo') { mostrar(document.getElementById('form-catalogo-jogo')); jogoSelect.value = ''; return; }
    if (!jogoSelect.value) return;
    var option = jogoSelect.options[jogoSelect.selectedIndex];
    try {
      var funcoes = await buscarJson('/api/jogos/' + jogoSelect.value + '/funcoes');
      configurarJogadores(funcoes, Number(option.dataset.quantidade), 'E-sports', 'jogo', option.textContent.split(' · ')[0]);
    } catch (erro) { mostrarMensagem(erro.message); }
  }

  modalidadeSelect.addEventListener('change', atualizarSelecao);
  jogoSelect.addEventListener('change', atualizarJogo);

  async function carregarModalidadesUsuario() {
    var lista = document.getElementById('modalidades-usuario-lista');
    try {
      var modalidades = await buscarJson('/api/esportes');
      var jogos = await buscarJson('/api/jogos');
      var personalizadas = modalidades.filter(function(modalidade) { return Boolean(modalidade.origem_usuario); });
      var jogosPersonalizados = jogos.filter(function(jogo) { return Boolean(jogo.origem_usuario); });
      if (personalizadas.length === 0 && jogosPersonalizados.length === 0) {
        lista.innerHTML = '<p class="muted-text">Você ainda não criou nenhuma modalidade ou jogo.</p>';
        return;
      }
      var esportesHtml = personalizadas.map(function(modalidade) {
        return '<div class="catalog-row"><div><strong>' + escapeHtml(modalidade.nome) + '</strong><small>' + modalidade.quantidade_jogadores + ' jogadores necessários</small></div><div class="catalog-row-actions"><button type="button" class="secondary-button" data-edit-modalidade="' + modalidade.id + '">Editar</button><button type="button" class="danger-button" data-delete-modalidade="' + modalidade.id + '">Excluir</button></div></div>';
      }).join('');
      var jogosHtml = jogosPersonalizados.map(function(jogo) {
        return '<div class="catalog-row"><div><strong>' + escapeHtml(jogo.nome) + '</strong><small>Jogo · ' + jogo.quantidade_jogadores + ' jogadores necessários</small></div><div class="catalog-row-actions"><button type="button" class="secondary-button" data-edit-jogo="' + jogo.id + '">Editar</button><button type="button" class="danger-button" data-delete-jogo="' + jogo.id + '">Excluir</button></div></div>';
      }).join('');
      lista.innerHTML = esportesHtml + jogosHtml;
      lista.querySelectorAll('[data-edit-modalidade]').forEach(function(botao) {
        botao.addEventListener('click', function() { abrirEdicaoModalidade(botao.dataset.editModalidade); });
      });
      lista.querySelectorAll('[data-delete-modalidade]').forEach(function(botao) {
        botao.addEventListener('click', function() { excluirModalidade(botao.dataset.deleteModalidade); });
      });
      lista.querySelectorAll('[data-edit-jogo]').forEach(function(botao) {
        botao.addEventListener('click', function() { abrirEdicaoJogo(botao.dataset.editJogo); });
      });
      lista.querySelectorAll('[data-delete-jogo]').forEach(function(botao) {
        botao.addEventListener('click', function() { excluirJogo(botao.dataset.deleteJogo); });
      });
    } catch (erro) {
      lista.innerHTML = '<p class="muted-text">Não foi possível carregar suas modalidades.</p>';
    }
  }

  async function abrirEdicaoModalidade(id) {
    try {
      var dados = await buscarJson('/api/modalidades/' + id);
      var form = document.getElementById('form-catalogo-esporte');
      form.reset(); form.dataset.editId = id;
      form.elements.nome.value = dados.modalidade.nome;
      form.elements.quantidadeJogadores.value = dados.modalidade.quantidade_jogadores;
      listas.esporte = dados.funcoes.map(function(funcao) { return funcao.nome; });
      renderTags('esporte');
      form.querySelector('.eyebrow').textContent = 'EDITAR MODALIDADE';
      form.querySelector('h2').textContent = 'Editar esporte';
      form.querySelector('button[type="submit"]').textContent = 'Salvar alterações';
      mostrar(form); ocultar(formEquipe); form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (erro) { mostrarMensagem(erro.message); }
  }

  async function excluirModalidade(id) {
    if (!window.confirm('Excluir esta modalidade e suas funções?')) return;
    try {
      await buscarJson('/api/modalidades/' + id, { method: 'DELETE' });
      var option = modalidadeSelect.querySelector('option[value="' + id + '"]');
      if (option) option.remove();
      if (modalidadeSelect.value === String(id)) {
        modalidadeSelect.value = ''; ocultar(dadosEquipe); ocultar(jogadoresSection); ocultar(formEquipe);
      }
      await carregarModalidadesUsuario();
      mostrarMensagem('Modalidade excluída com sucesso.', 'success');
    } catch (erro) { mostrarMensagem(erro.message); }
  }

  async function abrirEdicaoJogo(id) {
    try {
      var dados = await buscarJson('/api/jogos/' + id);
      var form = document.getElementById('form-catalogo-jogo');
      form.reset(); form.dataset.editId = id;
      form.elements.nome.value = dados.jogo.nome;
      form.elements.quantidadeJogadores.value = dados.jogo.quantidade_jogadores;
      listas.jogo = dados.funcoes.map(function(funcao) { return funcao.nome; });
      renderTags('jogo');
      form.querySelector('.eyebrow').textContent = 'EDITAR JOGO';
      form.querySelector('h2').textContent = 'Editar jogo';
      form.querySelector('button[type="submit"]').textContent = 'Salvar alterações';
      mostrar(form); ocultar(formEquipe); form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (erro) { mostrarMensagem(erro.message); }
  }

  async function excluirJogo(id) {
    if (!window.confirm('Excluir este jogo e suas funções?')) return;
    try {
      await buscarJson('/api/jogos/' + id, { method: 'DELETE' });
      var option = jogoSelect.querySelector('option[value="' + id + '"]');
      if (option) option.remove();
      if (jogoSelect.value === String(id)) {
        jogoSelect.value = ''; ocultar(dadosEquipe); ocultar(jogadoresSection);
      }
      await carregarModalidadesUsuario();
      mostrarMensagem('Jogo excluído com sucesso.', 'success');
    } catch (erro) { mostrarMensagem(erro.message); }
  }

  async function salvarCatalogo(tipo, form) {
    if (listas[tipo].length === 0) throw new Error('Adicione pelo menos uma função ou posição.');
    var dados = { nome: form.elements.nome.value, quantidadeJogadores: form.elements.quantidadeJogadores.value, funcoes: listas[tipo] };
    var edicao = form.dataset.editId;
    var endpoint = edicao ? '/api/' + (tipo === 'esporte' ? 'modalidades/' : 'jogos/') + form.dataset.editId : '/api/' + (tipo === 'esporte' ? 'esportes' : 'jogos');
    var resultado = await buscarJson(endpoint, { method: edicao ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados) });
    var select = tipo === 'esporte' ? modalidadeSelect : jogoSelect;
    var option = select.querySelector('option[value="' + resultado.id + '"]') || document.createElement('option');
    option.value = resultado.id; option.textContent = resultado.nome + ' · ' + resultado.quantidade_jogadores + ' jogadores'; option.dataset.quantidade = resultado.quantidade_jogadores; option.dataset.tipo = 'esporte';
    if (!option.parentElement) select.insertBefore(option, select.lastElementChild);
    select.value = resultado.id; fecharCatalogo(tipo);
    if (edicao) {
      await carregarModalidadesUsuario();
      mostrarMensagem((tipo === 'esporte' ? 'Modalidade' : 'Jogo') + ' atualizado(a) com sucesso.', 'success');
    } else {
      await carregarModalidadesUsuario();
      mostrarMensagem((tipo === 'esporte' ? 'Esporte' : 'Jogo') + ' cadastrado. Agora continue o cadastro do time.', 'success');
    }
    if (tipo === 'esporte') await atualizarSelecao(); else await atualizarJogo();
  }

  document.getElementById('form-catalogo-esporte').addEventListener('submit', async function (evento) { evento.preventDefault(); try { await salvarCatalogo('esporte', evento.currentTarget); } catch (erro) { mostrarMensagem(erro.message); } });
  document.getElementById('form-catalogo-jogo').addEventListener('submit', async function (evento) { evento.preventDefault(); try { await salvarCatalogo('jogo', evento.currentTarget); } catch (erro) { mostrarMensagem(erro.message); } });
  carregarModalidadesUsuario();

  formEquipe.addEventListener('submit', async function (evento) {
    evento.preventDefault();
    if (!selecaoAtual) return mostrarMensagem('Escolha uma modalidade antes de continuar.');
    var jogadores = Array.from(document.querySelectorAll('.player-card')).map(function (cartao) {
      var valor = function (campo) { var elemento = cartao.querySelector('[data-field="' + campo + '"]'); return elemento ? elemento.value : ''; };
      var especificos = {}; cartao.querySelectorAll('[data-specific]').forEach(function (elemento) { if (elemento.value) especificos[elemento.dataset.specific] = elemento.value; });
      return { nomeCompleto: valor('nomeCompleto'), nickname: valor('nickname'), idade: valor('idade'), pais: valor('pais'), funcaoId: valor('funcaoId'), reserva: cartao.dataset.reserva === 'true', numeroCamisa: (cartao.querySelector('[data-specific="numeroCamisa"]') || {}).value, peDominante: (cartao.querySelector('[data-specific="peDominante"]') || {}).value, altura: (cartao.querySelector('[data-specific="altura"]') || {}).value, detalhes: especificos };
    });
    var dados = { modalidadeId: modalidadeSelect.value, jogoId: selecaoAtual.tipo === 'jogo' ? jogoSelect.value : null, nome: this.elements.nome.value, cidade: this.elements.cidade.value, estado: this.elements.estado.value, pais: this.elements.pais.value, responsavel: this.elements.responsavel.value, email: this.elements.email.value, dataFundacao: this.elements.dataFundacao.value || null, jogadores: jogadores };
    var botao = this.querySelector('.submit-team'); botao.disabled = true;
    try { await buscarJson('/api/equipes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados) }); mostrarMensagem('Time cadastrado com sucesso! Redirecionando para a lista de equipes…', 'success'); setTimeout(function () { window.location.href = '/Equipes'; }, 900); } catch (erro) { mostrarMensagem(erro.message); botao.disabled = false; }
  });
}());
