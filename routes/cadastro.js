var express = require('express');
var router = express.Router();
var db = require('../config/db');

function textoValido(valor, maximo) {
  return typeof valor === 'string' && valor.trim().length > 0 && valor.trim().length <= maximo;
}

function numeroInteiro(valor, minimo, maximo) {
  var numero = Number(valor);
  return Number.isInteger(numero) && numero >= minimo && numero <= maximo;
}

function valorBooleano(valor) {
  return valor === true || valor === 1 || valor === '1' || valor === 'true';
}

function limparFuncoes(funcoes) {
  if (!Array.isArray(funcoes)) return [];
  return [...new Set(funcoes
    .filter(function(funcao) { return typeof funcao === 'string'; })
    .map(function(funcao) { return funcao.trim(); })
    .filter(function(funcao) { return funcao.length > 0 && funcao.length <= 100; }))];
}

async function inserirFuncoes(connection, funcoes, coluna, id) {
  for (var i = 0; i < funcoes.length; i += 1) {
    await connection.query(
      'INSERT INTO funcoes (nome, ' + coluna + ') VALUES (?, ?)',
      [funcoes[i], id]
    );
  }
}

router.get('/Cadastro', async function(req, res, next) {
  try {
    var [modalidades] = await db.query(
      'SELECT id, nome, tipo, quantidade_jogadores, origem_usuario FROM modalidades ORDER BY nome'
    );
    var [jogos] = await db.query(
      'SELECT id, nome, quantidade_jogadores, origem_usuario FROM jogos ORDER BY nome'
    );
    res.render('cadastro', { title: 'Cadastrar time | TeamHub', modalidades: modalidades, jogos: jogos });
  } catch (erro) {
    next(erro);
  }
});

router.get('/api/esportes', async function(req, res, next) {
  try {
    var [modalidades] = await db.query(
      'SELECT id, nome, tipo, quantidade_jogadores, origem_usuario FROM modalidades ORDER BY nome'
    );
    res.json(modalidades);
  } catch (erro) {
    next(erro);
  }
});

router.get('/api/jogos', async function(req, res, next) {
  try {
    var [jogos] = await db.query(
      'SELECT id, nome, quantidade_jogadores, origem_usuario FROM jogos ORDER BY nome'
    );
    res.json(jogos);
  } catch (erro) {
    next(erro);
  }
});

router.get('/api/modalidades/:id', async function(req, res, next) {
  try {
    var [modalidades] = await db.query(
      'SELECT id, nome, tipo, quantidade_jogadores, origem_usuario FROM modalidades WHERE id = ?',
      [req.params.id]
    );
    if (modalidades.length === 0) return res.status(404).json({ erro: 'Modalidade não encontrada.' });
    var [funcoes] = await db.query(
      'SELECT id, nome FROM funcoes WHERE modalidade_id = ? ORDER BY id',
      [req.params.id]
    );
    res.json({ modalidade: modalidades[0], funcoes: funcoes });
  } catch (erro) {
    next(erro);
  }
});

router.get('/api/modalidades/:id/funcoes', async function(req, res, next) {
  try {
    var [funcoes] = await db.query(
      'SELECT id, nome FROM funcoes WHERE modalidade_id = ? ORDER BY nome',
      [req.params.id]
    );
    res.json(funcoes);
  } catch (erro) {
    next(erro);
  }
});

router.get('/api/jogos/:id/funcoes', async function(req, res, next) {
  try {
    var [funcoes] = await db.query(
      'SELECT id, nome FROM funcoes WHERE jogo_id = ? ORDER BY nome',
      [req.params.id]
    );
    res.json(funcoes);
  } catch (erro) {
    next(erro);
  }
});

router.get('/api/jogos/:id', async function(req, res, next) {
  try {
    var [jogos] = await db.query(
      'SELECT id, nome, quantidade_jogadores, origem_usuario FROM jogos WHERE id = ?',
      [req.params.id]
    );
    if (jogos.length === 0) return res.status(404).json({ erro: 'Jogo não encontrado.' });
    var [funcoes] = await db.query('SELECT id, nome FROM funcoes WHERE jogo_id = ? ORDER BY id', [req.params.id]);
    res.json({ jogo: jogos[0], funcoes: funcoes });
  } catch (erro) {
    next(erro);
  }
});

