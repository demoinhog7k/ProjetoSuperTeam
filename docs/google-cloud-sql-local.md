# Conectar o projeto ao Cloud SQL localmente

O backend já usa `mysql2` e lê `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` e
`DB_PASSWORD`. Para desenvolvimento local, o Cloud SQL Auth Proxy cria uma
conexão segura com a instância e disponibiliza o MySQL em `127.0.0.1:3306`;
não é necessário incluir credenciais do Google no código.

## Preparar a instância

1. No Console do Google Cloud, selecione ou crie um projeto e configure o
   faturamento.
2. Ative a API Cloud SQL Admin e crie uma instância **Cloud SQL for MySQL**.
3. Crie o banco `bdasuperteam` e um usuário de aplicação, por exemplo
   `superteam_app`, com uma senha forte e exclusiva. A senha pertence ao
   usuário do banco, não ao banco em si. Não use `Alterar senha` como senha
   real.
4. Conceda ao usuário da aplicação permissões somente nesse banco, incluindo
   as permissões DDL necessárias para as migrações executadas pelo backend.
5. Anote o nome de conexão da instância no formato
   `PROJETO:REGIAO:INSTANCIA`.

O dump do projeto foi gerado para MariaDB 10.11.19, enquanto o Cloud SQL usa
MySQL. Antes de importar dados de produção, valide a compatibilidade do schema
e das migrações em uma instância de teste; a conexão TCP não garante que os
dialetos SQL sejam idênticos.

## Autenticar e iniciar o proxy no Windows

Instale o Google Cloud CLI e o Cloud SQL Auth Proxy v2. Autentique a conta que
tem a função IAM **Cloud SQL Client** no projeto. Para credenciais locais do
Google Cloud CLI, execute:

```powershell
gcloud auth application-default login
```

Inicie o proxy em um terminal, substituindo o nome de conexão:

```powershell
.\cloud-sql-proxy.exe --address 127.0.0.1 --port 3306 PROJETO:REGIAO:INSTANCIA
```

Mantenha esse terminal aberto enquanto o backend estiver em uso.

## Configurar e testar o backend

Copie `backend/.env.example` para `backend/.env` e preencha `DB_PASSWORD` com
a senha definida para `superteam_app`. O arquivo `.env` local não deve ser
versionado nem compartilhado. O exemplo contém apenas um marcador, não uma
senha funcional.

Com o proxy ativo, inicie o backend:

```powershell
npm run api
```

O endpoint `http://127.0.0.1:3001/api/health` deve responder com
`{"status":"ok","database":"connected"}`. Para encerrar, pare o backend e o
processo do proxy.
