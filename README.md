# Controle financeiro

Painel de despesas pessoais com login e cadastro. Cada usuário registra as próprias despesas, vê o total geral e o total por categoria, e exclui o que não quiser mais. Os dados ficam em um banco MySQL.

As categorias são fixas: Alimentos, Transporte, Lazer, Saúde, Cartão de Crédito e Outros.

## Tecnologias

- Front-end: Vite, TypeScript, HTML e CSS puros
- Back-end: Node.js, Express e JWT
- Banco de dados: MySQL, acessado com o pacote `mysql2`

## O que precisa estar instalado

- Node.js 22.18 ou superior. O servidor roda os arquivos `.ts` direto no Node, sem compilar.
- MySQL Server 8 ou superior, em execução.
- A extensão MySQL do VS Code, ou outro cliente, para rodar o script do banco.

## Como rodar

1. Instale as dependências:

   ```
   npm install
   ```

2. Crie o banco. Abra `server/schema.sql` e execute o script inteiro na sua conexão do MySQL. Ele cria o banco `controle_financeiro` e as tabelas `usuarios` e `despesas`.

3. Copie `.env.example` para `.env` e preencha:

   ```
   JWT_SEGREDO=um-texto-longo-e-aleatorio
   PORTA_API=3333
   DB_HOST=localhost
   DB_PORTA=3306
   DB_USUARIO=root
   DB_SENHA=sua-senha
   DB_NOME=controle_financeiro
   ```

4. Inicie o projeto:

   ```
   npm run dev
   ```

   O Vite abre em `http://localhost:5173` e sobe a API junto, na porta definida em `PORTA_API`. No terminal deve aparecer "Conectado ao MySQL.".

5. Abra `http://localhost:5173`. Sem sessão, o painel redireciona para a tela de login. Clique em "Cadastre-se", crie a conta e entre.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Inicia o Vite e a API |
| `npm run dev:api` | Inicia só a API, reiniciando quando um arquivo muda |
| `npm run build` | Verifica os tipos com `tsc` e gera a pasta `dist` |
| `npm run preview` | Serve a pasta `dist` para conferir o build |

## Estrutura

```
server/
  index.ts               inicia o Express
  autenticacao.ts        hash de senha, JWT e checagem do token
  banco.ts               consultas ao MySQL
  rotasAutenticacao.ts   cadastro, login e usuário logado
  rotasDespesas.ts       listar, criar e excluir despesas
  schema.sql             criação do banco e das tabelas
src/
  login.ts               tela de login e cadastro
  main.ts                painel de despesas
  api.ts                 chamadas do front para a API
  validacoes.ts          regras de validação e máscaras
  categorias.ts          lista de categorias
  types.ts               tipos compartilhados
index.html               painel
login.html               login e cadastro
```

As validações em `validacoes.ts` são usadas no navegador e no servidor.

## API

Todas as rotas de despesas exigem o cabeçalho `Authorization: Bearer <token>`.

| Método | Rota | Descrição |
| --- | --- | --- |
| POST | `/api/auth/cadastro` | Cria um usuário |
| POST | `/api/auth/login` | Retorna o token e os dados do usuário |
| GET | `/api/auth/eu` | Retorna o usuário dono do token |
| GET | `/api/despesas` | Lista as despesas do usuário |
| POST | `/api/despesas` | Cria uma despesa com título, valor e categoria |
| DELETE | `/api/despesas/:id` | Exclui uma despesa do usuário |

## Banco de dados

- `usuarios`: nome completo, e-mail, telefone, CPF, hash da senha e data de criação. E-mail e CPF são únicos.
- `despesas`: título, valor, categoria e data, ligadas ao usuário por `usuario_id`. Ao apagar um usuário, as despesas dele são apagadas junto.

## Segurança

- As senhas são salvas com hash scrypt e salt aleatório. Nunca em texto puro.
- O token JWT expira em 2 horas e fica no `localStorage` do navegador.
- Sem `JWT_SEGREDO` no `.env`, o servidor usa um segredo padrão de desenvolvimento e mostra um aviso. Não use isso em produção.
- O arquivo `.env` está no `.gitignore`. Não envie ele para o repositório.

## Problemas comuns

- "Não foi possível usar o MySQL": confira `DB_USUARIO`, `DB_SENHA` e `DB_PORTA` no `.env` e veja se o `schema.sql` foi executado.
- "Servidor da API indisponível": a API não subiu. Rode `npm run dev` de novo e leia a mensagem de erro no terminal.
- A tela volta para o login sozinha: o token expirou ou o usuário não existe mais. Entre de novo.