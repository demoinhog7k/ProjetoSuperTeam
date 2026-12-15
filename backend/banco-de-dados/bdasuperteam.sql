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

INSERT INTO `artigo_blog` (`id_artigo`, `id_autor_adm`, `id_categoria`, `titulo`, `slug`, `resumo`, `conteudo`, `status`, `data_criacao`, `data_publicacao`) VALUES
(1, 1, 1, 'Acessibilidade começa nas pequenas escolhas', 'acessibilidade-comeca-nas-pequenas-escolhas', 'Como adaptar espaços, mensagens e rotinas para ampliar a participação.', '<p>A acessibilidade cotidiana envolve atitudes simples que ajudam cada pessoa a participar com autonomia.</p><p>Observe o ambiente, ofereça informações claras e permita diferentes formas de comunicação.</p>', 'PUBLICADO', '2026-12-01 10:00:00', '2026-12-01 10:00:00'),
(2, 1, 2, 'Conhecendo seus limites com respeito', 'conhecendo-seus-limites-com-respeito', 'Autoconhecimento para reconhecer energia, necessidades e pausas.', '<p>Reconhecer limites não é fraqueza. É uma forma de cuidar da saúde emocional e preservar energia.</p><p>Registrar momentos de maior conforto pode ajudar a planejar a semana.</p>', 'PUBLICADO', '2026-12-02 10:00:00', '2026-12-02 10:00:00'),
(3, 1, 3, 'Uma comunidade construída com acolhimento', 'uma-comunidade-construida-com-acolhimento', 'A importância de relações claras, gentis e previsíveis.', '<p>Comunidades acolhedoras oferecem previsibilidade, respeito e espaço para diferentes formas de participação.</p>', 'PUBLICADO', '2026-12-03 10:00:00', '2026-12-03 10:00:00'),
(4, 1, 4, 'Rotina adulta: planejamento que funciona', 'rotina-adulta-planejamento-que-funciona', 'Estratégias práticas para organizar tarefas, compromissos e descanso.', '<p>Uma rotina funcional deve ser simples, visual e flexível.</p><p>Separe tarefas por prioridade e reserve tempo para recuperação.</p>', 'PUBLICADO', '2026-12-04 10:00:00', '2026-12-04 10:00:00'),
(5, 1, 1, 'Comunicação acessível em eventos', 'comunicacao-acessivel-em-eventos', 'Informações claras ajudam pessoas a participar com segurança.', '<p>Eventos acessíveis apresentam horários, formato, localização e regras antes do encontro.</p>', 'PUBLICADO', '2026-12-05 10:00:00', '2026-12-05 10:00:00'),
(6, 1, 2, 'Identificando gatilhos sensoriais', 'identificando-gatilhos-sensoriais', 'Como observar e registrar respostas a sons, luzes e ambientes.', '<p>Registrar gatilhos ajuda a preparar estratégias e comunicar necessidades com mais clareza.</p>', 'PUBLICADO', '2026-12-06 10:00:00', '2026-12-06 10:00:00'),
(7, 1, 3, 'Trocas respeitosas na comunidade', 'trocas-respeitosas-na-comunidade', 'Orientações para conversar sem julgamento e preservar privacidade.', '<p>Escutar sem interromper, pedir consentimento e respeitar diferentes opiniões fortalece a comunidade.</p>', 'PUBLICADO', '2026-12-07 10:00:00', '2026-12-07 10:00:00'),
(8, 1, 4, 'Trabalho e autonomia na vida adulta', 'trabalho-e-autonomia-na-vida-adulta', 'Planejamento para conciliar emprego, descanso e objetivos pessoais.', '<p>Autonomia cresce quando expectativas são claras e o ambiente permite ajustes possíveis.</p>', 'PUBLICADO', '2026-12-08 10:00:00', '2026-12-08 10:00:00'),
(9, 1, 1, 'Ambientes com menos sobrecarga', 'ambientes-com-menos-sobrecarga', 'Dicas para reduzir estímulos e facilitar a permanência em espaços.', '<p>Iluminação adequada, silêncio possível e informações visuais tornam ambientes mais previsíveis.</p>', 'PUBLICADO', '2026-12-09 10:00:00', '2026-12-09 10:00:00'),
(10, 1, 4, 'Pausas estratégicas ao longo do dia', 'pausas-estrategicas-ao-longo-do-dia', 'Como inserir momentos de recuperação em uma rotina movimentada.', '<p>Pausas curtas podem evitar sobrecarga e melhorar a concentração durante o dia.</p>', 'PUBLICADO', '2026-12-10 10:00:00', '2026-12-10 10:00:00');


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
(10, 'EVENTO', 'Encontros', '2026-11-29 23:00:15'),
(11, 'DISCUSSAO', 'Vida independente', '2026-12-01 10:00:00'),
(12, 'DISCUSSAO', 'Saúde e bem-estar', '2026-12-01 10:00:00'),
(13, 'DISCUSSAO', 'Finanças pessoais', '2026-12-01 10:00:00'),
(14, 'DISCUSSAO', 'Moradia e convivência', '2026-12-01 10:00:00'),
(15, 'DISCUSSAO', 'Transporte e mobilidade', '2026-12-01 10:00:00'),
(16, 'DISCUSSAO', 'Tecnologia assistiva', '2026-12-01 10:00:00'),
(17, 'DISCUSSAO', 'Estudos e aprendizagem', '2026-12-01 10:00:00'),
(18, 'DISCUSSAO', 'Lazer e hobbies', '2026-12-01 10:00:00'),
(19, 'DISCUSSAO', 'Família e apoio', '2026-12-01 10:00:00'),
(20, 'DISCUSSAO', 'Rotinas e organização', '2026-12-01 10:00:00'),
(21, 'DISCUSSAO', 'Comunicação e expressão', '2026-12-01 10:00:00'),
(22, 'DISCUSSAO', 'Ansiedade e acolhimento', '2026-12-01 10:00:00'),
(23, 'DISCUSSAO', 'Alimentação e hábitos', '2026-12-01 10:00:00'),
(24, 'DISCUSSAO', 'Sono e descanso', '2026-12-01 10:00:00'),
(25, 'DISCUSSAO', 'Viagens e passeios', '2026-12-01 10:00:00'),
(26, 'DISCUSSAO', 'Arte e criatividade', '2026-12-01 10:00:00'),
(27, 'DISCUSSAO', 'Esportes e movimento', '2026-12-01 10:00:00'),
(28, 'DISCUSSAO', 'Voluntariado e participação', '2026-12-01 10:00:00'),
(29, 'DISCUSSAO', 'Direitos e cidadania', '2026-12-01 10:00:00'),
(30, 'DISCUSSAO', 'Novas experiências', '2026-12-01 10:00:00'),
(31, 'EVENTO', 'Palestras', '2026-12-01 10:00:00'),
(32, 'EVENTO', 'Oficinas', '2026-12-01 10:00:00'),
(33, 'EVENTO', 'Rodas de conversa', '2026-12-01 10:00:00'),
(34, 'EVENTO', 'Atividades sociais', '2026-12-01 10:00:00'),
(35, 'EVENTO', 'Bem-estar', '2026-12-01 10:00:00'),
(36, 'EVENTO', 'Autonomia', '2026-12-01 10:00:00'),
(37, 'EVENTO', 'Mercado de trabalho', '2026-12-01 10:00:00'),
(38, 'EVENTO', 'Tecnologia', '2026-12-01 10:00:00'),
(39, 'EVENTO', 'Arte e cultura', '2026-12-01 10:00:00'),
(40, 'EVENTO', 'Sensibilidade sensorial', '2026-12-01 10:00:00');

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