router.post('/api/esportes', async function(req, res, next) {
  var nome = req.body.nome;
  var quantidade = Number(req.body.quantidadeJogadores);
  var funcoes = limparFuncoes(req.body.funcoes);
  if (!textoValido(nome, 100) || !numeroInteiro(quantidade, 1, 100) || funcoes.length === 0) {
    return res.status(400).json({ erro: 'Informe nome, quantidade válida e pelo menos uma função.' });
  }

  var connection;
  try {
    connection = await db.getConnection();
    await connection.beginTransaction();
    var [resultado] = await connection.query(
      'INSERT INTO modalidades (nome, tipo, quantidade_jogadores, origem_usuario) VALUES (?, ?, ?, ?)',
      [nome.trim(), 'esporte', quantidade, true]
    );
    await inserirFuncoes(connection, funcoes, 'modalidade_id', resultado.insertId);
    await connection.commit();
    res.status(201).json({ id: resultado.insertId, nome: nome.trim(), quantidade_jogadores: quantidade });
  } catch (erro) {
    if (connection) await connection.rollback();
    if (erro.code === 'ER_DUP_ENTRY') return res.status(409).json({ erro: 'Esse esporte já está cadastrado.' });
    next(erro);
  } finally {
    if (connection) connection.release();
  }
});

router.put('/api/modalidades/:id', async function(req, res, next) {
  var nome = req.body.nome;
  var quantidade = Number(req.body.quantidadeJogadores);
  var funcoes = limparFuncoes(req.body.funcoes);
  if (!textoValido(nome, 100) || !numeroInteiro(quantidade, 1, 100) || funcoes.length === 0) {
    return res.status(400).json({ erro: 'Informe nome, quantidade válida e pelo menos uma função.' });
  }

  var connection;
  try {
    connection = await db.getConnection();
    await connection.beginTransaction();
    var [modalidadeRows] = await connection.query(
      'SELECT id, nome FROM modalidades WHERE id = ? AND tipo = ? AND origem_usuario = ?',
      [req.params.id, 'esporte', true]
    );
    if (modalidadeRows.length === 0) throw Object.assign(new Error('Somente modalidades criadas pelo usuário podem ser editadas.'), { status: 403 });
    var [equipesRows] = await connection.query('SELECT COUNT(*) AS total FROM equipes WHERE modalidade_id = ?', [req.params.id]);
    if (Number(equipesRows[0].total) > 0) throw Object.assign(new Error('Essa modalidade já está vinculada a uma equipe e não pode ser alterada.'), { status: 409 });
    await connection.query(
      'UPDATE modalidades SET nome = ?, quantidade_jogadores = ? WHERE id = ?',
      [nome.trim(), quantidade, req.params.id]
    );
    await connection.query('DELETE FROM funcoes WHERE modalidade_id = ?', [req.params.id]);
    await inserirFuncoes(connection, funcoes, 'modalidade_id', req.params.id);
    await connection.commit();
    res.json({ id: Number(req.params.id), nome: nome.trim(), quantidade_jogadores: quantidade });
  } catch (erro) {
    if (connection) await connection.rollback();
    if (erro.code === 'ER_DUP_ENTRY') return res.status(409).json({ erro: 'Esse esporte já está cadastrado.' });
    if (erro.status) return res.status(erro.status).json({ erro: erro.message });
    next(erro);
  } finally {
    if (connection) connection.release();
  }
});

router.delete('/api/modalidades/:id', async function(req, res, next) {
  try {
    var [modalidadeRows] = await db.query(
      'SELECT id FROM modalidades WHERE id = ? AND tipo = ? AND origem_usuario = ?',
      [req.params.id, 'esporte', true]
    );
    if (modalidadeRows.length === 0) return res.status(403).json({ erro: 'Somente modalidades criadas pelo usuário podem ser excluídas.' });
    var [equipesRows] = await db.query('SELECT COUNT(*) AS total FROM equipes WHERE modalidade_id = ?', [req.params.id]);
    if (Number(equipesRows[0].total) > 0) return res.status(409).json({ erro: 'Exclua ou altere as equipes vinculadas antes de remover essa modalidade.' });
    await db.query('DELETE FROM modalidades WHERE id = ?', [req.params.id]);
    res.json({ mensagem: 'Modalidade excluída com sucesso.' });
  } catch (erro) {
    next(erro);
  }
});

