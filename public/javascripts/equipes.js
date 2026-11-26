(function () {
  var modal = document.getElementById('modal-edicao-equipe');
  var form = document.getElementById('form-edicao-equipe');
  var mensagem = document.getElementById('mensagem-equipe');

  async function requisicao(url, opcoes) {
    var resposta = await fetch(url, opcoes);
    var dados = await resposta.json();
    if (!resposta.ok) throw new Error(dados.erro || 'Não foi possível concluir a operação.');
    return dados;
  }

  function mostrarErro(texto) {
    mensagem.textContent = texto;
    mensagem.className = 'message error';
  }

  function escapeHtml(texto) {
    return String(texto == null ? '' : texto).replace(/[&<>'"]/g, function (caractere) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[caractere];
    });
  }

  function renderizarJogadores(jogadores, funcoes) {
    var container = document.getElementById('edicao-jogadores');
    container.innerHTML = jogadores.map(function (jogador, indice) {
      var detalhes = {};
      try { detalhes = jogador.detalhes_especificos ? JSON.parse(jogador.detalhes_especificos) : {}; } catch (erro) { detalhes = {}; }
      var opcoes = funcoes.map(function (funcao) {
        return '<option value="' + funcao.id + '"' + (Number(funcao.id) === Number(jogador.funcao_id) ? ' selected' : '') + '>' + escapeHtml(funcao.nome) + '</option>';
      }).join('');
      return '<article class="player-card edit-player-card' + (jogador.eh_reserva ? ' reserve-card' : '') + '" data-reserva="' + (jogador.eh_reserva ? 'true' : 'false') + '">' +
        '<div class="player-card-heading"><span class="player-index">' + String(indice + 1).padStart(2, '0') + '</span><div><p class="eyebrow">' + (jogador.eh_reserva ? 'RESERVA' : 'TITULAR') + '</p><h3>Jogador</h3></div><button type="button" class="danger-button remove-edit-player" title="Excluir jogador">Excluir</button></div>' +
        '<div class="form-grid two-columns"><label>Nome completo<input data-player-field="nomeCompleto" maxlength="160" required value="' + escapeHtml(jogador.nome_completo) + '"></label>' +
        '<label>Apelido ou nickname<input data-player-field="nickname" maxlength="100" required value="' + escapeHtml(jogador.nickname) + '"></label>' +
        '<label>Idade<input data-player-field="idade" type="number" min="5" max="100" required value="' + escapeHtml(jogador.idade) + '"></label>' +
        '<label>País<input data-player-field="pais" maxlength="100" required value="' + escapeHtml(jogador.pais) + '"></label>' +
        '<label>Posição ou função<select data-player-field="funcaoId" required>' + opcoes + '</select></label>' +
        '<label>Nº da camisa<input data-player-specific="numeroCamisa" type="number" min="0" max="999" value="' + escapeHtml(jogador.numero_camisa || '') + '"></label>' +
        '<label>Pé dominante<select data-player-specific="peDominante"><option value="">Não informado</option><option' + (jogador.pe_dominante === 'Direito' ? ' selected' : '') + '>Direito</option><option' + (jogador.pe_dominante === 'Esquerdo' ? ' selected' : '') + '>Esquerdo</option><option' + (jogador.pe_dominante === 'Ambos' ? ' selected' : '') + '>Ambos</option></select></label>' +
        '<label>Altura (m)<input data-player-specific="altura" type="number" min="0.5" max="3" step="0.01" value="' + escapeHtml(jogador.altura || '') + '"></label></div>' +
        '<label class="reserve-check"><input data-player-field="reserva" type="checkbox"' + (jogador.eh_reserva ? ' checked' : '') + '> Jogador reserva</label></article>';
    }).join('');
    container.querySelectorAll('.remove-edit-player').forEach(function (botao) {
      botao.addEventListener('click', function () {
        var card = botao.closest('.edit-player-card');
        if (card.dataset.reserva !== 'true') {
          var reserva = container.querySelector('.edit-player-card[data-reserva="true"]');
          if (reserva) {
            reserva.dataset.reserva = 'false';
            reserva.classList.remove('reserve-card');
            reserva.querySelector('[data-player-field="reserva"]').checked = false;
            reserva.querySelector('.eyebrow').textContent = 'TITULAR';
          }
        }
        card.remove();
      });
    });
  }

  function fecharModal() {
    modal.classList.add('is-hidden');
    mensagem.textContent = '';
    mensagem.className = 'message';
  }

  document.querySelectorAll('[data-close-team-edit]').forEach(function (botao) {
    botao.addEventListener('click', fecharModal);
  });

  document.querySelectorAll('[data-edit-team]').forEach(function (botao) {
    botao.addEventListener('click', async function () {
      try {
        var dados = await requisicao('/api/equipes/' + botao.dataset.editTeam);
        var equipe = dados.equipe;
        form.elements.id.value = equipe.id;
        form.elements.nome.value = equipe.nome;
        form.elements.cidade.value = equipe.cidade;
        form.elements.estado.value = equipe.estado;
        form.elements.pais.value = equipe.pais;
        form.elements.responsavel.value = equipe.responsavel;
        form.elements.email.value = equipe.email;
        form.elements.dataFundacao.value = equipe.data_fundacao ? String(equipe.data_fundacao).slice(0, 10) : '';
        renderizarJogadores(dados.jogadores, dados.funcoes);
        modal.classList.remove('is-hidden');
      } catch (erro) {
        window.alert(erro.message);
      }
    });
  });

  document.querySelectorAll('[data-delete-team]').forEach(function (botao) {
    botao.addEventListener('click', async function () {
      if (!window.confirm('Excluir esta equipe e todos os seus jogadores?')) return;
      try {
        await requisicao('/api/equipes/' + botao.dataset.deleteTeam, { method: 'DELETE' });
        window.location.reload();
      } catch (erro) {
        window.alert(erro.message);
      }
    });
  });

  form.addEventListener('submit', async function (evento) {
    evento.preventDefault();
    var botao = form.querySelector('button[type="submit"]');
    botao.disabled = true;
    var dados = {
      nome: form.elements.nome.value,
      cidade: form.elements.cidade.value,
      estado: form.elements.estado.value,
      pais: form.elements.pais.value,
      responsavel: form.elements.responsavel.value,
      email: form.elements.email.value,
      dataFundacao: form.elements.dataFundacao.value || null,
      jogadores: Array.from(document.querySelectorAll('.edit-player-card')).map(function (cartao) {
        var valor = function (campo) { var campoElemento = cartao.querySelector('[data-player-field="' + campo + '"]'); return campoElemento ? campoElemento.value : ''; };
        var especificos = {}; cartao.querySelectorAll('[data-player-specific]').forEach(function (campo) { if (campo.value) especificos[campo.dataset.playerSpecific] = campo.value; });
        var reserva = cartao.querySelector('[data-player-field="reserva"]');
        return { nomeCompleto: valor('nomeCompleto'), nickname: valor('nickname'), idade: valor('idade'), pais: valor('pais'), funcaoId: valor('funcaoId'), reserva: reserva ? reserva.checked : false, numeroCamisa: (cartao.querySelector('[data-player-specific="numeroCamisa"]') || {}).value, peDominante: (cartao.querySelector('[data-player-specific="peDominante"]') || {}).value, altura: (cartao.querySelector('[data-player-specific="altura"]') || {}).value, detalhes: especificos };
      })
    };
    try {
      await requisicao('/api/equipes/' + form.elements.id.value, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados)
      });
      window.location.reload();
    } catch (erro) {
      mostrarErro(erro.message);
      botao.disabled = false;
    }
  });
}());