INSERT INTO `discussao_forum` (`id_discussao`, `id_usuario`, `id_categoria`, `titulo`, `conteudo`, `status`, `data_criacao`) VALUES
(1, 2, 11, 'Como vocês organizam a vida independente?', 'Quais estratégias ajudam a cuidar da casa, das tarefas e dos compromissos sem perder o ritmo?', 'ATIVA', '2026-12-01 11:00:00'),
(2, 3, 12, 'O que ajuda no cuidado com a saúde?', 'Compartilhe hábitos, recursos ou formas de pedir apoio para manter o bem-estar.', 'ATIVA', '2026-12-02 11:00:00'),
(3, 4, 13, 'Planejamento financeiro para iniciantes', 'Como vocês começam a organizar contas, gastos e objetivos sem ficar sobrecarregados?', 'ATIVA', '2026-12-03 11:00:00'),
(4, 5, 14, 'Moradia: convivência e espaço pessoal', 'Quais combinações ajudam a equilibrar convivência, privacidade e previsibilidade?', 'ATIVA', '2026-12-04 11:00:00'),
(5, 6, 15, 'Transporte público com menos estresse', 'Que informações, horários ou rotinas tornam o deslocamento mais tranquilo?', 'ATIVA', '2026-12-05 11:00:00'),
(6, 7, 16, 'Tecnologias que apoiam a autonomia', 'Quais aplicativos, alarmes ou recursos digitais funcionam bem para vocês?', 'ATIVA', '2026-12-06 11:00:00'),
(7, 8, 17, 'Como estudar em ritmo próprio?', 'Compartilhe métodos para aprender, revisar conteúdos e fazer pausas de forma sustentável.', 'ATIVA', '2026-12-07 11:00:00'),
(8, 9, 18, 'Hobbies que ajudam a desacelerar', 'Quais atividades favoritas trazem prazer sem exigir muita energia social?', 'ATIVA', '2026-12-08 11:00:00'),
(9, 10, 19, 'Quando pedir apoio da família?', 'Como vocês comunicam necessidades e combinam limites com familiares?', 'ATIVA', '2026-12-09 11:00:00'),
(10, 11, 20, 'Rotinas visuais que realmente funcionam', 'Vocês usam listas, calendários ou outros recursos para organizar o dia?', 'ATIVA', '2026-12-10 11:00:00'),
(11, 12, 21, 'Formas diferentes de se comunicar', 'Quais maneiras de expressão ajudam em conversas difíceis ou no dia a dia?', 'ATIVA', '2026-12-11 11:00:00'),
(12, 13, 22, 'Estratégias de acolhimento em dias ansiosos', 'O que ajuda a reduzir a ansiedade e manter um ambiente seguro?', 'ATIVA', '2026-12-12 11:00:00'),
(13, 2, 23, 'Hábitos alimentares e flexibilidade', 'Como vocês lidam com rotinas alimentares, novas receitas e mudanças de cardápio?', 'ATIVA', '2026-12-13 11:00:00'),
(14, 3, 24, 'Sono: criando uma rotina de descanso', 'Quais sinais e hábitos ajudam a preparar o corpo para dormir melhor?', 'ATIVA', '2026-12-14 11:00:00'),
(15, 4, 25, 'Viagens com previsibilidade', 'Como planejar transporte, horários e pausas para uma viagem mais tranquila?', 'ATIVA', '2026-12-15 11:00:00'),
(16, 5, 26, 'Criatividade em formas diferentes', 'Que tipos de arte, escrita ou criação permitem expressão sem pressão?', 'ATIVA', '2026-12-16 11:00:00'),
(17, 6, 27, 'Movimento no ritmo de cada pessoa', 'Quais atividades físicas são confortáveis e sustentáveis para vocês?', 'ATIVA', '2026-12-17 11:00:00'),
(18, 7, 28, 'Participação voluntária na comunidade', 'Como contribuir com ações sem comprometer energia e limites pessoais?', 'ATIVA', '2026-12-18 11:00:00'),
(19, 8, 29, 'Direitos e acesso a informações', 'Onde vocês procuram informações confiáveis sobre direitos e serviços?', 'ATIVA', '2026-12-19 11:00:00'),
(20, 9, 30, 'Primeira vez em uma nova experiência', 'Como vocês se preparam para conhecer um lugar, atividade ou grupo novo?', 'ATIVA', '2026-12-20 11:00:00');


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

