# Super TEAM

Portal e comunidade para adultos autistas em Presidente Prudente e região. O projeto usa React/Vite no navegador, uma API Node.js/Express e MariaDB/MySQL. O phpMyAdmin é usado para importar e administrar o banco; a aplicação não usa PHP.

## Arquitetura e pastas

```text
src/
  controladores/        Estado global e casos de uso do cliente
  modelos/              Acesso à API e repositório em memória
  telas/
    rotas/              Rotas públicas, de membros e administrativas
    componentes/        Componentes compartilhados e proteção de rotas
    paginas/            Páginas da aplicação
    estilos.css         Estilos da interface
  recursos/             Logotipo e cartaz da comunidade
backend/
  middlewares/          Autenticação/autorização e tratamento de erros HTTP
  banco-de-dados/       Reservado para materiais do banco fornecidos pelo projeto
  servidor.js           Inicialização da API e registro atual de endpoints
  seguranca.js          Hashes, tokens assinados e cookies de sessão
  armazenamento.js      Arquivos privados e validação de uploads
  correio.js            Envio de e-mails via SMTP
  banco.js              Pool de conexões MariaDB/MySQL
```

As rotas do navegador são divididas por área: públicas, membros e administração. As áreas privadas usam o componente compartilhado `RotaProtegida` para controlar navegação por sessão e papel; a autorização definitiva continua sendo aplicada nos middlewares da API. O cliente segue a separação de telas, controladores e modelos.

No backend, autenticação/autorização e tratamento de erros HTTP já estão em middlewares próprios. Os endpoints e parte dos acessos de leitura e gravação ao banco ainda estão centralizados em `servidor.js`; a extração completa desses handlers para rotas, controladores, serviços e repositórios deve ser feita por domínio, preservando a API e validando cada etapa contra o MariaDB.

O cliente não recebe senhas, laudos ou segredos. A API valida sessão, papel e dados antes de acessar o banco ou arquivos. Não considere a ocultação de páginas no React como controle de segurança.

## Requisitos

- Node.js 20 ou compatível com as versões do Vite e Express instaladas.
- MariaDB/MySQL ativo e phpMyAdmin (ou ferramenta equivalente).
- SMTP configurado para confirmar e-mails e enviar decisões de candidatura.
- Acesso à internet para consultar estados e municípios diretamente no catálogo público do IBGE.

## Banco de dados no phpMyAdmin

O SQL consolidado enviado para este projeto é o esquema de referência. As migrations antigas e o script antigo de criação do usuário da API foram removidos; não os importe nem tente combiná-los com esse banco.

**Atenção:** o SQL fornecido começa com `DROP DATABASE IF EXISTS bdasuperteam`, o que apaga o banco e todos os dados existentes. Faça backup e confirme o banco selecionado antes de executá-lo. Se já houver dados que devam ser preservados, não execute esse script sem antes retirar a instrução destrutiva e planejar uma migração.

1. Abra o phpMyAdmin e confirme que está conectado ao servidor MariaDB/MySQL correto.
2. Faça backup do banco atual, se existir.
3. Importe o SQL consolidado fornecido pelo proprietário do projeto uma única vez.
4. No phpMyAdmin, selecione `BDASUPERTEAM` e execute uma vez o complemento `backend/banco-de-dados/adicao_eventos_e_permissao_mensagens.sql`. Ele adiciona aprovação de inscrições, estados de solicitação de conversa, notificações de decisões e remove o limite de vagas.
5. Execute também, uma única vez, `backend/banco-de-dados/adicao_notificacoes_denuncias.sql`, que cria a tabela de avisos privados sobre decisões de denúncias.
6. Execute uma vez `backend/banco-de-dados/adicao_reacoes_discussao.sql` para habilitar curtidas e avaliações negativas nas publicações da comunidade.
7. Configure as credenciais de conexão da API no arquivo `backend/.env`.
8. Não execute migrations antigas: elas foram excluídas e não correspondem ao esquema consolidado. A API verifica na inicialização se os complementos atuais foram aplicados.

