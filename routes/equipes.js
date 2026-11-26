var express = require('express');
var router = express.Router();
var db = require('../config/db');

function textoValido(valor, maximo) {
  return typeof valor === 'string' && valor.trim().length > 0 && valor.trim().length <= maximo;
}

function equipeValida(body) {
  return textoValido(body.nome, 120) && textoValido(body.cidade, 100) &&
    textoValido(body.estado, 100) && textoValido(body.pais, 100) &&
    textoValido(body.responsavel, 120) && textoValido(body.email, 160) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email);
}

function numeroInteiro(valor, minimo, maximo) {
  var numero = Number(valor);
  return Number.isInteger(numero) && numero >= minimo && numero <= maximo;
}

function valorBooleano(valor) {
  return valor === true || valor === 1 || valor === '1' || valor === 'true';
}

function jogadorValido(jogador) {
  return jogador && textoValido(jogador.nomeCompleto, 160) && textoValido(jogador.nickname, 100) &&
    numeroInteiro(jogador.idade, 5, 100) && textoValido(jogador.pais, 100) &&
    numeroInteiro(jogador.funcaoId, 1, Number.MAX_SAFE_INTEGER);
}

router.get('/api/equipes/:id', async function(req, res, next) {
  try {
    var [equipes] = await db.query(
      `SELECT e.id, e.nome, e.cidade, e.estado, e.pais, e.responsavel, e.email, e.data_fundacao,
              e.modalidade_id, e.jogo_id, m.tipo AS modalidade_tipo,
              m.quantidade_jogadores AS quantidade_modalidade, j.quantidade_jogadores AS quantidade_jogo
       FROM equipes e
       INNER JOIN modalidades m ON m.id = e.modalidade_id
       LEFT JOIN jogos j ON j.id = e.jogo_id
       WHERE e.id = ?`,
      [req.params.id]
    );
    if (equipes.length === 0) return res.status(404).json({ erro: 'Equipe não encontrada.' });
    var [jogadores] = await db.query(
      `SELECT p.id, p.nome_completo, p.nickname, p.idade, p.pais, p.funcao_id,
              p.eh_reserva, p.numero_camisa, p.pe_dominante, p.altura,
              p.detalhes_especificos, f.nome AS funcao
       FROM jogadores p
       INNER JOIN funcoes f ON f.id = p.funcao_id
       WHERE p.equipe_id = ? ORDER BY p.eh_reserva, p.id`,
      [req.params.id]
    );
    var colunaFuncoes = equipes[0].modalidade_tipo === 'esports' ? 'jogo_id' : 'modalidade_id';
    var [funcoes] = await db.query('SELECT id, nome FROM funcoes WHERE ' + colunaFuncoes + ' = ? ORDER BY nome', [equipes[0].modalidade_tipo === 'esports' ? equipes[0].jogo_id : equipes[0].modalidade_id]);
    res.json({ equipe: equipes[0], jogadores: jogadores, funcoes: funcoes });
  } catch (erro) {
    next(erro);
  }
});