router.post('/api/jogos', async function(req, res, next) {
  var nome = req.body.nome;
  var quantidade = Number(req.body.quantidadeJogadores);
  var funcoes = limparFuncoes(req.body.funcoes);
  if (!textoValido(nome, 100) || !numeroInteiro(quantidade, 1, 100) || funcoes.length === 0) {
    return res.status(400).json({ erro: 'Informe nome, quantidade válida e pelo menos uma função.' });
  }

  var connection;
  try {
    connection = await db.getConnection();
    await connection.beginTransaction();
    var [resultado] = await connection.query(
      'INSERT INTO jogos (nome, quantidade_jogadores, origem_usuario) VALUES (?, ?, ?)',
      [nome.trim(), quantidade, true]
    );
    await inserirFuncoes(connection, funcoes, 'jogo_id', resultado.insertId);
    await connection.commit();
    res.status(201).json({ id: resultado.insertId, nome: nome.trim(), quantidade_jogadores: quantidade });
  } catch (erro) {
    if (connection) await connection.rollback();
    if (erro.code === 'ER_DUP_ENTRY') return res.status(409).json({ erro: 'Esse jogo já está cadastrado.' });
    next(erro);
  } finally {
    if (connection) connection.release();
  }
});

router.put('/api/jogos/:id', async function(req, res, next) {
  var nome = req.body.nome;
  var quantidade = Number(req.body.quantidadeJogadores);
  var funcoes = limparFuncoes(req.body.funcoes);
  if (!textoValido(nome, 100) || !numeroInteiro(quantidade, 1, 100) || funcoes.length === 0) {
    return res.status(400).json({ erro: 'Informe nome, quantidade válida e pelo menos uma função.' });
  }
  var connection;
  try {
    connection = await db.getConnection();
    await connection.beginTransaction();
    var [jogoRows] = await connection.query('SELECT id FROM jogos WHERE id = ? AND origem_usuario = ?', [req.params.id, true]);
    if (jogoRows.length === 0) throw Object.assign(new Error('Somente jogos criados pelo usuário podem ser editados.'), { status: 403 });
    var [equipesRows] = await connection.query('SELECT COUNT(*) AS total FROM equipes WHERE jogo_id = ?', [req.params.id]);
    if (Number(equipesRows[0].total) > 0) throw Object.assign(new Error('Esse jogo já está vinculado a uma equipe e não pode ser alterado.'), { status: 409 });
    await connection.query('UPDATE jogos SET nome = ?, quantidade_jogadores = ? WHERE id = ?', [nome.trim(), quantidade, req.params.id]);
    await connection.query('DELETE FROM funcoes WHERE jogo_id = ?', [req.params.id]);
    await inserirFuncoes(connection, funcoes, 'jogo_id', req.params.id);
    await connection.commit();
    res.json({ id: Number(req.params.id), nome: nome.trim(), quantidade_jogadores: quantidade });
  } catch (erro) {
    if (connection) await connection.rollback();
    if (erro.code === 'ER_DUP_ENTRY') return res.status(409).json({ erro: 'Esse jogo já está cadastrado.' });
    if (erro.status) return res.status(erro.status).json({ erro: erro.message });
    next(erro);
  } finally {
    if (connection) connection.release();
  }
});

router.delete('/api/jogos/:id', async function(req, res, next) {
  try {
    var [jogoRows] = await db.query('SELECT id FROM jogos WHERE id = ? AND origem_usuario = ?', [req.params.id, true]);
    if (jogoRows.length === 0) return res.status(403).json({ erro: 'Somente jogos criados pelo usuário podem ser excluídos.' });
    var [equipesRows] = await db.query('SELECT COUNT(*) AS total FROM equipes WHERE jogo_id = ?', [req.params.id]);
    if (Number(equipesRows[0].total) > 0) return res.status(409).json({ erro: 'Exclua ou altere as equipes vinculadas antes de remover esse jogo.' });
    await db.query('DELETE FROM jogos WHERE id = ?', [req.params.id]);
    res.json({ mensagem: 'Jogo excluído com sucesso.' });
  } catch (erro) {
    next(erro);
  }
});