Faça backup antes de alterar o banco. Os complementos presumem que as tabelas `palestra_evento`, `inscricao_evento`, `conversa`, `denuncia`, `discussao_forum` e `usuario` seguem o esquema consolidado. Não execute nenhum complemento novamente e não execute o SQL consolidado em um banco com dados: ele pode apagar o banco existente.

O esquema consolidado não tem tabelas próprias para sessões, reações às publicações, catálogo local do IBGE ou metadados de imagens. A aplicação usa token assinado sem tabela de sessões, consulta o IBGE diretamente e guarda imagens de conteúdo no diretório privado usando uma chave aleatória. Os complementos SQL acrescentam estados às tabelas de eventos e conversas, avisos sobre decisões e a tabela de reações das publicações.

## Instalação e configuração local

No PowerShell, na pasta do projeto:

```powershell
npm install
if (-not (Test-Path backend\.env)) { Copy-Item backend\.env.example backend\.env }
```

Edite `backend/.env` e configure:

- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` e `DB_PASSWORD`: conexão MariaDB/MySQL. Para a instalação local do phpMyAdmin mencionada no projeto, a conta `root` sem senha pode ser usada **somente se essa for a configuração real do seu servidor local**. Não use `root` nem senha vazia em produção.
- `UPLOAD_DIR`: diretório privado para laudos, imagens e fotos. Mantenha-o fora da pasta pública do site.
- `SESSION_SECRET`: segredo aleatório estável com pelo menos 32 bytes. Não o troque entre reinicializações enquanto houver cookies de sessão válidos.
- `SESSION_COOKIE_SECURE`: `false` apenas em desenvolvimento local sem HTTPS; use `true` em produção com HTTPS.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD` e `SMTP_FROM`: credenciais do provedor de e-mail. Não coloque credenciais reais no código ou em arquivos versionados.

O arquivo `.env` contém segredos e não deve ser compartilhado. Não use valores de exemplo em produção.

## Criar a primeira conta administrativa

Cadastre uma conta pelo fluxo normal do site e confirme o e-mail. Depois, no phpMyAdmin, confira cuidadosamente o e-mail e promova somente a conta pretendida:

```sql
UPDATE usuario
SET papel = 'ADMIN', status_conta = 'ATIVO'
WHERE email = 'email-administrador@exemplo.com'
  AND email_verificado = 1;
```

Confira o resultado antes de sair do phpMyAdmin:

```sql
SELECT id_usuario, email, papel, status_conta, email_verificado
FROM usuario
WHERE email = 'email-administrador@exemplo.com';
```

Use uma senha forte para a conta administrativa. Não use a senha temporária `123` fora de um ambiente local isolado.

## Executar

Em terminais separados:

```powershell
npm run api
npm run dev
```

Abra o endereço local mostrado pelo Vite. A API usa `API_PORT` (padrão `3001`); `/api/health` verifica a conexão com o banco.

Verificações disponíveis:

```powershell
npm test
npm run build
```

## Cadastro, laudo e decisão

1. A pessoa envia a candidatura, seus dados, senha e laudo.
2. O laudo é armazenado no diretório privado indicado por `UPLOAD_DIR`; no banco ficam a chave do arquivo e seus metadados.
3. Um PIN de confirmação é enviado por e-mail. O prazo é de 10 minutos, com reenvio após 30 segundos e até três reenvios.
4. Após a confirmação, a candidatura aparece para análise administrativa.
5. Ao aprovar, a conta passa a `MEMBRO` e `ATIVO`; ao recusar, a conta do candidato é excluída. Nos dois casos, a chave do laudo é colocada na fila `fila_tarefa` para apagar o arquivo. O motivo da decisão é enviado por e-mail.
6. Arquivos cuja exclusão falha permanecem na fila para nova tentativa; a rotina não os considera apagados até confirmar o descarte.

## Sessão de oito horas