router.put('/api/equipes/:id', async function(req, res, next) {
  var body = req.body || {};
  if (!equipeValida(body)) return res.status(400).json({ erro: 'Preencha corretamente os dados obrigatórios da equipe.' });
  var jogadores = body.jogadores;
  var connection;
  try {
    connection = await db.getConnection();
    await connection.beginTransaction();
    var [equipes] = await connection.query(
      `SELECT e.id, m.tipo AS modalidade_tipo, m.quantidade_jogadores AS quantidade_modalidade,
              j.quantidade_jogadores AS quantidade_jogo, e.modalidade_id, e.jogo_id
       FROM equipes e
       INNER JOIN modalidades m ON m.id = e.modalidade_id
       LEFT JOIN jogos j ON j.id = e.jogo_id
       WHERE e.id = ?`,
      [req.params.id]
    );
    if (equipes.length === 0) throw Object.assign(new Error('Equipe não encontrada.'), { status: 404 });
    var equipe = equipes[0];
    await connection.query(
      'UPDATE equipes SET nome = ?, cidade = ?, estado = ?, pais = ?, responsavel = ?, email = ?, data_fundacao = ? WHERE id = ?',
      [body.nome.trim(), body.cidade.trim(), body.estado.trim(), body.pais.trim(), body.responsavel.trim(), body.email.trim(), body.dataFundacao || null, req.params.id]
    );
    if (Array.isArray(jogadores)) {
      var quantidadeEsperada = equipe.modalidade_tipo === 'esports' ? equipe.quantidade_jogo : equipe.quantidade_modalidade;
      var titulares = jogadores.filter(function(jogador) { return !valorBooleano(jogador && jogador.reserva); });
      if (titulares.length !== quantidadeEsperada || jogadores.length > 100) {
        throw Object.assign(new Error('Cadastre exatamente ' + quantidadeEsperada + ' jogadores titulares. Reservas são opcionais.'), { status: 400 });
      }
      var colunaFuncoes = equipe.modalidade_tipo === 'esports' ? 'jogo_id' : 'modalidade_id';
      var referenciaFuncao = equipe.modalidade_tipo === 'esports' ? equipe.jogo_id : equipe.modalidade_id;
      var [funcoes] = await connection.query('SELECT id FROM funcoes WHERE ' + colunaFuncoes + ' = ?', [referenciaFuncao]);
      var funcoesPermitidas = new Set(funcoes.map(function(funcao) { return Number(funcao.id); }));
      await connection.query('DELETE FROM jogadores WHERE equipe_id = ?', [req.params.id]);
      for (var i = 0; i < jogadores.length; i += 1) {
        var jogador = jogadores[i];
        if (!jogadorValido(jogador) || !funcoesPermitidas.has(Number(jogador.funcaoId))) {
          throw Object.assign(new Error('Dados inválidos ou função incompatível no jogador ' + (i + 1) + '.'), { status: 400 });
        }
        var numeroCamisa = jogador.numeroCamisa ? Number(jogador.numeroCamisa) : null;
        var altura = jogador.altura ? Number(jogador.altura) : null;
        if (numeroCamisa !== null && !numeroInteiro(numeroCamisa, 0, 999)) throw Object.assign(new Error('Número de camisa inválido.'), { status: 400 });
        if (altura !== null && (!Number.isFinite(altura) || altura < 0.5 || altura > 3)) throw Object.assign(new Error('Altura inválida.'), { status: 400 });
        var detalhes = jogador.detalhes && typeof jogador.detalhes === 'object' ? JSON.stringify(jogador.detalhes) : null;
        await connection.query(
          'INSERT INTO jogadores (equipe_id, nome_completo, nickname, idade, pais, funcao_id, eh_reserva, numero_camisa, pe_dominante, altura, detalhes_especificos) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [req.params.id, jogador.nomeCompleto.trim(), jogador.nickname.trim(), Number(jogador.idade), jogador.pais.trim(), Number(jogador.funcaoId), valorBooleano(jogador.reserva), numeroCamisa, jogador.peDominante || null, altura, detalhes]
        );
      }
    }
    await connection.commit();
    res.json({ mensagem: 'Equipe atualizada com sucesso.' });
  } catch (erro) {
    if (connection) await connection.rollback();
    if (erro.status) return res.status(erro.status).json({ erro: erro.message });
    next(erro);
  } finally {
    if (connection) connection.release();
  }
});

router.delete('/api/equipes/:id', async function(req, res, next) {
  try {
    var [resultado] = await db.query('DELETE FROM equipes WHERE id = ?', [req.params.id]);
    if (resultado.affectedRows === 0) return res.status(404).json({ erro: 'Equipe não encontrada.' });
    res.json({ mensagem: 'Equipe excluída com sucesso.' });
  } catch (erro) {
    next(erro);
  }
});

router.get('/Equipes', async function(req, res, next) {
  try {
    var [equipes] = await db.query(
      `SELECT e.id, e.nome, e.cidade, e.estado, e.pais, e.responsavel, e.criado_em,
              m.nome AS modalidade, j.nome AS jogo, COUNT(p.id) AS quantidade_jogadores,
              COALESCE(SUM(CASE WHEN p.eh_reserva = 1 THEN 1 ELSE 0 END), 0) AS quantidade_reservas
       FROM equipes e
       INNER JOIN modalidades m ON m.id = e.modalidade_id
       LEFT JOIN jogos j ON j.id = e.jogo_id
       LEFT JOIN jogadores p ON p.equipe_id = e.id
       GROUP BY e.id, e.nome, e.cidade, e.estado, e.pais, e.responsavel, e.criado_em, m.nome, j.nome
       ORDER BY e.criado_em DESC`
    );
    var [jogadores] = await db.query(
      `SELECT p.equipe_id, p.nome_completo, p.nickname, p.eh_reserva, f.nome AS funcao
       FROM jogadores p
       INNER JOIN funcoes f ON f.id = p.funcao_id
       ORDER BY p.equipe_id, p.nome_completo`
    );
    var jogadoresPorEquipe = {};
    jogadores.forEach(function(jogador) {
      if (!jogadoresPorEquipe[jogador.equipe_id]) jogadoresPorEquipe[jogador.equipe_id] = [];
      jogadoresPorEquipe[jogador.equipe_id].push(jogador);
    });
    res.render('equipes', {
      title: 'Times cadastrados | TeamHub',
      equipes: equipes,
      jogadoresPorEquipe: jogadoresPorEquipe
    });
  } catch (erro) {
    next(erro);
  }
});

module.exports = router;