router.post('/api/equipes', async function(req, res, next) {
  var body = req.body || {};
  var jogadores = Array.isArray(body.jogadores) ? body.jogadores : [];
  var modalidadeId = Number(body.modalidadeId);
  var jogoId = body.jogoId ? Number(body.jogoId) : null;
  var dataFundacao = body.dataFundacao || null;
  var connection;

  if (!numeroInteiro(modalidadeId, 1, Number.MAX_SAFE_INTEGER) ||
      !textoValido(body.nome, 120) || !textoValido(body.cidade, 100) ||
      !textoValido(body.estado, 100) || !textoValido(body.pais, 100) ||
      !textoValido(body.responsavel, 120) || !textoValido(body.email, 160) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email) ||
      (jogoId !== null && !numeroInteiro(jogoId, 1, Number.MAX_SAFE_INTEGER))) {
    return res.status(400).json({ erro: 'Preencha corretamente os dados obrigatórios da equipe.' });
  }

  try {
    connection = await db.getConnection();
    await connection.beginTransaction();
    var [modalidadeRows] = await connection.query(
      'SELECT id, nome, tipo, quantidade_jogadores FROM modalidades WHERE id = ?',
      [modalidadeId]
    );
    if (modalidadeRows.length === 0) throw Object.assign(new Error('Modalidade não encontrada.'), { status: 400 });
    var modalidade = modalidadeRows[0];
    var quantidadeEsperada = modalidade.quantidade_jogadores;
    var funcoesQuery;
    var referenciaId;

    if (modalidade.tipo === 'esports') {
      if (!jogoId) throw Object.assign(new Error('Selecione um jogo para E-sports.'), { status: 400 });
      var [jogosRows] = await connection.query(
        'SELECT id, quantidade_jogadores FROM jogos WHERE id = ?', [jogoId]
      );
      if (jogosRows.length === 0) throw Object.assign(new Error('Jogo não encontrado.'), { status: 400 });
      quantidadeEsperada = jogosRows[0].quantidade_jogadores;
      funcoesQuery = 'SELECT id FROM funcoes WHERE jogo_id = ? AND id = ?';
      referenciaId = jogoId;
    } else {
      if (jogoId) throw Object.assign(new Error('Esportes não podem utilizar um jogo.'), { status: 400 });
      funcoesQuery = 'SELECT id FROM funcoes WHERE modalidade_id = ? AND id = ?';
      referenciaId = modalidadeId;
    }

    var titulares = jogadores.filter(function(jogador) { return !valorBooleano(jogador && jogador.reserva); });
    if (titulares.length !== quantidadeEsperada || jogadores.length > 100) {
      throw Object.assign(new Error('Cadastre exatamente ' + quantidadeEsperada + ' jogadores titulares. Reservas são opcionais.'), { status: 400 });
    }
    var [equipeResult] = await connection.query(
      'INSERT INTO equipes (nome, cidade, estado, pais, responsavel, email, data_fundacao, modalidade_id, jogo_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [body.nome.trim(), body.cidade.trim(), body.estado.trim(), body.pais.trim(), body.responsavel.trim(), body.email.trim(), dataFundacao, modalidadeId, jogoId]
    );

    for (var i = 0; i < jogadores.length; i += 1) {
      var jogador = jogadores[i] || {};
      var ehReserva = valorBooleano(jogador.reserva);
      if (!textoValido(jogador.nomeCompleto, 160) || !textoValido(jogador.nickname, 100) ||
          !numeroInteiro(jogador.idade, 5, 100) || !textoValido(jogador.pais, 100) ||
          !numeroInteiro(jogador.funcaoId, 1, Number.MAX_SAFE_INTEGER)) {
        throw Object.assign(new Error('Dados inválidos no jogador ' + (i + 1) + '.'), { status: 400 });
      }
      var [funcaoRows] = await connection.query(funcoesQuery, [referenciaId, Number(jogador.funcaoId)]);
      if (funcaoRows.length === 0) throw Object.assign(new Error('A função escolhida não pertence à modalidade.'), { status: 400 });
      var numeroCamisa = jogador.numeroCamisa ? Number(jogador.numeroCamisa) : null;
      var altura = jogador.altura ? Number(jogador.altura) : null;
      if (numeroCamisa !== null && !numeroInteiro(numeroCamisa, 0, 999)) {
        throw Object.assign(new Error('Número de camisa inválido.'), { status: 400 });
      }
      if (altura !== null && (!Number.isFinite(altura) || altura < 0.5 || altura > 3)) {
        throw Object.assign(new Error('Altura inválida.'), { status: 400 });
      }
      var detalhes = jogador.detalhes && typeof jogador.detalhes === 'object' ? JSON.stringify(jogador.detalhes) : null;
      await connection.query(
        'INSERT INTO jogadores (equipe_id, nome_completo, nickname, idade, pais, funcao_id, eh_reserva, numero_camisa, pe_dominante, altura, detalhes_especificos) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [equipeResult.insertId, jogador.nomeCompleto.trim(), jogador.nickname.trim(), Number(jogador.idade), jogador.pais.trim(), Number(jogador.funcaoId), ehReserva, numeroCamisa, jogador.peDominante || null, altura, detalhes]
      );
    }

    await connection.commit();
    res.status(201).json({ id: equipeResult.insertId, mensagem: 'Time cadastrado com sucesso.' });
  } catch (erro) {
    if (connection) await connection.rollback();
    if (erro.status) return res.status(erro.status).json({ erro: erro.message });
    next(erro);
  } finally {
    if (connection) connection.release();
  }
});

module.exports = router;