Após o login, o servidor cria um token assinado com HMAC e validade fixa de oito horas. O token é enviado em cookie `HttpOnly`, `SameSite=Strict` e, em produção, `Secure`. Ele não fica acessível ao JavaScript nem é salvo no `localStorage` ou `sessionStorage`.

Em cada requisição autenticada, o servidor valida assinatura e expiração e consulta a conta para confirmar que continua ativa, verificada e autorizada. Como o esquema escolhido não tem tabela de sessões, não há registro de token no banco nem revogação individual: suspender/desativar a conta impede o acesso imediatamente; o logout encerra o acesso neste navegador ao limpar o cookie. O prazo do token não é renovado por atividade.

## Recursos disponíveis e limites do esquema

- Blog público, artigos e categorias editoriais; somente administradores criam e gerenciam artigos.
- Comentários, respostas, reações e denúncias persistidos nas tabelas consolidadas.
- Discussões, respostas e categorias criadas pela comunidade.
- Publicações da comunidade abrem ao clicar no cartão; cada membro pode curtir ou não curtir uma publicação, mantendo somente uma dessas reações por pessoa.
- Eventos administrados pela equipe, nos formatos presencial, online ou híbrido. O administrador pode escolher se cada evento exige aprovação; sem limite de vagas ou contador público.
- Inscrições pendentes são aprovadas ou recusadas pela equipe. O membro recebe uma notificação com o resultado.
- Para iniciar uma conversa, a pessoa abre o perfil do membro e pede autorização. Mesmo com o perfil oculto, é possível ver que ele é privado e enviar o pedido; os dados privados continuam indisponíveis. O destinatário precisa aceitar antes de liberar mensagens. Pedidos pendentes não podem ser duplicados e, após uma recusa, o solicitante original precisa aguardar cinco minutos antes de tentar novamente.
- A tela Mensagens mostra somente conversas autorizadas; para iniciar contato, acesse o perfil da pessoa em uma publicação ou comentário da comunidade. Membros recebem notificações no cabeçalho, ao lado do perfil, com ações para permitir ou recusar pedidos e acesso ao perfil de quem solicitou; os avisos são atualizados automaticamente a cada 30 segundos. O administrador acompanha as inscrições pendentes no painel de eventos, sem sino de notificações. O denunciante e o responsável pelo item recebem uma notificação com o resultado e o motivo da análise; a identidade do denunciante não é revelada ao responsável.
- Nomes e fotos de autores em publicações, comentários e respostas levam ao perfil correspondente; o próprio membro é encaminhado à página do próprio perfil.
- O painel administrativo exibe o conteúdo denunciado separadamente dos detalhes adicionais enviados no relato. Ações administrativas e rotas de API exigem papel autorizado.
- Perfis e fotos, mensagens diretas e auditoria administrativa.
- Estados e municípios carregados do IBGE, sem importação para tabelas locais.

As categorias de discussão criadas na Comunidade são salvas no banco e carregadas novamente no formulário de nova discussão. As categorias do blog, da comunidade e do painel editorial ficam em uma faixa horizontal: no computador há controles de carrossel e em telas sensíveis ao toque é possível deslizar. O esquema também não registra metadados de imagens em tabela: imagens de conteúdo são guardadas no armazenamento privado e referenciadas por chave aleatória.

## Proteção de dados

A minificação do build e a ausência de mapas de código-fonte dificultam a inspeção casual, mas são apenas dissuasão: não é possível impedir que o navegador revele o código enviado ao cliente. A proteção de rotas no React também serve à navegação e à experiência da pessoa usuária, não é uma barreira de segurança. Alterar o endereço manualmente não concede autorização: a API valida a sessão e o papel exigido em cada rota protegida. A segurança real depende dessas verificações no servidor, das permissões do banco, do HTTPS, da proteção das credenciais e do armazenamento privado dos arquivos.

Não use laudos ou dados pessoais reais antes de proteger e validar o ambiente. Faça backups antes de operações destrutivas e limite o acesso ao phpMyAdmin e ao diretório de uploads.
