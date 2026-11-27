# SoundRate — Diário e Avaliação de Álbuns Musicais

Projeto acadêmico full-stack para registrar álbuns ouvidos, atribuir notas de 1 a 5 e escrever resenhas pessoais.

## Integrantes

- Henrique de Oliveira Medeiros
- Sabrina Franca Costa

## Etapa 1 — Backend

API REST em JavaScript, Node.js, Express, MongoDB e Mongoose. Autenticação com JWT e senhas protegidas com bcryptjs. Não há upload de imagens.

## Como executar

1. Instale o Node.js LTS e configure um MongoDB local ou Atlas.
2. Na raiz do repositório, execute:

```bash
node setup-backend.js
cd backend
npm install
```

3. Copie o arquivo `.env.example` para `.env`. No Windows (PowerShell), use `Copy-Item .env.example .env`; no Linux/macOS, use `cp .env.example .env`.
4. Configure MONGO_URI com a conexão do seu banco e JWT_SECRET com uma chave longa e aleatória (por exemplo, gere com `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`). Não publique o arquivo .env.
5. Execute `npm start`. A API estará em http://localhost:3000.

Ao conectar a um banco sem usuários, o seed cria três contas e três álbuns de exemplo pertencentes ao usuário aprovado. Utilize um banco exclusivo para testes: as contas abaixo têm senhas públicas e não devem ser utilizadas em produção.

## Logins de teste

| Email | Senha | Perfil | Aprovado |
|---|---|---|---|
| admin@teste.com | 123456 | Admin | Sim |
| usuario@teste.com | 123456 | Usuário | Sim |
| pendente@teste.com | 123456 | Usuário | Não |

## Aprovação de login

Todo cadastro novo fica pendente. O login com credenciais corretas de uma conta não aprovada retorna HTTP 403. O administrador entra em sua conta, lista os usuários e envia PATCH /usuarios/:id/aprovar com o JSON `{"aprovado": true}` para liberar ou `{"aprovado": false}` para bloquear. O bloqueio também impede o uso de tokens já emitidos. Somente o administrador pode fazer essas operações.

Nas rotas protegidas, envie o header Authorization: Bearer seguido do token recebido no login. Cada usuário gerencia apenas seus próprios álbuns.

## Rotas da API

| Método | Rota | Acesso |
|---|---|---|
| POST | /usuarios/registrar | Público |
| POST | /usuarios/login | Público |
| GET | /usuarios | Admin |
| PATCH | /usuarios/:id/aprovar | Admin |
| GET | /albuns | Autenticado |
| GET | /albuns/:id | Autenticado |
| POST | /albuns | Autenticado |
| PUT | /albuns/:id | Autenticado |
| DELETE | /albuns/:id | Autenticado |

Cadastro: nome, email, senha. Login: email, senha. Álbum: titulo, artista, genero, anoLancamento, nota e resenha.

## Web — etapa futura

O frontend Web será criado com React, Vite, Axios, React Router DOM e Styled Components. Terá login, cadastro, logout, rotas privadas, listagem de álbuns, criação, edição, exclusão, avaliações e painel de aprovação de usuários para o admin.

Após a criação da pasta frontend-web, executar:

```bash
cd frontend-web
npm install
npm run dev
```

Para gerar o build Web, utilizar `npm run build`.

## Mobile — etapa futura

O aplicativo será desenvolvido com React Native, Expo, Expo Router e Axios, em JavaScript. Terá cadastro, login, logout, gerenciamento dos álbuns e painel administrativo de aprovação.

Após a criação da pasta mobile, executar:

```bash
cd mobile
npm install
npx expo start
```

No emulador Android, utilizar http://10.0.2.2:3000 como URL da API. No celular físico, utilizar o IP local do computador com a porta 3000, na mesma rede.

### Build do APK (quando o aplicativo estiver implementado)

1. Configure a URL da API para um servidor acessível pelo dispositivo.
2. No diretório mobile, entre em uma conta Expo com `npx eas-cli login`.
3. Execute `npx eas-cli build:configure`.
4. No eas.json, configure o perfil de build preview para APK:

```json
{
  "build": {
    "preview": {
      "android": { "buildType": "apk" }
    }
  }
}
```

5. Execute `npx eas-cli build --platform android --profile preview`.
6. Baixe o APK pelo link fornecido após a conclusão do build.

Nesta etapa apenas o backend está implementado. Os comandos Web e Mobile são orientações para as próximas etapas.
