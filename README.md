# TeamHub

Sistema de cadastro e gerenciamento de equipes esportivas e de e-sports.

## Sobre o projeto

O TeamHub é uma aplicação web desenvolvida como projeto acadêmico da disciplina de Linguagem de Programação I. Seu objetivo é permitir o cadastro, a organização e o gerenciamento de equipes esportivas e de e-sports, facilitando o registro de modalidades, jogos, funções e jogadores.

## Tecnologias utilizadas

- Node.js – ambiente de execução JavaScript.
- Express – framework para desenvolvimento do servidor e gerenciamento de rotas.
- EJS – mecanismo de templates para geração de páginas dinâmicas.
- HTML5 – estrutura das páginas.
- CSS3 – estilização e layout.
- JavaScript – funcionalidades e interações do sistema.
- MySQL – banco de dados relacional.
- mysql2 – conexão entre a aplicação Node.js e o MySQL.

## Funcionalidades

- Página inicial de apresentação do sistema.
- Cadastro de modalidades esportivas.
- Cadastro e seleção de jogos.
- Cadastro de funções e posições dos jogadores.
- Cadastro de equipes e seus respectivos jogadores.
- Campos específicos de acordo com a modalidade escolhida.
- Listagem das equipes cadastradas.
- Visualização dos jogadores vinculados a cada equipe.
- Edição e exclusão de equipes e jogadores.
- Validação de dados no navegador e no servidor.

## Estrutura do banco de dados

O projeto utiliza o banco de dados P2_linguagem_de_programacao, composto pelas seguintes tabelas:

- modalidades: armazena as modalidades esportivas.
- jogos: armazena os jogos disponíveis.
- funcoes: armazena as funções e posições dos jogadores.
- equipes: armazena os dados das equipes cadastradas.
- jogadores: armazena os jogadores vinculados às equipes.

O arquivo script.sql contém os comandos para criação do banco de dados, das tabelas, dos relacionamentos e dos registros iniciais.

## Como executar o projeto

### 1. Pré-requisitos

Antes de executar o projeto, é necessário ter instalado:

- Node.js
- MySQL Server
- Git

### 2. Clonar o repositório

Execute o comando: git clone https://github.com/anthonysouza-dev/P2_linguagem_de_programacao.git

Entre na pasta do projeto: cd P2_linguagem_de_programacao

### 3. Instalar as dependências

Execute: npm install

### 4. Configurar o banco de dados

Abra o MySQL Workbench ou outro cliente MySQL e execute o conteúdo do arquivo script.sql.

Esse procedimento criará o banco de dados e as tabelas necessárias para o funcionamento da aplicação.

### 5. Configurar as variáveis de ambiente

Crie um arquivo chamado .env na raiz do projeto, utilizando o .env.example como referência.

Preencha as configurações de conexão com o MySQL de acordo com seu ambiente local.

Importante: o arquivo .env contém informações de configuração privadas e não deve ser enviado ao GitHub.

### 6. Iniciar a aplicação

Execute: npm start

Após iniciar o servidor, acesse: http://localhost:3000

## Rotas principais

- /PaginaInicial – página inicial do sistema.
- /Cadastro – página de cadastro de equipes e jogadores.
- /Equipes – página de visualização e gerenciamento das equipes.

## Integrantes

- Anthony Gabriel de Souza

## Informações acadêmicas

Disciplina: Linguagem de Programação I

Curso: Bacharelado em Ciência da Computação

Professor: Prof. Me. Leandro Luis Pauro

Instituição: Faculdades Integradas de Bauru (FIB)

---

Projeto desenvolvido para fins acadêmicos.
