-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Tempo de geração: 30/11/2026 às 03:20
-- Versão do servidor: 10.11.19-MariaDB
-- Versão do PHP: 8.5.13

CREATE DATABASE IF NOT EXISTS `bdasuperteam`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE `bdasuperteam`;

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Banco de dados: `bdasuperteam`
--

-- --------------------------------------------------------

--
-- Estrutura para tabela `artigo_blog`
--

CREATE TABLE `artigo_blog` (
  `id_artigo` int(11) NOT NULL,
  `id_autor_adm` int(11) NOT NULL,
  `id_categoria` int(11) NOT NULL,
  `titulo` varchar(200) NOT NULL,
  `slug` varchar(220) NOT NULL,
  `resumo` varchar(500) NOT NULL,
  `conteudo` longtext NOT NULL,
  `midia_chave` varchar(500) DEFAULT NULL,
  `status` enum('RASCUNHO','PUBLICADO','ARQUIVADO') NOT NULL DEFAULT 'RASCUNHO',
  `data_criacao` datetime NOT NULL DEFAULT current_timestamp(),
  `data_publicacao` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `artigo_blog`
--


-- --------------------------------------------------------

--
-- Estrutura para tabela `artigo_salvo`
--

CREATE TABLE `artigo_salvo` (
  `id_artigo` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `data_salvo` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estrutura para tabela `candidatura`
--

CREATE TABLE `candidatura` (
  `id_candidatura` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `protocolo` varchar(24) NOT NULL,
  `status` enum('SUBMETIDA','EM_ANALISE','ENCAMINHADA','APROVADA','REPROVADA') NOT NULL DEFAULT 'SUBMETIDA',
  `motivo_decisao` varchar(1000) DEFAULT NULL,
  `id_admin_revisor` int(11) DEFAULT NULL,
  `data_envio` datetime NOT NULL DEFAULT current_timestamp(),
  `data_decisao` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `candidatura`
--


-- --------------------------------------------------------

--
-- Estrutura para tabela `categoria`
--

CREATE TABLE `categoria` (
  `id_categoria` int(11) NOT NULL,
  `escopo` enum('ARTIGO','DISCUSSAO','EVENTO') NOT NULL,
  `nome` varchar(80) NOT NULL,
  `data_criacao` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `categoria`
--

INSERT INTO `categoria` (`id_categoria`, `escopo`, `nome`, `data_criacao`) VALUES
(1, 'ARTIGO', 'Acessibilidade', '2026-11-29 23:00:15'),
(2, 'ARTIGO', 'Autoconhecimento', '2026-11-29 23:00:15'),
(3, 'ARTIGO', 'Comunidade', '2026-11-29 23:00:15'),
(4, 'ARTIGO', 'Vida adulta', '2026-11-29 23:00:15'),
(5, 'DISCUSSAO', 'Encontros Presenciais', '2026-11-29 23:00:15'),
(6, 'DISCUSSAO', 'Hiperfocos', '2026-11-29 23:00:15'),
(7, 'DISCUSSAO', 'Mercado de Trabalho', '2026-11-29 23:00:15'),
(8, 'DISCUSSAO', 'Relacionamentos', '2026-11-29 23:00:15'),
(9, 'DISCUSSAO', 'Sensibilidade Sensorial', '2026-11-29 23:00:15'),
(10, 'EVENTO', 'Encontros', '2026-11-29 23:00:15');

-- --------------------------------------------------------

--
-- Estrutura para tabela `comentario_blog`
--

CREATE TABLE `comentario_blog` (
  `id_comentario` int(11) NOT NULL,
  `id_artigo` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `id_comentario_pai` int(11) DEFAULT NULL,
  `conteudo` text NOT NULL,
  `is_resposta_oficial` tinyint(1) NOT NULL DEFAULT 0,
  `oculto` tinyint(1) NOT NULL DEFAULT 0,
  `data_criacao` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `comentario_blog`
--


-- --------------------------------------------------------

--
-- Estrutura para tabela `conversa`
--

CREATE TABLE `conversa` (
  `id_conversa` int(11) NOT NULL,
  `id_usuario_1` int(11) NOT NULL,
  `id_usuario_2` int(11) NOT NULL,
  `data_criacao` datetime NOT NULL DEFAULT current_timestamp(),
  `status_solicitacao` enum('PENDENTE','ACEITA','RECUSADA') NOT NULL DEFAULT 'ACEITA',
  `id_solicitante` int(11) DEFAULT NULL,
  `id_destinatario` int(11) DEFAULT NULL,
  `data_solicitacao` datetime DEFAULT NULL,
  `data_resposta` datetime DEFAULT NULL,
  `data_leitura` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `conversa`
--


-- --------------------------------------------------------

--
-- Estrutura para tabela `denuncia`
--

CREATE TABLE `denuncia` (
  `id_denuncia` int(11) NOT NULL,
  `id_denunciante` int(11) NOT NULL,
  `tipo_alvo` enum('ARTIGO','COMENTARIO_BLOG','DISCUSSAO','RESPOSTA_FORUM','MENSAGEM','USUARIO') NOT NULL,
  `id_alvo` int(11) NOT NULL,
  `motivo` varchar(120) NOT NULL,
  `descricao` text DEFAULT NULL,
  `status` enum('ABERTA','PROCEDENTE','DESCARTADA') NOT NULL DEFAULT 'ABERTA',
  `id_admin_moderador` int(11) DEFAULT NULL,
  `data_denuncia` datetime NOT NULL DEFAULT current_timestamp(),
  `data_resolucao` datetime DEFAULT NULL,
  `evidencia_chave` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `denuncia`
--


-- --------------------------------------------------------

--
-- Estrutura para tabela `discussao_forum`
--

CREATE TABLE `discussao_forum` (
  `id_discussao` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `id_categoria` int(11) NOT NULL,
  `titulo` varchar(200) NOT NULL,
  `conteudo` longtext NOT NULL,
  `status` enum('ATIVA','FECHADA','OCULTA') NOT NULL DEFAULT 'ATIVA',
  `data_criacao` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `discussao_forum`
--


-- --------------------------------------------------------

--
-- Estrutura para tabela `fila_tarefa`
--

CREATE TABLE `fila_tarefa` (
  `id_tarefa` bigint(20) NOT NULL,
  `tipo` enum('ENVIAR_EMAIL','EXCLUIR_ARQUIVO') NOT NULL,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`payload`)),
  `tentativas` tinyint(3) UNSIGNED NOT NULL DEFAULT 0,
  `proxima_tentativa` datetime NOT NULL DEFAULT current_timestamp(),
  `ultimo_erro` varchar(500) DEFAULT NULL,
  `data_criacao` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estrutura para tabela `inscricao_evento`
--

CREATE TABLE `inscricao_evento` (
  `id_inscricao` int(11) NOT NULL,
  `id_evento` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `status` enum('PENDENTE','CONFIRMADA','RECUSADA','LISTA_ESPERA','CANCELADA') NOT NULL DEFAULT 'CONFIRMADA',
  `data_inscricao` datetime NOT NULL DEFAULT current_timestamp(),
  `data_leitura` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `inscricao_evento`
--


-- --------------------------------------------------------

--
-- Estrutura para tabela `laudo_comprobatorio`
--

CREATE TABLE `laudo_comprobatorio` (
  `id_laudo` int(11) NOT NULL,
  `id_candidatura` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `nome_arquivo` varchar(255) NOT NULL,
  `chave_armazenamento` varchar(500) NOT NULL,
  `tipo_mime` enum('application/pdf','image/jpeg','image/png') NOT NULL,
  `consentimento_lgpd` tinyint(1) NOT NULL,
  `data_envio` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estrutura para tabela `mensagem_direta`
--

CREATE TABLE `mensagem_direta` (
  `id_mensagem` int(11) NOT NULL,
  `id_conversa` int(11) NOT NULL,
  `id_remetente` int(11) NOT NULL,
  `conteudo` text NOT NULL,
  `lida` tinyint(1) NOT NULL DEFAULT 0,
  `oculta` tinyint(1) NOT NULL DEFAULT 0,
  `data_envio` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `mensagem_direta`
--


-- --------------------------------------------------------

--
-- Estrutura para tabela `notificacao`
--

CREATE TABLE `notificacao` (
  `id_notificacao` bigint(20) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `tipo` enum('EVENTO','CANDIDATURA','MODERACAO','SISTEMA') NOT NULL DEFAULT 'EVENTO',
  `id_evento` int(11) DEFAULT NULL,
  `mensagem` varchar(300) NOT NULL,
  `data_criacao` datetime NOT NULL DEFAULT current_timestamp(),
  `data_leitura` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `notificacao`
--


-- --------------------------------------------------------

--
-- Estrutura para tabela `notificacao_conversa`
--

CREATE TABLE `notificacao_conversa` (
  `id_notificacao_conversa` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `id_conversa` int(11) NOT NULL,
  `id_respondente` int(11) NOT NULL,
  `decisao` enum('ACEITA','RECUSADA') NOT NULL,
  `data_criacao` datetime NOT NULL DEFAULT current_timestamp(),
  `data_leitura` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `notificacao_conversa`
--


-- --------------------------------------------------------

--
-- Estrutura para tabela `notificacao_denuncia`
--

CREATE TABLE `notificacao_denuncia` (
  `id_notificacao_denuncia` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `id_denuncia` int(11) NOT NULL,
  `mensagem` text NOT NULL,
  `data_criacao` datetime NOT NULL DEFAULT current_timestamp(),
  `data_leitura` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `notificacao_denuncia`
--


-- --------------------------------------------------------

--
-- Estrutura para tabela `palestra_evento`
--

CREATE TABLE `palestra_evento` (
  `id_evento` int(11) NOT NULL,
  `titulo` varchar(200) NOT NULL,
  `id_categoria` int(11) DEFAULT NULL,
  `descricao` text NOT NULL,
  `modalidade` enum('PRESENCIAL','ONLINE','HIBRIDO') NOT NULL DEFAULT 'ONLINE',
  `requer_aprovacao` tinyint(1) NOT NULL DEFAULT 0,
  `data_hora` datetime NOT NULL,
  `capacidade_maxima` int(11) DEFAULT NULL,
  `local_nome` varchar(255) DEFAULT NULL,
  `cep` char(8) DEFAULT NULL,
  `logradouro` varchar(150) DEFAULT NULL,
  `numero` varchar(20) DEFAULT NULL,
  `complemento` varchar(80) DEFAULT NULL,
  `bairro` varchar(100) DEFAULT NULL,
  `cidade` varchar(100) DEFAULT NULL,
  `uf` char(2) DEFAULT NULL,
  `link_acesso_gravacao` varchar(500) DEFAULT NULL,
  `status` enum('AGENDADO','REALIZADO','CANCELADO') NOT NULL DEFAULT 'AGENDADO'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `palestra_evento`
--


-- --------------------------------------------------------

--
-- Estrutura para tabela `perfil_membro`
--

CREATE TABLE `perfil_membro` (
  `id_usuario` int(11) NOT NULL,
  `biografia` text DEFAULT NULL,
  `faixa_etaria` enum('16-17','18-24','25-34','35-44','45-59','60+') NOT NULL,
  `cidade` varchar(100) NOT NULL,
  `uf` char(2) NOT NULL,
  `telefone` varchar(20) DEFAULT NULL,
  `estado_relacionamento` enum('SOLTEIRO','NAMORANDO','CASADO','UNIAO_ESTAVEL','NAO_INFORMADO') NOT NULL DEFAULT 'NAO_INFORMADO',
  `nivel_suporte` enum('NIVEL_1','NIVEL_2','NIVEL_3','NAO_INFORMADO') NOT NULL DEFAULT 'NAO_INFORMADO',
  `interesses` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`interesses`)),
  `visibilidade` enum('PRIVADO','APENAS_MEMBROS','PUBLICO') NOT NULL DEFAULT 'APENAS_MEMBROS',
  `foto_perfil_chave` varchar(255) DEFAULT NULL,
  `data_atualizacao` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `perfil_membro`
--

INSERT INTO `perfil_membro` (`id_usuario`, `biografia`, `faixa_etaria`, `cidade`, `uf`, `telefone`, `estado_relacionamento`, `nivel_suporte`, `interesses`, `visibilidade`, `foto_perfil_chave`, `data_atualizacao`) VALUES
(1, 'Conta administrativa e moderação da comunidade.', '25-34', 'Presidente Prudente', 'SP', '18999990001', 'NAO_INFORMADO', 'NAO_INFORMADO', '[\"Gestão de Comunidade\", \"Acessibilidade\"]', 'APENAS_MEMBROS', NULL, '2026-11-29 20:20:13'),
(2, 'Desenvolvedor, apaixonado por jogos de estratégia e tecnologia.', '18-24', 'Presidente Prudente', 'SP', '18999990002', 'SOLTEIRO', 'NIVEL_1', '[\"Programação\", \"Jogos\", \"Música\"]', 'APENAS_MEMBROS', NULL, '2026-11-29 20:20:13'),
(3, 'Ilustradora digital, leitora assídua e interessada em troca de experiências.', '25-34', 'São Paulo', 'SP', '11999990003', 'NAMORANDO', 'NIVEL_1', '[\"Arte\", \"Leitura\", \"Cinema\"]', 'PUBLICO', NULL, '2026-11-29 20:20:13');

-- --------------------------------------------------------

--
-- Estrutura para tabela `reacao`
--

CREATE TABLE `reacao` (
  `tipo_alvo` enum('ARTIGO','COMENTARIO_BLOG','RESPOSTA_FORUM') NOT NULL,
  `id_alvo` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `tipo_reacao` enum('LIKE','SUPPORT') NOT NULL DEFAULT 'LIKE',
  `data_reacao` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `reacao`
--


-- --------------------------------------------------------

--
-- Estrutura para tabela `reacao_discussao`
--

CREATE TABLE `reacao_discussao` (
  `id_discussao` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `tipo_reacao` enum('LIKE','DISLIKE') NOT NULL,
  `data_reacao` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estrutura para tabela `registro_auditoria`
--

CREATE TABLE `registro_auditoria` (
  `id_auditoria` bigint(20) NOT NULL,
  `id_admin` int(11) DEFAULT NULL,
  `acao` varchar(100) NOT NULL,
  `entidade_afetada` varchar(80) NOT NULL,
  `id_entidade_afetada` int(11) DEFAULT NULL,
  `detalhes` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`detalhes`)),
  `data_hora` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `registro_auditoria`
--


-- --------------------------------------------------------

--
-- Estrutura para tabela `resposta_forum`
--

CREATE TABLE `resposta_forum` (
  `id_resposta` int(11) NOT NULL,
  `id_discussao` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `id_resposta_pai` int(11) DEFAULT NULL,
  `conteudo` text NOT NULL,
  `oculta` tinyint(1) NOT NULL DEFAULT 0,
  `data_criacao` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `resposta_forum`
--


-- --------------------------------------------------------

--
-- Estrutura para tabela `usuario`
--

CREATE TABLE `usuario` (
  `id_usuario` int(11) NOT NULL,
  `nome` varchar(150) NOT NULL,
  `nome_social` varchar(150) DEFAULT NULL,
  `email` varchar(180) NOT NULL,
  `senha_hash` varchar(255) NOT NULL,
  `papel` enum('CANDIDATO','MEMBRO','ADMIN') NOT NULL DEFAULT 'CANDIDATO',
  `status_conta` enum('PENDENTE','ATIVO','SUSPENSO','BANIDO') NOT NULL DEFAULT 'PENDENTE',
  `email_verificado` tinyint(1) NOT NULL DEFAULT 0,
  `token_verificacao` varchar(120) DEFAULT NULL,
  `token_expira_em` datetime DEFAULT NULL,
  `data_criacao` datetime NOT NULL DEFAULT current_timestamp(),
  `data_atualizacao` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `usuario`
--

INSERT INTO `usuario` (`id_usuario`, `nome`, `nome_social`, `email`, `senha_hash`, `papel`, `status_conta`, `email_verificado`, `token_verificacao`, `token_expira_em`, `data_criacao`, `data_atualizacao`) VALUES
(1, 'Administrador SuperTeam', NULL, 'admin@superteam.org.br', 'D*+p4KtZrh#QPB3Y&SUOt9|x6o7l0t8', 'ADMIN', 'ATIVO', 1, NULL, NULL, '2026-11-29 20:20:13', '2026-11-29 20:20:13'),
(2, 'Lucas Andrade', NULL, 'lucas.membro@superteam.org.br', 'scrypt$16384$8$1$517388d68b6d9f3cd628eb9db40799bc$e08f0d7c412c11d85418e8934c3b5b2da6af2a17da71c596ae7283e2746da84e62e6dad24cff87be94a976952690a51d48e98a84a1c7e8f0e1ad792072975821', 'MEMBRO', 'ATIVO', 1, NULL, NULL, '2026-11-29 20:20:13', '2026-11-29 20:20:13'),
(3, 'Mariana Costa', 'Mari Costa', 'mariana.membro@superteam.org.br', 'scrypt$16384$8$1$517388d68b6d9f3cd628eb9db40799bc$e08f0d7c412c11d85418e8934c3b5b2da6af2a17da71c596ae7283e2746da84e62e6dad24cff87be94a976952690a51d48e98a84a1c7e8f0e1ad792072975821', 'MEMBRO', 'ATIVO', 1, NULL, NULL, '2026-11-29 20:20:13', '2026-11-29 20:20:13');

--
-- Índices para tabelas despejadas
--

--
-- Índices de tabela `artigo_blog`
--
ALTER TABLE `artigo_blog`
  ADD PRIMARY KEY (`id_artigo`),
  ADD UNIQUE KEY `uk_artigo_slug` (`slug`),
  ADD KEY `idx_artigo_status_data` (`status`,`data_publicacao`),
  ADD KEY `fk_artigo_autor` (`id_autor_adm`),
  ADD KEY `fk_artigo_categoria` (`id_categoria`);

--
-- Índices de tabela `artigo_salvo`
--
ALTER TABLE `artigo_salvo`
  ADD PRIMARY KEY (`id_artigo`,`id_usuario`),
  ADD KEY `fk_salvo_usuario` (`id_usuario`);

--
-- Índices de tabela `candidatura`
--
ALTER TABLE `candidatura`
  ADD PRIMARY KEY (`id_candidatura`),
  ADD UNIQUE KEY `uk_candidatura_protocolo` (`protocolo`),
  ADD KEY `idx_candidatura_usuario` (`id_usuario`),
  ADD KEY `idx_candidatura_status` (`status`),
  ADD KEY `fk_candidatura_revisor` (`id_admin_revisor`);

--
-- Índices de tabela `categoria`
--
ALTER TABLE `categoria`
  ADD PRIMARY KEY (`id_categoria`),
  ADD UNIQUE KEY `uk_categoria_escopo_nome` (`escopo`,`nome`);

--
-- Índices de tabela `comentario_blog`
--
ALTER TABLE `comentario_blog`
  ADD PRIMARY KEY (`id_comentario`),
  ADD KEY `idx_comentario_artigo` (`id_artigo`,`oculto`),
  ADD KEY `fk_comentario_usuario` (`id_usuario`),
  ADD KEY `fk_comentario_pai` (`id_comentario_pai`);

--
-- Índices de tabela `conversa`
--
ALTER TABLE `conversa`
  ADD PRIMARY KEY (`id_conversa`),
  ADD UNIQUE KEY `uk_conversa_par` (`id_usuario_1`,`id_usuario_2`),
  ADD KEY `fk_conversa_u2` (`id_usuario_2`),
  ADD KEY `fk_conversa_solicitante` (`id_solicitante`),
  ADD KEY `fk_conversa_destinatario` (`id_destinatario`);

--
-- Índices de tabela `denuncia`
--
ALTER TABLE `denuncia`
  ADD PRIMARY KEY (`id_denuncia`),
  ADD KEY `idx_denuncia_status` (`status`),
  ADD KEY `fk_denuncia_denunciante` (`id_denunciante`),
  ADD KEY `fk_denuncia_moderador` (`id_admin_moderador`);

--
-- Índices de tabela `discussao_forum`
--
ALTER TABLE `discussao_forum`
  ADD PRIMARY KEY (`id_discussao`),
  ADD KEY `idx_discussao_status_data` (`status`,`data_criacao`),
  ADD KEY `fk_discussao_usuario` (`id_usuario`),
  ADD KEY `fk_discussao_categoria` (`id_categoria`);

--
-- Índices de tabela `fila_tarefa`
--
ALTER TABLE `fila_tarefa`
  ADD PRIMARY KEY (`id_tarefa`),
  ADD KEY `idx_fila_proxima_tentativa` (`proxima_tentativa`,`tentativas`);

--
-- Índices de tabela `inscricao_evento`
--
ALTER TABLE `inscricao_evento`
  ADD PRIMARY KEY (`id_inscricao`),
  ADD UNIQUE KEY `uk_inscricao_evento_usuario` (`id_evento`,`id_usuario`),
  ADD KEY `fk_inscricao_usuario` (`id_usuario`);

--
-- Índices de tabela `laudo_comprobatorio`
--
ALTER TABLE `laudo_comprobatorio`
  ADD PRIMARY KEY (`id_laudo`),
  ADD UNIQUE KEY `uk_laudo_candidatura` (`id_candidatura`),
  ADD KEY `fk_laudo_usuario` (`id_usuario`);

--
-- Índices de tabela `mensagem_direta`
--
ALTER TABLE `mensagem_direta`
  ADD PRIMARY KEY (`id_mensagem`),
  ADD KEY `idx_mensagem_conversa_data` (`id_conversa`,`data_envio`),
  ADD KEY `fk_mensagem_remetente` (`id_remetente`);

--
-- Índices de tabela `notificacao`
--
ALTER TABLE `notificacao`
  ADD PRIMARY KEY (`id_notificacao`),
  ADD KEY `idx_notificacao_usuario_leitura` (`id_usuario`,`data_leitura`),
  ADD KEY `fk_notificacao_evento` (`id_evento`);

--
-- Índices de tabela `notificacao_conversa`
--
ALTER TABLE `notificacao_conversa`
  ADD PRIMARY KEY (`id_notificacao_conversa`),
  ADD KEY `idx_notificacao_conversa_usuario_leitura` (`id_usuario`,`data_leitura`,`data_criacao`),
  ADD KEY `fk_notificacao_conversa_respondente` (`id_respondente`),
  ADD KEY `fk_notificacao_conversa_conversa` (`id_conversa`);

--
-- Índices de tabela `notificacao_denuncia`
--
ALTER TABLE `notificacao_denuncia`
  ADD PRIMARY KEY (`id_notificacao_denuncia`),
  ADD UNIQUE KEY `uq_notificacao_denuncia_usuario` (`id_denuncia`,`id_usuario`),
  ADD KEY `idx_notificacao_denuncia_usuario_leitura` (`id_usuario`,`data_leitura`,`data_criacao`);

--
-- Índices de tabela `palestra_evento`
--
ALTER TABLE `palestra_evento`
  ADD PRIMARY KEY (`id_evento`),
  ADD KEY `idx_evento_categoria` (`id_categoria`),
  ADD KEY `idx_evento_status_data` (`status`,`data_hora`);

--
-- Índices de tabela `perfil_membro`
--
ALTER TABLE `perfil_membro`
  ADD PRIMARY KEY (`id_usuario`),
  ADD KEY `idx_perfil_localidade` (`uf`,`cidade`);

--
-- Índices de tabela `reacao`
--
ALTER TABLE `reacao`
  ADD PRIMARY KEY (`tipo_alvo`,`id_alvo`,`id_usuario`),
  ADD KEY `fk_reacao_usuario` (`id_usuario`);

--
-- Índices de tabela `reacao_discussao`
--
ALTER TABLE `reacao_discussao`
  ADD PRIMARY KEY (`id_discussao`,`id_usuario`),
  ADD KEY `idx_reacao_discussao_tipo` (`id_discussao`,`tipo_reacao`),
  ADD KEY `fk_reacao_discussao_usuario` (`id_usuario`);

--
-- Índices de tabela `registro_auditoria`
--
ALTER TABLE `registro_auditoria`
  ADD PRIMARY KEY (`id_auditoria`),
  ADD KEY `idx_auditoria_entidade` (`entidade_afetada`,`id_entidade_afetada`),
  ADD KEY `fk_auditoria_admin` (`id_admin`);

--
-- Índices de tabela `resposta_forum`
--
ALTER TABLE `resposta_forum`
  ADD PRIMARY KEY (`id_resposta`),
  ADD KEY `idx_resposta_discussao` (`id_discussao`,`oculta`),
  ADD KEY `fk_resposta_usuario` (`id_usuario`),
  ADD KEY `fk_resposta_pai` (`id_resposta_pai`);

--
-- Índices de tabela `usuario`
--
ALTER TABLE `usuario`
  ADD PRIMARY KEY (`id_usuario`),
  ADD UNIQUE KEY `uk_usuario_email` (`email`),
  ADD KEY `idx_usuario_papel_status` (`papel`,`status_conta`);

--
-- AUTO_INCREMENT para tabelas despejadas
--

--
-- AUTO_INCREMENT de tabela `artigo_blog`
--
ALTER TABLE `artigo_blog`
  MODIFY `id_artigo` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- AUTO_INCREMENT de tabela `candidatura`
--
ALTER TABLE `candidatura`
  MODIFY `id_candidatura` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- AUTO_INCREMENT de tabela `categoria`
--
ALTER TABLE `categoria`
  MODIFY `id_categoria` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT de tabela `comentario_blog`
--
ALTER TABLE `comentario_blog`
  MODIFY `id_comentario` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- AUTO_INCREMENT de tabela `conversa`
--
ALTER TABLE `conversa`
  MODIFY `id_conversa` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de tabela `denuncia`
--
ALTER TABLE `denuncia`
  MODIFY `id_denuncia` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- AUTO_INCREMENT de tabela `discussao_forum`
--
ALTER TABLE `discussao_forum`
  MODIFY `id_discussao` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- AUTO_INCREMENT de tabela `fila_tarefa`
--
ALTER TABLE `fila_tarefa`
  MODIFY `id_tarefa` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- AUTO_INCREMENT de tabela `inscricao_evento`
--
ALTER TABLE `inscricao_evento`
  MODIFY `id_inscricao` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- AUTO_INCREMENT de tabela `laudo_comprobatorio`
--
ALTER TABLE `laudo_comprobatorio`
  MODIFY `id_laudo` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- AUTO_INCREMENT de tabela `mensagem_direta`
--
ALTER TABLE `mensagem_direta`
  MODIFY `id_mensagem` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- AUTO_INCREMENT de tabela `notificacao`
--
ALTER TABLE `notificacao`
  MODIFY `id_notificacao` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- AUTO_INCREMENT de tabela `notificacao_conversa`
--
ALTER TABLE `notificacao_conversa`
  MODIFY `id_notificacao_conversa` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- AUTO_INCREMENT de tabela `notificacao_denuncia`
--
ALTER TABLE `notificacao_denuncia`
  MODIFY `id_notificacao_denuncia` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- AUTO_INCREMENT de tabela `palestra_evento`
--
ALTER TABLE `palestra_evento`
  MODIFY `id_evento` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- AUTO_INCREMENT de tabela `registro_auditoria`
--
ALTER TABLE `registro_auditoria`
  MODIFY `id_auditoria` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- AUTO_INCREMENT de tabela `resposta_forum`
--
ALTER TABLE `resposta_forum`
  MODIFY `id_resposta` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- AUTO_INCREMENT de tabela `usuario`
--
ALTER TABLE `usuario`
  MODIFY `id_usuario` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Restrições para tabelas despejadas
--

--
-- Restrições para tabelas `artigo_blog`
--
ALTER TABLE `artigo_blog`
  ADD CONSTRAINT `fk_artigo_autor` FOREIGN KEY (`id_autor_adm`) REFERENCES `usuario` (`id_usuario`),
  ADD CONSTRAINT `fk_artigo_categoria` FOREIGN KEY (`id_categoria`) REFERENCES `categoria` (`id_categoria`);

--
-- Restrições para tabelas `palestra_evento`
--
ALTER TABLE `palestra_evento`
  ADD CONSTRAINT `fk_evento_categoria` FOREIGN KEY (`id_categoria`) REFERENCES `categoria` (`id_categoria`) ON DELETE SET NULL;

--
-- Restrições para tabelas `artigo_salvo`
--
ALTER TABLE `artigo_salvo`
  ADD CONSTRAINT `fk_salvo_artigo` FOREIGN KEY (`id_artigo`) REFERENCES `artigo_blog` (`id_artigo`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_salvo_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE;

--
-- Restrições para tabelas `candidatura`
--
ALTER TABLE `candidatura`
  ADD CONSTRAINT `fk_candidatura_revisor` FOREIGN KEY (`id_admin_revisor`) REFERENCES `usuario` (`id_usuario`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_candidatura_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE;

--
-- Restrições para tabelas `comentario_blog`
--
ALTER TABLE `comentario_blog`
  ADD CONSTRAINT `fk_comentario_artigo` FOREIGN KEY (`id_artigo`) REFERENCES `artigo_blog` (`id_artigo`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_comentario_pai` FOREIGN KEY (`id_comentario_pai`) REFERENCES `comentario_blog` (`id_comentario`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_comentario_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE;

--
-- Restrições para tabelas `conversa`
--
ALTER TABLE `conversa`
  ADD CONSTRAINT `fk_conversa_destinatario` FOREIGN KEY (`id_destinatario`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_conversa_solicitante` FOREIGN KEY (`id_solicitante`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_conversa_u1` FOREIGN KEY (`id_usuario_1`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_conversa_u2` FOREIGN KEY (`id_usuario_2`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE;

--
-- Restrições para tabelas `denuncia`
--
ALTER TABLE `denuncia`
  ADD CONSTRAINT `fk_denuncia_denunciante` FOREIGN KEY (`id_denunciante`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_denuncia_moderador` FOREIGN KEY (`id_admin_moderador`) REFERENCES `usuario` (`id_usuario`) ON DELETE SET NULL;

--
-- Restrições para tabelas `discussao_forum`
--
ALTER TABLE `discussao_forum`
  ADD CONSTRAINT `fk_discussao_categoria` FOREIGN KEY (`id_categoria`) REFERENCES `categoria` (`id_categoria`),
  ADD CONSTRAINT `fk_discussao_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE;

--
-- Restrições para tabelas `inscricao_evento`
--
ALTER TABLE `inscricao_evento`
  ADD CONSTRAINT `fk_inscricao_evento` FOREIGN KEY (`id_evento`) REFERENCES `palestra_evento` (`id_evento`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_inscricao_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE;

--
-- Restrições para tabelas `laudo_comprobatorio`
--
ALTER TABLE `laudo_comprobatorio`
  ADD CONSTRAINT `fk_laudo_candidatura` FOREIGN KEY (`id_candidatura`) REFERENCES `candidatura` (`id_candidatura`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_laudo_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE;

--
-- Restrições para tabelas `mensagem_direta`
--
ALTER TABLE `mensagem_direta`
  ADD CONSTRAINT `fk_mensagem_conversa` FOREIGN KEY (`id_conversa`) REFERENCES `conversa` (`id_conversa`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_mensagem_remetente` FOREIGN KEY (`id_remetente`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE;

--
-- Restrições para tabelas `notificacao`
--
ALTER TABLE `notificacao`
  ADD CONSTRAINT `fk_notificacao_evento` FOREIGN KEY (`id_evento`) REFERENCES `palestra_evento` (`id_evento`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_notificacao_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE;

--
-- Restrições para tabelas `notificacao_conversa`
--
ALTER TABLE `notificacao_conversa`
  ADD CONSTRAINT `fk_notificacao_conversa_conversa` FOREIGN KEY (`id_conversa`) REFERENCES `conversa` (`id_conversa`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_notificacao_conversa_respondente` FOREIGN KEY (`id_respondente`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_notificacao_conversa_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE;

--
-- Restrições para tabelas `notificacao_denuncia`
--
ALTER TABLE `notificacao_denuncia`
  ADD CONSTRAINT `fk_notificacao_denuncia_denuncia` FOREIGN KEY (`id_denuncia`) REFERENCES `denuncia` (`id_denuncia`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_notificacao_denuncia_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE;

--
-- Restrições para tabelas `perfil_membro`
--
ALTER TABLE `perfil_membro`
  ADD CONSTRAINT `fk_perfil_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE;

--
-- Restrições para tabelas `reacao`
--
ALTER TABLE `reacao`
  ADD CONSTRAINT `fk_reacao_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE;

--
-- Restrições para tabelas `reacao_discussao`
--
ALTER TABLE `reacao_discussao`
  ADD CONSTRAINT `fk_reacao_discussao_publicacao` FOREIGN KEY (`id_discussao`) REFERENCES `discussao_forum` (`id_discussao`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_reacao_discussao_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE;

--
-- Restrições para tabelas `registro_auditoria`
--
ALTER TABLE `registro_auditoria`
  ADD CONSTRAINT `fk_auditoria_admin` FOREIGN KEY (`id_admin`) REFERENCES `usuario` (`id_usuario`) ON DELETE SET NULL;

--
-- Restrições para tabelas `resposta_forum`
--
ALTER TABLE `resposta_forum`
  ADD CONSTRAINT `fk_resposta_discussao` FOREIGN KEY (`id_discussao`) REFERENCES `discussao_forum` (`id_discussao`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_resposta_pai` FOREIGN KEY (`id_resposta_pai`) REFERENCES `resposta_forum` (`id_resposta`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_resposta_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE;

CREATE TABLE `controle_tentativa_login` (
  `email` varchar(180) NOT NULL,
  `tentativas_falhas` tinyint unsigned NOT NULL DEFAULT 0,
  `bloqueada` tinyint(1) NOT NULL DEFAULT 0,
  `atualizado_em` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `token_redefinicao_senha` (
  `id_token` bigint NOT NULL AUTO_INCREMENT,
  `id_usuario` int NOT NULL,
  `hash_token` char(64) NOT NULL,
  `expira_em` datetime NOT NULL,
  `usado_em` datetime DEFAULT NULL,
  `data_criacao` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_token`),
  UNIQUE KEY `uk_token_redefinicao_hash` (`hash_token`),
  KEY `idx_token_redefinicao_usuario` (`id_usuario`),
  CONSTRAINT `fk_token_redefinicao_usuario` FOREIGN KEY (`id_usuario`)
    REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `solicitacao_ajuda` (
  `id_solicitacao` bigint NOT NULL AUTO_INCREMENT,
  `nome` varchar(150) NOT NULL,
  `email` varchar(180) NOT NULL,
  `assunto` varchar(160) NOT NULL,
  `hash_verificacao` char(64) DEFAULT NULL,
  `hash_acesso` char(64) DEFAULT NULL,
  `expira_em` datetime DEFAULT NULL,
  `verificado` tinyint(1) NOT NULL DEFAULT 0,
  `status` enum('ABERTA','FINALIZADA') NOT NULL DEFAULT 'ABERTA',
  `finalizada_em` datetime DEFAULT NULL,
  `email_verificado_em` datetime DEFAULT NULL,
  `data_criacao` datetime NOT NULL DEFAULT current_timestamp(),
  `atualizado_em` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_solicitacao`),
  KEY `idx_solicitacao_ajuda_status_data` (`verificado`,`atualizado_em`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `mensagem_ajuda` (
  `id_mensagem` bigint NOT NULL AUTO_INCREMENT,
  `id_solicitacao` bigint NOT NULL,
  `remetente` enum('USUARIO','ADMIN','SISTEMA') NOT NULL,
  `conteudo` text NOT NULL,
  `data_criacao` datetime NOT NULL DEFAULT current_timestamp(),
  `lida_em` datetime DEFAULT NULL,
  PRIMARY KEY (`id_mensagem`),
  KEY `idx_mensagem_ajuda_solicitacao` (`id_solicitacao`,`id_mensagem`),
  CONSTRAINT `fk_mensagem_ajuda_solicitacao` FOREIGN KEY (`id_solicitacao`)
    REFERENCES `solicitacao_ajuda` (`id_solicitacao`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