INSERT INTO `palestra_evento` (`id_evento`, `titulo`, `id_categoria`, `descricao`, `modalidade`, `requer_aprovacao`, `data_hora`, `capacidade_maxima`, `local_nome`, `cep`, `logradouro`, `numero`, `complemento`, `bairro`, `cidade`, `uf`, `link_acesso_gravacao`, `status`) VALUES
(1, 'Encontro de acolhimento e convivência', 10, 'Um encontro presencial para conversa, apresentação e integração.', 'PRESENCIAL', 0, '2027-01-20 19:00:00', 35, 'Centro Comunitário Super TEAM', '19015020', 'Rua Dona Leocrizia', '155', NULL, 'Jardim Planalto', 'Presidente Prudente', 'SP', NULL, 'AGENDADO'),
(2, 'Palestra sobre autonomia na vida adulta', 10, 'Discussão sobre planejamento, escolhas e apoio na rotina adulta.', 'ONLINE', 0, '2027-02-10 20:00:00', 80, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'https://meet.example.com/autonomia-adulta', 'AGENDADO'),
(3, 'Oficina de comunicação acessível', 10, 'Prática para criar mensagens claras e ambientes mais inclusivos.', 'PRESENCIAL', 1, '2027-03-15 18:30:00', 25, 'Espaço Cultural da Região', '19015030', 'Rua José Bongiovani', '900', NULL, 'Centro', 'Presidente Prudente', 'SP', NULL, 'AGENDADO'),
(4, 'Grupo de troca sobre trabalho', 10, 'Conversas sobre carreira, entrevistas e experiências no mercado de trabalho.', 'HIBRIDO', 0, '2027-04-12 19:00:00', 50, 'Centro de Apoio Super TEAM', '19015020', 'Rua Dona Leocrizia', '155', NULL, 'Jardim Planalto', 'Presidente Prudente', 'SP', 'https://meet.example.com/trabalho', 'AGENDADO'),
(5, 'Roda de conversa sobre sensibilidade sensorial', 10, 'Compartilhamento de estratégias para ambientes com diferentes estímulos.', 'PRESENCIAL', 0, '2027-05-08 14:00:00', 30, 'Centro Comunitário Super TEAM', '19015020', 'Rua Dona Leocrizia', '155', NULL, 'Jardim Planalto', 'Presidente Prudente', 'SP', NULL, 'AGENDADO'),
(6, 'Semana de planejamento pessoal', 10, 'Oficina visual para organizar metas, tarefas e momentos de descanso.', 'ONLINE', 0, '2027-06-05 19:30:00', 60, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'https://meet.example.com/planejamento', 'AGENDADO'),
(7, 'Encontro sobre relacionamentos e limites', 10, 'Discussão acolhedora sobre comunicação, consentimento e limites.', 'PRESENCIAL', 1, '2027-07-17 18:00:00', 40, 'Espaço Cultural da Região', '19015030', 'Rua José Bongiovani', '900', NULL, 'Centro', 'Presidente Prudente', 'SP', NULL, 'AGENDADO'),
(8, 'Palestra sobre tecnologia assistiva', 10, 'Apresentação de recursos digitais que apoiam a autonomia.', 'ONLINE', 0, '2027-08-14 20:00:00', 100, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'https://meet.example.com/tecnologia', 'AGENDADO'),
(9, 'Encontro de integração da comunidade', 10, 'Atividades leves para conhecer pessoas e fortalecer vínculos.', 'PRESENCIAL', 0, '2026-11-15 15:00:00', 40, 'Centro Comunitário Super TEAM', '19015020', 'Rua Dona Leocrizia', '155', NULL, 'Jardim Planalto', 'Presidente Prudente', 'SP', 'https://example.com/gravacao-integracao', 'REALIZADO'),
(10, 'Oficina de habilidades para entrevistas', 10, 'Prática de apresentação pessoal, preparação e comunicação em entrevistas.', 'ONLINE', 0, '2026-10-10 19:00:00', 70, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'https://example.com/gravacao-entrevistas', 'REALIZADO'),
(11, 'Palestra sobre comunicação não violenta', 10, 'Conteúdo anterior sobre comunicação clara, respeito e limites.', 'ONLINE', 0, '2026-09-12 19:00:00', 80, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'https://example.com/gravacao-comunicacao', 'REALIZADO'),
(12, 'Oficina de rotina e organização', 10, 'Conteúdo anterior com estratégias visuais para planejar o dia.', 'ONLINE', 0, '2026-08-22 18:30:00', 60, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'https://example.com/gravacao-organizacao', 'REALIZADO'),
(13, 'Encontro sobre saúde emocional', 10, 'Conteúdo anterior sobre autocuidado, apoio e reconhecimento de limites.', 'PRESENCIAL', 0, '2026-07-18 14:00:00', 40, 'Centro Comunitário Super TEAM', '19015020', 'Rua Dona Leocrizia', '155', NULL, 'Jardim Planalto', 'Presidente Prudente', 'SP', 'https://example.com/gravacao-saude-emocional', 'REALIZADO'),
(14, 'Palestra sobre direitos e cidadania', 10, 'Conteúdo anterior com orientações sobre direitos, serviços e acesso à informação.', 'ONLINE', 0, '2026-06-20 19:30:00', 90, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'https://example.com/gravacao-direitos', 'REALIZADO'),
(15, 'Oficina de criatividade e expressão', 10, 'Conteúdo anterior com formas diferentes de criar, comunicar e compartilhar.', 'PRESENCIAL', 0, '2026-05-14 15:00:00', 35, 'Espaço Cultural da Região', '19015030', 'Rua José Bongiovani', '900', NULL, 'Centro', 'Presidente Prudente', 'SP', 'https://example.com/gravacao-criatividade', 'REALIZADO'),
(16, 'Encontro sobre convivência e amizade', 10, 'Conteúdo anterior sobre vínculos, respeito e convivência em comunidade.', 'PRESENCIAL', 0, '2026-04-11 14:30:00', 45, 'Centro Comunitário Super TEAM', '19015020', 'Rua Dona Leocrizia', '155', NULL, 'Jardim Planalto', 'Presidente Prudente', 'SP', 'https://example.com/gravacao-convivencia', 'REALIZADO'),
(17, 'Palestra sobre autonomia no transporte', 10, 'Conteúdo anterior sobre planejamento de deslocamentos e previsibilidade.', 'ONLINE', 0, '2026-03-21 19:00:00', 75, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'https://example.com/gravacao-transporte', 'REALIZADO'),
(18, 'Oficina de preparação para entrevistas', 10, 'Conteúdo anterior com prática de apresentação e comunicação profissional.', 'HIBRIDO', 0, '2026-02-15 18:00:00', 50, 'Centro de Apoio Super TEAM', '19015020', 'Rua Dona Leocrizia', '155', NULL, 'Jardim Planalto', 'Presidente Prudente', 'SP', 'https://example.com/gravacao-entrevistas-2', 'REALIZADO');


