-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Tempo de geração: 30/11/2026 às 03:20
-- Versão do servidor: 10.11.19-MariaDB
-- Versão do PHP: 8.5.13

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

INSERT INTO `artigo_blog` (`id_artigo`, `id_autor_adm`, `id_categoria`, `titulo`, `slug`, `resumo`, `conteudo`, `midia_chave`, `status`, `data_criacao`, `data_publicacao`) VALUES
(1, 1, 1, 'titulo mt foda', 'titulo-mt-foda', 'sdfgjsopdjgf0', 'epwaijfopisdjhi0o´ghsgó9', 'conteudo-2817aac917bb7d066ac084bbeae101f6a48694e24f415f38.png', 'PUBLICADO', '2026-11-29 20:39:43', '2026-11-29 20:41:01'),
(2, 1, 10, 'titulo mt foda o retornoi', 'titulo-mt-foda-o-retornoi', 'sdfglsidh0poagh0phsdg', 'lkdsjjfpioksdfm<img src=\"/api/content-images/conteudo-913a84b968ef524977e105db4a569ba15bcd0effa45b1d00.png\" />ppsdjgpoojdgspog', 'conteudo-c4ef1d84e9a6399c5ff88dc69377de09b7a005c7ae1ded26.png', 'PUBLICADO', '2026-11-29 20:40:53', '2026-11-29 20:40:59'),
(3, 1, 12, 'sexoooooo muito foda', 'sexoooooo-muito-foda', 'sexo gay', '<ul><li>sd<b>as</b>a<i>asf</i></li></ul><ol><li><b><i>asfasf</i><br /><img src=\"/api/content-images/conteudo-aa96d3406abadd31208e9c0845077e5e8d8adecb3f590b7b.png\" /></b></li></ol>', 'conteudo-e6c438ed61f93b648e5052e758a1815ee411c0c90c83c6c6.png', 'RASCUNHO', '2026-11-29 23:04:40', NULL),
(4, 1, 12, 'sexoooooo muito foda', 'sexoooooo-muito-foda-c59fc6', 'sexo gay', '<ul><li>sd<b>as</b>a<i>asf</i></li></ul><ol><li><b><i>asfasf</i><br /><img src=\"/api/content-images/conteudo-aa96d3406abadd31208e9c0845077e5e8d8adecb3f590b7b.png\" /></b></li></ol>', 'conteudo-e6c438ed61f93b648e5052e758a1815ee411c0c90c83c6c6.png', 'PUBLICADO', '2026-11-29 23:04:49', '2026-11-29 23:04:59');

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

INSERT INTO `candidatura` (`id_candidatura`, `id_usuario`, `protocolo`, `status`, `motivo_decisao`, `id_admin_revisor`, `data_envio`, `data_decisao`) VALUES
(2, 5, 'ST-254AA4CD70BE', 'APROVADA', 'vc é foda', 1, '2026-11-29 20:42:03', '2026-11-29 20:42:40'),
(3, 6, 'ST-D476600A39F4', 'APROVADA', 'tu é mt foda', 1, '2026-11-29 23:01:23', '2026-11-29 23:06:44'),
(4, 7, 'ST-99F771CE58C9', 'APROVADA', 'tu é pika', 1, '2026-11-29 23:11:15', '2026-11-29 23:15:11');

-- --------------------------------------------------------

--
-- Estrutura para tabela `categoria`
--

CREATE TABLE `categoria` (
  `id_categoria` int(11) NOT NULL,
  `escopo` enum('ARTIGO','DISCUSSAO') NOT NULL,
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
(10, 'ARTIGO', 'categoria mt foda', '2026-11-29 20:39:50'),
(11, 'DISCUSSAO', 'asj9oifhja', '2026-11-29 21:19:21'),
(12, 'ARTIGO', 'categoria muito foda', '2026-11-29 23:03:11');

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

INSERT INTO `comentario_blog` (`id_comentario`, `id_artigo`, `id_usuario`, `id_comentario_pai`, `conteudo`, `is_resposta_oficial`, `oculto`, `data_criacao`) VALUES
(1, 2, 5, NULL, 'lindo', 0, 1, '2026-11-29 20:43:18'),
(2, 2, 5, 1, 'vdd mt lindo<img src=\"/api/content-images/conteudo-059583c20721cc44e0cb23452fa6337aa2f0b86b84ab7db3.png\" />', 0, 1, '2026-11-29 20:43:37'),
(3, 4, 6, NULL, 'foda para krlh', 0, 0, '2026-11-29 23:07:53'),
(4, 4, 6, 3, 'a', 0, 0, '2026-11-29 23:07:59');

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
  `data_resposta` datetime DEFAULT NULL
) ;

