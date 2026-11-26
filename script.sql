CREATE DATABASE IF NOT EXISTS P2_linguagem_de_programacao
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE P2_linguagem_de_programacao;

CREATE TABLE IF NOT EXISTS modalidades (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL UNIQUE,
  tipo ENUM('esporte', 'esports') NOT NULL DEFAULT 'esporte',
  quantidade_jogadores INT UNSIGNED NOT NULL,
  origem_usuario BOOLEAN NOT NULL DEFAULT FALSE,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS jogos (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL UNIQUE,
  quantidade_jogadores INT UNSIGNED NOT NULL,
  origem_usuario BOOLEAN NOT NULL DEFAULT FALSE,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS funcoes (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  modalidade_id INT UNSIGNED NULL,
  jogo_id INT UNSIGNED NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_funcoes_modalidade FOREIGN KEY (modalidade_id)
    REFERENCES modalidades(id) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_funcoes_jogo FOREIGN KEY (jogo_id)
    REFERENCES jogos(id) ON UPDATE CASCADE ON DELETE CASCADE,
  UNIQUE KEY uq_funcao_modalidade (modalidade_id, nome),
  UNIQUE KEY uq_funcao_jogo (jogo_id, nome)
);

CREATE TABLE IF NOT EXISTS equipes (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  cidade VARCHAR(100) NOT NULL,
  estado VARCHAR(100) NOT NULL,
  pais VARCHAR(100) NOT NULL,
  responsavel VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  data_fundacao DATE NULL,
  modalidade_id INT UNSIGNED NOT NULL,
  jogo_id INT UNSIGNED NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_equipes_modalidade FOREIGN KEY (modalidade_id)
    REFERENCES modalidades(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_equipes_jogo FOREIGN KEY (jogo_id)
    REFERENCES jogos(id) ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS jogadores (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  equipe_id INT UNSIGNED NOT NULL,
  nome_completo VARCHAR(160) NOT NULL,
  nickname VARCHAR(100) NOT NULL,
  idade TINYINT UNSIGNED NOT NULL,
  pais VARCHAR(100) NOT NULL,
  funcao_id INT UNSIGNED NOT NULL,
  eh_reserva BOOLEAN NOT NULL DEFAULT FALSE,
  numero_camisa SMALLINT UNSIGNED NULL,
  pe_dominante VARCHAR(20) NULL,
  altura DECIMAL(4,2) NULL,
  detalhes_especificos TEXT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_jogadores_equipe FOREIGN KEY (equipe_id)
    REFERENCES equipes(id) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_jogadores_funcao FOREIGN KEY (funcao_id)
    REFERENCES funcoes(id) ON UPDATE CASCADE ON DELETE RESTRICT
);

INSERT IGNORE INTO modalidades (nome, tipo, quantidade_jogadores) VALUES
  ('Futebol', 'esporte', 11),
  ('Futsal', 'esporte', 5),
  ('Basquete', 'esporte', 5),
  ('Vôlei', 'esporte', 6),
  ('Handebol', 'esporte', 7),
  ('Rugby', 'esporte', 15),
  ('Tênis', 'esporte', 1),
  ('E-sports', 'esports', 5);

INSERT IGNORE INTO jogos (nome, quantidade_jogadores) VALUES
  ('League of Legends', 5),
  ('Valorant', 5),
  ('Counter-Strike 2', 5),
  ('Dota 2', 5),
  ('Free Fire', 4),
  ('Rainbow Six Siege', 5);

INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Goleiro', id FROM modalidades WHERE nome = 'Futebol';
INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Zagueiro', id FROM modalidades WHERE nome = 'Futebol';
INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Lateral', id FROM modalidades WHERE nome = 'Futebol';
INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Volante', id FROM modalidades WHERE nome = 'Futebol';
INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Meio-campista', id FROM modalidades WHERE nome = 'Futebol';
INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Ponta', id FROM modalidades WHERE nome = 'Futebol';
INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Centroavante', id FROM modalidades WHERE nome = 'Futebol';

INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Goleiro', id FROM modalidades WHERE nome = 'Futsal';
INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Fixo', id FROM modalidades WHERE nome = 'Futsal';
INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Ala', id FROM modalidades WHERE nome = 'Futsal';
INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Pivô', id FROM modalidades WHERE nome = 'Futsal';

INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Armador', id FROM modalidades WHERE nome = 'Basquete';
INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Ala-armador', id FROM modalidades WHERE nome = 'Basquete';
INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Ala', id FROM modalidades WHERE nome = 'Basquete';
INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Ala-pivô', id FROM modalidades WHERE nome = 'Basquete';
INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Pivô', id FROM modalidades WHERE nome = 'Basquete';

INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Levantador', id FROM modalidades WHERE nome = 'Vôlei';
INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Ponteiro', id FROM modalidades WHERE nome = 'Vôlei';
INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Central', id FROM modalidades WHERE nome = 'Vôlei';
INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Oposto', id FROM modalidades WHERE nome = 'Vôlei';
INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Líbero', id FROM modalidades WHERE nome = 'Vôlei';

INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Armador', id FROM modalidades WHERE nome = 'Handebol';
INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Ponta', id FROM modalidades WHERE nome = 'Handebol';
INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Pivô', id FROM modalidades WHERE nome = 'Handebol';
INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Goleiro', id FROM modalidades WHERE nome = 'Handebol';

INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Avançado', id FROM modalidades WHERE nome = 'Rugby';
INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Meio', id FROM modalidades WHERE nome = 'Rugby';
INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Defesa', id FROM modalidades WHERE nome = 'Rugby';

INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Simples', id FROM modalidades WHERE nome = 'Tênis';
INSERT IGNORE INTO funcoes (nome, modalidade_id)
SELECT 'Duplas', id FROM modalidades WHERE nome = 'Tênis';

INSERT IGNORE INTO funcoes (nome, jogo_id)
SELECT 'Top laner', id FROM jogos WHERE nome = 'League of Legends';
INSERT IGNORE INTO funcoes (nome, jogo_id)
SELECT 'Jungler', id FROM jogos WHERE nome = 'League of Legends';
INSERT IGNORE INTO funcoes (nome, jogo_id)
SELECT 'Mid laner', id FROM jogos WHERE nome = 'League of Legends';
INSERT IGNORE INTO funcoes (nome, jogo_id)
SELECT 'Atirador', id FROM jogos WHERE nome = 'League of Legends';
INSERT IGNORE INTO funcoes (nome, jogo_id)
SELECT 'Suporte', id FROM jogos WHERE nome = 'League of Legends';

INSERT IGNORE INTO funcoes (nome, jogo_id)
SELECT 'Duelista', id FROM jogos WHERE nome = 'Valorant';
INSERT IGNORE INTO funcoes (nome, jogo_id)
SELECT 'Controlador', id FROM jogos WHERE nome = 'Valorant';
INSERT IGNORE INTO funcoes (nome, jogo_id)
SELECT 'Iniciador', id FROM jogos WHERE nome = 'Valorant';
INSERT IGNORE INTO funcoes (nome, jogo_id)
SELECT 'Sentinela', id FROM jogos WHERE nome = 'Valorant';

INSERT IGNORE INTO funcoes (nome, jogo_id)
SELECT 'Rifler', id FROM jogos WHERE nome = 'Counter-Strike 2';
INSERT IGNORE INTO funcoes (nome, jogo_id)
SELECT 'AWPer', id FROM jogos WHERE nome = 'Counter-Strike 2';
INSERT IGNORE INTO funcoes (nome, jogo_id)
SELECT 'Entry fragger', id FROM jogos WHERE nome = 'Counter-Strike 2';
INSERT IGNORE INTO funcoes (nome, jogo_id)
SELECT 'Suporte', id FROM jogos WHERE nome = 'Counter-Strike 2';

INSERT IGNORE INTO funcoes (nome, jogo_id)
SELECT 'Carry', id FROM jogos WHERE nome = 'Dota 2';
INSERT IGNORE INTO funcoes (nome, jogo_id)
SELECT 'Mid', id FROM jogos WHERE nome = 'Dota 2';
INSERT IGNORE INTO funcoes (nome, jogo_id)
SELECT 'Offlane', id FROM jogos WHERE nome = 'Dota 2';
INSERT IGNORE INTO funcoes (nome, jogo_id)
SELECT 'Suporte', id FROM jogos WHERE nome = 'Dota 2';

INSERT IGNORE INTO funcoes (nome, jogo_id)
SELECT 'Rusher', id FROM jogos WHERE nome = 'Free Fire';
INSERT IGNORE INTO funcoes (nome, jogo_id)
SELECT 'Suporte', id FROM jogos WHERE nome = 'Free Fire';

INSERT IGNORE INTO funcoes (nome, jogo_id)
SELECT 'Entry', id FROM jogos WHERE nome = 'Rainbow Six Siege';
INSERT IGNORE INTO funcoes (nome, jogo_id)
SELECT 'Suporte', id FROM jogos WHERE nome = 'Rainbow Six Siege';
INSERT IGNORE INTO funcoes (nome, jogo_id)
SELECT 'Flex', id FROM jogos WHERE nome = 'Rainbow Six Siege';