-- --------------------------------------------------------

--
-- Estrutura para tabela `perfil_membro`
--

CREATE TABLE `perfil_membro` (
  `id_usuario` int(11) NOT NULL,
  `biografia` text DEFAULT NULL,
  `faixa_etaria` enum('16-17','18-24','25-34','35-44','45-59','60+') NOT NULL,
  `data_nascimento` date DEFAULT NULL,
  `genero` enum('HOMEM','MULHER','OUTRO','NAO_INFORMADO') NOT NULL DEFAULT 'NAO_INFORMADO',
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

INSERT INTO `perfil_membro` (`id_usuario`, `biografia`, `faixa_etaria`, `genero`, `cidade`, `uf`, `telefone`, `estado_relacionamento`, `nivel_suporte`, `interesses`, `visibilidade`, `foto_perfil_chave`, `data_atualizacao`) VALUES
(1, 'Conta administrativa e moderação da comunidade.', '25-34', 'NAO_INFORMADO', 'Presidente Prudente', 'SP', '18999990001', 'NAO_INFORMADO', 'NAO_INFORMADO', '[\"Gestão de Comunidade\", \"Acessibilidade\"]', 'APENAS_MEMBROS', NULL, '2026-11-29 20:20:13'),
(2, 'Desenvolvedor, apaixonado por jogos de estratégia e tecnologia.', '18-24', 'NAO_INFORMADO', 'Presidente Prudente', 'SP', '18999990002', 'SOLTEIRO', 'NIVEL_1', '[\"Programação\", \"Jogos\", \"Música\"]', 'APENAS_MEMBROS', NULL, '2026-11-29 20:20:13'),
(3, 'Ilustradora digital, leitora assídua e interessada em troca de experiências.', '25-34', 'NAO_INFORMADO', 'São Paulo', 'SP', '11999990003', 'NAMORANDO', 'NIVEL_1', '[\"Arte\", \"Leitura\", \"Cinema\"]', 'PUBLICO', NULL, '2026-11-29 20:20:13');

INSERT INTO `perfil_membro` (`id_usuario`, `biografia`, `faixa_etaria`, `data_nascimento`, `genero`, `cidade`, `uf`, `telefone`, `estado_relacionamento`, `nivel_suporte`, `interesses`, `visibilidade`, `foto_perfil_chave`, `data_atualizacao`) VALUES
(4, 'Gosto de leitura, artes e encontros tranquilos.', '25-34', '1998-04-12', 'MULHER', 'Presidente Prudente', 'SP', '18991000004', 'SOLTEIRO', 'NIVEL_1', '[\"Leitura\", \"Arte\", \"Comunidade\"]', 'APENAS_MEMBROS', NULL, '2026-12-01 09:00:00'),
(5, 'Interessado em tecnologia, música e novas amizades.', '35-44', '1989-08-21', 'HOMEM', 'Presidente Prudente', 'SP', '18991000005', 'NAMORANDO', 'NIVEL_2', '[\"Tecnologia\", \"Música\", \"Jogos\"]', 'APENAS_MEMBROS', NULL, '2026-12-02 09:00:00'),
(6, 'Acredito em ambientes acolhedores e comunicação clara.', '25-34', '1997-02-15', 'MULHER', 'São Paulo', 'SP', '11991000006', 'NAO_INFORMADO', 'NIVEL_1', '[\"Acessibilidade\", \"Comunidade\", \"Cinema\"]', 'PUBLICO', NULL, '2026-12-03 09:00:00'),
(7, 'Procuro desenvolver autonomia e compartilhar experiências.', '18-24', '2002-11-03', 'HOMEM', 'Campinas', 'SP', '19991000007', 'SOLTEIRO', 'NIVEL_3', '[\"Autonomia\", \"Esportes\", \"Tecnologia\"]', 'APENAS_MEMBROS', NULL, '2026-12-04 09:00:00'),
(8, 'Adoro café, livros e conversas sobre vida adulta.', '45-59', '1978-06-27', 'MULHER', 'Presidente Prudente', 'SP', '18991000008', 'CASADO', 'NIVEL_1', '[\"Leitura\", \"Café\", \"Bem-estar\"]', 'APENAS_MEMBROS', NULL, '2026-12-05 09:00:00'),
(9, 'Gosto de programação, ciência e trabalho em equipe.', '25-34', '1995-09-18', 'HOMEM', 'Ribeirão Preto', 'SP', '16991000009', 'SOLTEIRO', 'NIVEL_2', '[\"Programação\", \"Ciência\", \"Mercado de Trabalho\"]', 'APENAS_MEMBROS', NULL, '2026-12-06 09:00:00'),
(10, 'Busco redes de apoio e atividades culturais.', '35-44', '1987-01-30', 'MULHER', 'Bauru', 'SP', '14991000010', 'NAO_INFORMADO', 'NIVEL_1', '[\"Cultura\", \"Arte\", \"Relacionamentos\"]', 'PUBLICO', NULL, '2026-12-07 09:00:00'),
(11, 'Interesso-me por jogos, fotografia e novas habilidades.', '18-24', '2004-05-09', 'HOMEM', 'Presidente Prudente', 'SP', '18991000011', 'SOLTEIRO', 'NIVEL_2', '[\"Jogos\", \"Fotografia\", \"Aprendizagem\"]', 'APENAS_MEMBROS', NULL, '2026-12-08 09:00:00'),
(12, 'Valoriza rotina previsível, natureza e convivência.', '25-34', '1996-12-14', 'MULHER', 'São José do Rio Preto', 'SP', '17991000012', 'NAMORANDO', 'NIVEL_1', '[\"Natureza\", \"Bem-estar\", \"Comunidade\"]', 'APENAS_MEMBROS', NULL, '2026-12-09 09:00:00'),
(13, 'Curioso por ciência, cinema e acessibilidade digital.', '35-44', '1988-07-07', 'OUTRO', 'Presidente Prudente', 'SP', '18991000013', 'NAO_INFORMADO', 'NIVEL_3', '[\"Ciência\", \"Cinema\", \"Acessibilidade\"]', 'APENAS_MEMBROS', NULL, '2026-12-10 09:00:00');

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
(1, 'Administrador SuperTeam', NULL, 'superteamsilviosantos@gmail.com', 'scrypt$16384$8$1$517388d68b6d9f3cd628eb9db40799bc$e08f0d7c412c11d85418e8934c3b5b2da6af2a17da71c596ae7283e2746da84e62e6dad24cff87be94a976952690a51d48e98a84a1c7e8f0e1ad792072975821', 'ADMIN', 'ATIVO', 1, NULL, NULL, '2026-11-29 20:20:13', '2026-11-29 20:20:13'),
(2, 'Lucas Andrade', NULL, 'lucas.membro@superteam.org.br', 'scrypt$16384$8$1$517388d68b6d9f3cd628eb9db40799bc$e08f0d7c412c11d85418e8934c3b5b2da6af2a17da71c596ae7283e2746da84e62e6dad24cff87be94a976952690a51d48e98a84a1c7e8f0e1ad792072975821', 'MEMBRO', 'ATIVO', 1, NULL, NULL, '2026-11-29 20:20:13', '2026-11-29 20:20:13'),
(3, 'Mariana Costa', 'Mari Costa', 'mariana.membro@superteam.org.br', 'scrypt$16384$8$1$517388d68b6d9f3cd628eb9db40799bc$e08f0d7c412c11d85418e8934c3b5b2da6af2a17da71c596ae7283e2746da84e62e6dad24cff87be94a976952690a51d48e98a84a1c7e8f0e1ad792072975821', 'MEMBRO', 'ATIVO', 1, NULL, NULL, '2026-11-29 20:20:13', '2026-11-29 20:20:13');

INSERT INTO `usuario` (`id_usuario`, `nome`, `nome_social`, `email`, `senha_hash`, `papel`, `status_conta`, `email_verificado`, `token_verificacao`, `token_expira_em`, `data_criacao`, `data_atualizacao`) VALUES
(4, 'Ana Beatriz Lima', 'Bia Lima', 'ana.lima@superteam.test', 'scrypt$16384$8$1$517388d68b6d9f3cd628eb9db40799bc$e08f0d7c412c11d85418e8934c3b5b2da6af2a17da71c596ae7283e2746da84e62e6dad24cff87be94a976952690a51d48e98a84a1c7e8f0e1ad792072975821', 'MEMBRO', 'ATIVO', 1, NULL, NULL, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(5, 'Carlos Eduardo Souza', NULL, 'carlos.souza@superteam.test', 'scrypt$16384$8$1$517388d68b6d9f3cd628eb9db40799bc$e08f0d7c412c11d85418e8934c3b5b2da6af2a17da71c596ae7283e2746da84e62e6dad24cff87be94a976952690a51d48e98a84a1c7e8f0e1ad792072975821', 'MEMBRO', 'ATIVO', 1, NULL, NULL, '2026-12-02 09:00:00', '2026-12-02 09:00:00'),
(6, 'Fernanda Oliveira', 'Fê Oliveira', 'fernanda.oliveira@superteam.test', 'scrypt$16384$8$1$517388d68b6d9f3cd628eb9db40799bc$e08f0d7c412c11d85418e8934c3b5b2da6af2a17da71c596ae7283e2746da84e62e6dad24cff87be94a976952690a51d48e98a84a1c7e8f0e1ad792072975821', 'MEMBRO', 'ATIVO', 1, NULL, NULL, '2026-12-03 09:00:00', '2026-12-03 09:00:00'),
(7, 'Gabriel Santos', NULL, 'gabriel.santos@superteam.test', 'scrypt$16384$8$1$517388d68b6d9f3cd628eb9db40799bc$e08f0d7c412c11d85418e8934c3b5b2da6af2a17da71c596ae7283e2746da84e62e6dad24cff87be94a976952690a51d48e98a84a1c7e8f0e1ad792072975821', 'MEMBRO', 'ATIVO', 1, NULL, NULL, '2026-12-04 09:00:00', '2026-12-04 09:00:00'),
(8, 'Juliana Pereira', 'Ju Pereira', 'juliana.pereira@superteam.test', 'scrypt$16384$8$1$517388d68b6d9f3cd628eb9db40799bc$e08f0d7c412c11d85418e8934c3b5b2da6af2a17da71c596ae7283e2746da84e62e6dad24cff87be94a976952690a51d48e98a84a1c7e8f0e1ad792072975821', 'MEMBRO', 'ATIVO', 1, NULL, NULL, '2026-12-05 09:00:00', '2026-12-05 09:00:00'),
(9, 'Mateus Rodrigues', NULL, 'mateus.rodrigues@superteam.test', 'scrypt$16384$8$1$517388d68b6d9f3cd628eb9db40799bc$e08f0d7c412c11d85418e8934c3b5b2da6af2a17da71c596ae7283e2746da84e62e6dad24cff87be94a976952690a51d48e98a84a1c7e8f0e1ad792072975821', 'MEMBRO', 'ATIVO', 1, NULL, NULL, '2026-12-06 09:00:00', '2026-12-06 09:00:00'),
(10, 'Paula Martins', NULL, 'paula.martins@superteam.test', 'scrypt$16384$8$1$517388d68b6d9f3cd628eb9db40799bc$e08f0d7c412c11d85418e8934c3b5b2da6af2a17da71c596ae7283e2746da84e62e6dad24cff87be94a976952690a51d48e98a84a1c7e8f0e1ad792072975821', 'MEMBRO', 'ATIVO', 1, NULL, NULL, '2026-12-07 09:00:00', '2026-12-07 09:00:00'),
(11, 'Rafael Almeida', NULL, 'rafael.almeida@superteam.test', 'scrypt$16384$8$1$517388d68b6d9f3cd628eb9db40799bc$e08f0d7c412c11d85418e8934c3b5b2da6af2a17da71c596ae7283e2746da84e62e6dad24cff87be94a976952690a51d48e98a84a1c7e8f0e1ad792072975821', 'MEMBRO', 'ATIVO', 1, NULL, NULL, '2026-12-08 09:00:00', '2026-12-08 09:00:00'),
(12, 'Renata Campos', NULL, 'renata.campos@superteam.test', 'scrypt$16384$8$1$517388d68b6d9f3cd628eb9db40799bc$e08f0d7c412c11d85418e8934c3b5b2da6af2a17da71c596ae7283e2746da84e62e6dad24cff87be94a976952690a51d48e98a84a1c7e8f0e1ad792072975821', 'MEMBRO', 'ATIVO', 1, NULL, NULL, '2026-12-09 09:00:00', '2026-12-09 09:00:00'),
(13, 'Thiago Ferreira', NULL, 'thiago.ferreira@superteam.test', 'scrypt$16384$8$1$517388d68b6d9f3cd628eb9db40799bc$e08f0d7c412c11d85418e8934c3b5b2da6af2a17da71c596ae7283e2746da84e62e6dad24cff87be94a976952690a51d48e98a84a1c7e8f0e1ad792072975821', 'MEMBRO', 'ATIVO', 1, NULL, NULL, '2026-12-10 09:00:00', '2026-12-10 09:00:00');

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
  MODIFY `id_artigo` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT de tabela `candidatura`
--
ALTER TABLE `candidatura`
  MODIFY `id_candidatura` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- AUTO_INCREMENT de tabela `categoria`
--
ALTER TABLE `categoria`
  MODIFY `id_categoria` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=41;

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
  MODIFY `id_discussao` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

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
  MODIFY `id_evento` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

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
  MODIFY `id_usuario` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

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