--
-- Despejando dados para a tabela `conversa`
--

INSERT INTO `conversa` (`id_conversa`, `id_usuario_1`, `id_usuario_2`, `data_criacao`, `status_solicitacao`, `id_solicitante`, `id_destinatario`, `data_solicitacao`, `data_resposta`) VALUES
(1, 2, 5, '2026-11-29 20:44:16', 'ACEITA', NULL, NULL, NULL, NULL),
(2, 3, 5, '2026-11-29 20:45:54', 'ACEITA', NULL, NULL, NULL, NULL),
(3, 2, 3, '2026-11-29 21:35:54', 'RECUSADA', 2, 3, '2026-11-29 21:35:54', '2026-11-29 21:36:12'),
(4, 3, 6, '2026-11-29 23:08:12', 'ACEITA', 6, 3, '2026-11-29 23:08:12', '2026-11-29 23:09:02');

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
  `data_resolucao` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `denuncia`
--

INSERT INTO `denuncia` (`id_denuncia`, `id_denunciante`, `tipo_alvo`, `id_alvo`, `motivo`, `descricao`, `status`, `id_admin_moderador`, `data_denuncia`, `data_resolucao`) VALUES
(1, 5, 'COMENTARIO_BLOG', 2, 'Conteúdo ofensivo', 'mt ofensivo', 'PROCEDENTE', 1, '2026-11-29 20:51:57', '2026-11-29 20:53:25'),
(2, 2, 'COMENTARIO_BLOG', 1, 'Conteúdo ofensivo', 'mt ofensivo', 'PROCEDENTE', 1, '2026-11-29 21:34:56', '2026-11-29 21:37:11');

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

INSERT INTO `discussao_forum` (`id_discussao`, `id_usuario`, `id_categoria`, `titulo`, `conteudo`, `status`, `data_criacao`) VALUES
(1, 5, 11, 'psdkjngiop´shjdiog', 'tdfjpkdjm0újhg089d<img src=\"/api/content-images/conteudo-7277c361bc1c8a4d9226cef30b6ce1f896d3c16bc0e8de6b.png\" />asfkjnasokf', 'ATIVA', '2026-11-29 21:19:39');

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
  `data_inscricao` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `inscricao_evento`
--

INSERT INTO `inscricao_evento` (`id_inscricao`, `id_evento`, `id_usuario`, `status`, `data_inscricao`) VALUES
(1, 1, 5, 'CONFIRMADA', '2026-11-29 20:43:44'),
(2, 1, 3, 'LISTA_ESPERA', '2026-11-29 20:45:24'),
(3, 1, 6, 'CONFIRMADA', '2026-11-29 23:07:23');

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

INSERT INTO `mensagem_direta` (`id_mensagem`, `id_conversa`, `id_remetente`, `conteudo`, `lida`, `oculta`, `data_envio`) VALUES
(1, 1, 5, 'oiiiiii', 0, 0, '2026-11-29 20:44:22'),
(2, 2, 3, 'oiiiiiiiiiiiiiiiii', 0, 0, '2026-11-29 20:45:59'),
(3, 2, 5, 'oiiiiiiiiiiiiiiiiiiiiiiiiiii', 0, 0, '2026-11-29 20:48:26'),
(4, 4, 3, 'oiiiiii', 0, 0, '2026-11-29 23:09:11');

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

