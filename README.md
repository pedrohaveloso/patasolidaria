# PataSolidária

No ar em: https://patasolidaria.vercel.app. Entre com `voluntario@exemplo.com` e a senha `patasolidaria123`.

Sistema de gestão de doações para o Abrigo Patas de Marília, uma ONG fictícia de Marília (SP) que acolhe cães e gatos. Projeto Integrador Extensionista II do curso de Análise e Desenvolvimento de Sistemas.

Os voluntários entram com e-mail e senha, cadastram doadores e registram cada doação com os insumos que chegaram (ração, medicamentos, itens de higiene e acessórios). A listagem mostra quem doou, quando e o quê.

O frontend usa Vite+ com HTML, CSS e JavaScript, sem framework. A API é Node.js com Express, e o banco é MySQL ou MariaDB.

## Pré-requisitos

- Git
- Vite+ (`vp`), instalado conforme https://viteplus.dev/guide/
- MySQL 8 ou MariaDB 10.6 (ou mais recentes), ou Docker no lugar dos dois

## Como rodar

1. Clone o repositório e entre na pasta:

   ```
   git clone https://github.com/pedrohaveloso/patasolidaria.git
   cd patasolidaria
   ```

2. Instale as dependências:

   ```
   vp install
   ```

3. Copie `.env.example` para `.env`:

   ```
   cp .env.example .env
   ```

   No Windows (PowerShell): `Copy-Item .env.example .env`

   No `.env`, preencha `DB_USER` e `DB_PASSWORD` com o usuário do seu MySQL e troque o `JWT_SECRET` por um valor aleatório:

   ```
   node -e "console.log(crypto.randomBytes(32).toString('hex'))"
   ```

4. Crie o banco e os dados de exemplo. No cliente do MySQL (`mysql -u root -p`):

   ```
   SOURCE database/schema.sql;
   SOURCE database/seed.sql;
   ```

   Também funciona abrindo os dois arquivos, nessa ordem, no Workbench, HeidiSQL, DBeaver ou phpMyAdmin.

5. Em um terminal, inicie a API:

   ```
   vp run api
   ```

6. Em outro terminal, inicie o frontend:

   ```
   vp dev
   ```

7. Abra http://localhost:5173 e entre com o usuário de demonstração.

## Rodar com Docker

Com Docker, não é preciso instalar o MySQL nem o Vite+. Copie o `.env.example` para `.env` (passo 3 acima), escolha uma senha em `DB_PASSWORD` e um `JWT_SECRET`, e rode:

```
docker compose up -d
```

O Compose sobe quatro serviços: o MySQL (que cria o banco com `schema.sql` e `seed.sql` na primeira vez), um que roda `vp install`, a API (`vp run api`) e o frontend (`vp dev`). Abra http://localhost:5173 quando terminar. A primeira vez demora mais, porque baixa as imagens e instala as dependências.

No Docker, `DB_USER` não pode ser `root`, porque esse usuário é criado pelo próprio container. Se a porta 3306 já estiver ocupada por um MySQL da máquina, troque `DB_PORT` no `.env`.

Para parar: `docker compose down`. Para apagar também o banco e recomeçar do seed: `docker compose down -v`.

## Usuário de demonstração

| E-mail                 | Senha            |
| ---------------------- | ---------------- |
| voluntario@exemplo.com | patasolidaria123 |

O banco guarda só o hash bcrypt da senha. Para trocá-la, gere um novo hash com `node server/generate-hash.js NOVA_SENHA` e substitua o valor de `password_hash` em `database/seed.sql`.

## Variáveis de ambiente

| Variável                 | Para que serve                                                |
| ------------------------ | ------------------------------------------------------------- |
| `PORT`                   | Porta da API (padrão 3000)                                    |
| `DB_HOST`, `DB_PORT`     | Endereço do banco. Use `127.0.0.1` em vez de `localhost`      |
| `DB_USER`, `DB_PASSWORD` | Usuário e senha do banco                                      |
| `DB_NAME`                | Nome do banco (`patasolidaria`)                               |
| `JWT_SECRET`             | Segredo que assina os tokens de login. A API não sobe sem ele |
| `JWT_EXPIRES_IN`         | Validade do token (padrão `8h`)                               |

## Rotas da API

| Método           | Rota            | Exige token? |
| ---------------- | --------------- | ------------ |
| GET              | /api/health     | não          |
| POST             | /api/auth/login | não          |
| GET, POST        | /api/donors     | sim          |
| GET, PUT, DELETE | /api/donors/:id | sim          |
| GET              | /api/supplies   | sim          |
| GET, POST        | /api/donations  | sim          |

O contrato completo está em `openapi.yaml`, e `api.http` tem requisições prontas para a extensão REST Client do VS Code, incluindo os casos de erro.

## Testes e qualidade

```
vp check
vp test
```

`vp check` confere formatação, lint e tipos. `vp test` roda os testes da validação, das funções da interface e da API. Os testes da API usam o banco configurado no `.env`, então o MySQL (ou o Docker) precisa estar rodando. Eles criam e apagam os próprios registros.

## Backup do banco

```
mysqldump -u root -p patasolidaria > backup.sql
```

Para restaurar: `mysql -u root -p patasolidaria < backup.sql` (no PowerShell: `Get-Content backup.sql | mysql -u root -p patasolidaria`). O `.gitignore` não deixa arquivos `backup*.sql` irem para o Git, porque eles têm dados pessoais.

## Estrutura

```
database/  schema.sql e seed.sql
server/    API Express (index.js, app.js, db.js, auth.js, validation.js, routes/)
src/       frontend (main.js, api.js, ui.js, pages/, style.css)
tests/     testes com vp test
```