INSERT INTO `notificacao` (`id_notificacao`, `id_usuario`, `tipo`, `id_evento`, `mensagem`, `data_criacao`, `data_leitura`) VALUES
(1, 2, 'EVENTO', 1, 'Novo evento: fsdgdsfhgdfh', '2026-11-29 20:38:17', '2026-11-29 21:23:50'),
(2, 3, 'EVENTO', 1, 'Novo evento: fsdgdsfhgdfh', '2026-11-29 20:38:17', '2026-11-29 20:45:22'),
(4, 2, 'EVENTO', 2, 'Novo evento: oskdnh9oihjs0i9gdf', '2026-11-29 20:39:02', '2026-11-29 21:23:50'),
(5, 3, 'EVENTO', 2, 'Novo evento: oskdnh9oihjs0i9gdf', '2026-11-29 20:39:02', '2026-11-29 20:45:22'),
(7, 5, 'EVENTO', 1, 'Novo evento: fsdgdsfhgdfh', '2026-11-29 20:43:04', '2026-11-29 20:43:39'),
(8, 2, 'EVENTO', 3, 'Novo evento: eventossss', '2026-11-29 23:05:56', NULL),
(9, 3, 'EVENTO', 3, 'Novo evento: eventossss', '2026-11-29 23:05:56', '2026-11-29 23:09:05'),
(10, 5, 'EVENTO', 3, 'Novo evento: eventossss', '2026-11-29 23:05:56', NULL),
(11, 6, 'EVENTO', 1, 'Novo evento: fsdgdsfhgdfh', '2026-11-29 23:07:14', '2026-11-29 23:07:22');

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

INSERT INTO `notificacao_conversa` (`id_notificacao_conversa`, `id_usuario`, `id_conversa`, `id_respondente`, `decisao`, `data_criacao`, `data_leitura`) VALUES
(1, 2, 3, 3, 'RECUSADA', '2026-11-29 21:36:12', '2026-11-29 21:36:32'),
(2, 6, 4, 3, 'ACEITA', '2026-11-29 23:09:02', NULL);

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

INSERT INTO `notificacao_denuncia` (`id_notificacao_denuncia`, `id_usuario`, `id_denuncia`, `mensagem`, `data_criacao`, `data_leitura`) VALUES
(1, 2, 2, 'Sua denúncia #2 sobre Comentário em \"titulo mt foda o retornoi\" foi analisada.\nResultado: O conteúdo foi retirado da visualização da comunidade; o registro foi preservado para auditoria.\nMotivo informado: Conteúdo ofensivo\nDetalhes que você enviou: mt ofensivo\nTrecho relacionado: lindo', '2026-11-29 21:37:11', NULL),
(2, 5, 2, 'Uma denúncia sobre Comentário em \"titulo mt foda o retornoi\" foi analisada.\nResultado: O conteúdo foi retirado da visualização da comunidade; o registro foi preservado para auditoria.\nMotivo informado: Conteúdo ofensivo\nTrecho relacionado: lindo\nA identidade de quem denunciou é mantida em sigilo.', '2026-11-29 21:37:11', NULL);

-- --------------------------------------------------------

--
-- Estrutura para tabela `palestra_evento`
--

CREATE TABLE `palestra_evento` (
  `id_evento` int(11) NOT NULL,
  `titulo` varchar(200) NOT NULL,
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

INSERT INTO `palestra_evento` (`id_evento`, `titulo`, `descricao`, `modalidade`, `requer_aprovacao`, `data_hora`, `capacidade_maxima`, `local_nome`, `cep`, `logradouro`, `numero`, `complemento`, `bairro`, `cidade`, `uf`, `link_acesso_gravacao`, `status`) VALUES
(1, 'fsdgdsfhgdfh', 'dafhadryhteardopthnm', 'ONLINE', 0, '2026-11-30 20:37:00', NULL, 'sdf\\ghdhda, adthdagh, s\\dg, presidenteprudente - SP, CEP 12345-678', '12345678', 'sdf\\ghdhda', 'adthdagh', 's\\dg', NULL, 'presidenteprudente', 'SP', NULL, 'AGENDADO'),
(2, 'oskdnh9oihjs0i9gdf', 'sdglhns09i´\\hjdg908shdg', 'ONLINE', 0, '2026-11-18 23:41:00', NULL, 'asddwgf, 124, sdg, pp - SP, CEP 12345-678', '12345678', 'asddwgf', '124', 'sdg', NULL, 'pp', 'SP', NULL, 'AGENDADO'),
(3, 'eventossss', 'pa0sdojpoifjspdg', 'ONLINE', 1, '2026-11-17 01:08:00', NULL, 'Online', '', '', '', '', '', '', '', 'http://localhost:5173/admin', 'AGENDADO');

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
(3, 'Ilustradora digital, leitora assídua e interessada em troca de experiências.', '25-34', 'São Paulo', 'SP', '11999990003', 'NAMORANDO', 'NIVEL_1', '[\"Arte\", \"Leitura\", \"Cinema\"]', 'PUBLICO', NULL, '2026-11-29 20:20:13'),
(5, 'apdijfpoisjdg0í', '45-59', 'Presidente Prudente', 'SP', NULL, 'NAO_INFORMADO', 'NIVEL_1', '[\"ads;kjfoisdg\"]', 'PRIVADO', 'perfil-38efd388394463e333846e7299e5f23c6464cc772b215947.png', '2026-11-29 20:44:45'),
(6, NULL, '18-24', 'Presidente Prudente', 'SP', NULL, 'NAO_INFORMADO', 'NIVEL_1', NULL, 'APENAS_MEMBROS', NULL, '2026-11-29 23:01:23'),
(7, NULL, '18-24', 'Brasília', 'DF', NULL, 'NAO_INFORMADO', 'NIVEL_1', NULL, 'APENAS_MEMBROS', NULL, '2026-11-29 23:11:15');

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

INSERT INTO `reacao` (`tipo_alvo`, `id_alvo`, `id_usuario`, `tipo_reacao`, `data_reacao`) VALUES
('ARTIGO', 2, 5, 'LIKE', '2026-11-29 20:43:14'),
('COMENTARIO_BLOG', 3, 6, 'LIKE', '2026-11-29 23:07:55'),
('RESPOSTA_FORUM', 1, 3, 'LIKE', '2026-11-29 21:21:45');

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

INSERT INTO `registro_auditoria` (`id_auditoria`, `id_admin`, `acao`, `entidade_afetada`, `id_entidade_afetada`, `detalhes`, `data_hora`) VALUES
(1, 1, 'CANDIDATURA_REJECTED', 'CANDIDATURA', 4, '{\"protocolo\":\"PROT-2026-0001\",\"justificativa\":\"qaaasdgfsdg\",\"usuarioExcluido\":true,\"laudoEnfileiradoParaExclusao\":false}', '2026-11-29 20:35:49'),
(2, 1, 'EVENTO_CRIADO', 'EVENTO', 1, NULL, '2026-11-29 20:38:17'),
(3, 1, 'EVENTO_CRIADO', 'EVENTO', 2, NULL, '2026-11-29 20:39:02'),
(4, 1, 'ARTIGO_DRAFT', 'ARTIGO', 1, NULL, '2026-11-29 20:39:43'),
(5, 1, 'CATEGORIA_ARTIGO_CRIADA', 'CATEGORIA', NULL, '{\"nome\":\"categoria mt foda\"}', '2026-11-29 20:39:50'),
(6, 1, 'ARTIGO_DRAFT', 'ARTIGO', 2, NULL, '2026-11-29 20:40:53'),
(7, 1, 'ARTIGO_PUBLISHED', 'ARTIGO', 2, NULL, '2026-11-29 20:40:59'),
(8, 1, 'ARTIGO_PUBLISHED', 'ARTIGO', 1, NULL, '2026-11-29 20:41:01'),
(9, NULL, 'CANDIDATURA_CRIADA_PARA_VERIFICACAO', 'CANDIDATURA', 2, '{\"protocolo\":\"ST-254AA4CD70BE\"}', '2026-11-29 20:42:03'),
(10, NULL, 'CANDIDATURA_SUBMETIDA', 'CANDIDATURA', 5, '{\"protocolo\":\"ST-254AA4CD70BE\",\"emailVerificado\":true}', '2026-11-29 20:42:13'),
(11, 1, 'CANDIDATURA_APPROVED', 'CANDIDATURA', 5, '{\"protocolo\":\"ST-254AA4CD70BE\",\"justificativa\":\"vc é foda\",\"usuarioExcluido\":false,\"laudoEnfileiradoParaExclusao\":true}', '2026-11-29 20:42:40'),
(12, 1, 'DENUNCIA_REMOVED', 'COMENTARIO_BLOG', 2, '{\"id_denuncia\":1}', '2026-11-29 20:53:25'),
(13, 1, 'DENUNCIA_REMOVED', 'COMENTARIO_BLOG', 1, '{\"id_denuncia\":2}', '2026-11-29 21:37:11'),
(14, NULL, 'CANDIDATURA_CRIADA_PARA_VERIFICACAO', 'CANDIDATURA', 3, '{\"protocolo\":\"ST-D476600A39F4\"}', '2026-11-29 23:01:23'),
(15, NULL, 'CANDIDATURA_SUBMETIDA', 'CANDIDATURA', 6, '{\"protocolo\":\"ST-D476600A39F4\",\"emailVerificado\":true}', '2026-11-29 23:01:33'),
(16, 1, 'CATEGORIA_ARTIGO_CRIADA', 'CATEGORIA', NULL, '{\"nome\":\"categoria muito foda\"}', '2026-11-29 23:03:11'),
(17, 1, 'ARTIGO_DRAFT', 'ARTIGO', 3, NULL, '2026-11-29 23:04:40'),
(18, 1, 'ARTIGO_DRAFT', 'ARTIGO', 4, NULL, '2026-11-29 23:04:49'),
(19, 1, 'ARTIGO_PUBLISHED', 'ARTIGO', 4, NULL, '2026-11-29 23:04:59'),
(20, 1, 'EVENTO_CRIADO', 'EVENTO', 3, NULL, '2026-11-29 23:05:56'),
(21, 1, 'CANDIDATURA_UNDER_REVIEW', 'CANDIDATURA', 6, NULL, '2026-11-29 23:06:35'),
(22, 1, 'CANDIDATURA_FORWARDED', 'CANDIDATURA', 6, NULL, '2026-11-29 23:06:36'),
(23, 1, 'CANDIDATURA_APPROVED', 'CANDIDATURA', 6, '{\"protocolo\":\"ST-D476600A39F4\",\"justificativa\":\"tu é mt foda\",\"usuarioExcluido\":false,\"laudoEnfileiradoParaExclusao\":true}', '2026-11-29 23:06:44'),
(24, NULL, 'CANDIDATURA_CRIADA_PARA_VERIFICACAO', 'CANDIDATURA', 4, '{\"protocolo\":\"ST-99F771CE58C9\"}', '2026-11-29 23:11:15'),
(25, NULL, 'CANDIDATURA_SUBMETIDA', 'CANDIDATURA', 7, '{\"protocolo\":\"ST-99F771CE58C9\",\"emailVerificado\":true}', '2026-11-29 23:14:10'),
(26, 1, 'CANDIDATURA_UNDER_REVIEW', 'CANDIDATURA', 7, NULL, '2026-11-29 23:14:36'),
(27, 1, 'CANDIDATURA_FORWARDED', 'CANDIDATURA', 7, NULL, '2026-11-29 23:14:48'),
(28, 1, 'CANDIDATURA_UNDER_REVIEW', 'CANDIDATURA', 7, NULL, '2026-11-29 23:14:55'),
(29, 1, 'CANDIDATURA_APPROVED', 'CANDIDATURA', 7, '{\"protocolo\":\"ST-99F771CE58C9\",\"justificativa\":\"tu é pika\",\"usuarioExcluido\":false,\"laudoEnfileiradoParaExclusao\":true}', '2026-11-29 23:15:11');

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

INSERT INTO `resposta_forum` (`id_resposta`, `id_discussao`, `id_usuario`, `id_resposta_pai`, `conteudo`, `oculta`, `data_criacao`) VALUES
(1, 1, 5, NULL, 'srikjnmgpio', 0, '2026-11-29 21:19:51'),
(2, 1, 3, 1, 'mt foda<br />', 0, '2026-11-29 21:21:57');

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
(1, 'Administrador SuperTeam', NULL, 'admin@superteam.org.br', 'scrypt$16384$8$1$517388d68b6d9f3cd628eb9db40799bc$e08f0d7c412c11d85418e8934c3b5b2da6af2a17da71c596ae7283e2746da84e62e6dad24cff87be94a976952690a51d48e98a84a1c7e8f0e1ad792072975821', 'ADMIN', 'ATIVO', 1, NULL, NULL, '2026-11-29 20:20:13', '2026-11-29 20:20:13'),
(2, 'Lucas Andrade', NULL, 'lucas.membro@superteam.org.br', 'scrypt$16384$8$1$517388d68b6d9f3cd628eb9db40799bc$e08f0d7c412c11d85418e8934c3b5b2da6af2a17da71c596ae7283e2746da84e62e6dad24cff87be94a976952690a51d48e98a84a1c7e8f0e1ad792072975821', 'MEMBRO', 'ATIVO', 1, NULL, NULL, '2026-11-29 20:20:13', '2026-11-29 20:20:13'),
(3, 'Mariana Costa', 'Mari Costa', 'mariana.membro@superteam.org.br', 'scrypt$16384$8$1$517388d68b6d9f3cd628eb9db40799bc$e08f0d7c412c11d85418e8934c3b5b2da6af2a17da71c596ae7283e2746da84e62e6dad24cff87be94a976952690a51d48e98a84a1c7e8f0e1ad792072975821', 'MEMBRO', 'ATIVO', 1, NULL, NULL, '2026-11-29 20:20:13', '2026-11-29 20:20:13'),
(5, 'kaya nn', 'kayann', 'kayannuoya74@gmail.com', 'scrypt$16384$8$1$a0114c437b6ed1c383a5cde3065d6961$2e963867020b63c942f589f365c9fa8b7215e3ae728bce11f31a4edbf38240736fb943081b0658faa89e948089e9cc6436d5457729946d0022d0372232322d90', 'MEMBRO', 'ATIVO', 1, NULL, NULL, '2026-11-29 20:42:03', '2026-11-29 20:44:45'),
(6, 'kayan n', NULL, 'kayannuoya73@gmail.com', 'scrypt$16384$8$1$36ebf7481f8e3b38296dd371d54e4632$02da7f2cbd3a37a35b83f26448cbd02734ddea08dd806a463cbe06dc130067298a296c6800e011e4eff7f4eda16c861872d5a337ffd092ec67f5a5d82025d805', 'MEMBRO', 'ATIVO', 1, NULL, NULL, '2026-11-29 23:01:23', '2026-11-29 23:06:44'),
(7, 'raillan kazuma', NULL, 'railanalves702@gmail.com', 'scrypt$16384$8$1$c0d79b355a8c9c76556d606672f7e8dc$b050b0bbb7a63ddaa75cea9c4d74187734f5a207969f3b33d62bc12617b8623978e431ef16dc91f4d032f27a150b20f51876c6e0ce107720763afa5798d2fff2', 'MEMBRO', 'ATIVO', 1, NULL, NULL, '2026-11-29 23:11:15', '2026-11-29 23:15:11');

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
  MODIFY `id_artigo` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de tabela `candidatura`
--
ALTER TABLE `candidatura`
  MODIFY `id_candidatura` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de tabela `categoria`
--
ALTER TABLE `categoria`
  MODIFY `id_categoria` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT de tabela `comentario_blog`
--
ALTER TABLE `comentario_blog`
  MODIFY `id_comentario` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de tabela `conversa`
--
ALTER TABLE `conversa`
  MODIFY `id_conversa` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de tabela `denuncia`
--
ALTER TABLE `denuncia`
  MODIFY `id_denuncia` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de tabela `discussao_forum`
--
ALTER TABLE `discussao_forum`
  MODIFY `id_discussao` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de tabela `fila_tarefa`
--
ALTER TABLE `fila_tarefa`
  MODIFY `id_tarefa` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT de tabela `inscricao_evento`
--
ALTER TABLE `inscricao_evento`
  MODIFY `id_inscricao` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de tabela `laudo_comprobatorio`
--
ALTER TABLE `laudo_comprobatorio`
  MODIFY `id_laudo` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de tabela `mensagem_direta`
--
ALTER TABLE `mensagem_direta`
  MODIFY `id_mensagem` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de tabela `notificacao`
--
ALTER TABLE `notificacao`
  MODIFY `id_notificacao` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT de tabela `notificacao_conversa`
--
ALTER TABLE `notificacao_conversa`
  MODIFY `id_notificacao_conversa` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de tabela `notificacao_denuncia`
--
ALTER TABLE `notificacao_denuncia`
  MODIFY `id_notificacao_denuncia` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de tabela `palestra_evento`
--
ALTER TABLE `palestra_evento`
  MODIFY `id_evento` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de tabela `registro_auditoria`
--
ALTER TABLE `registro_auditoria`
  MODIFY `id_auditoria` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=30;

--
-- AUTO_INCREMENT de tabela `resposta_forum`
--
ALTER TABLE `resposta_forum`
  MODIFY `id_resposta` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de tabela `usuario`
--
ALTER TABLE `usuario`
  MODIFY `id_usuario` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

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
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
