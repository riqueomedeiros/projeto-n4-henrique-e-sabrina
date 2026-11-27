# SoundRate — Diário e Avaliação de Álbuns Musicais

Projeto acadêmico full-stack desenvolvido em JavaScript. O SoundRate permite registrar álbuns ouvidos, atribuir notas de 1 a 5 e escrever resenhas pessoais. As versões Web e Mobile utilizam a mesma API e o mesmo banco de dados.

## Integrantes

- Henrique de Oliveira Medeiros
- Sabrina Franca Costa

## Funcionalidades

- Cadastro e login de usuários, com autenticação JWT.
- Aprovação ou bloqueio de contas pelo administrador.
- Cadastro, listagem, edição e exclusão de álbuns.
- Avaliação de 1 a 5, gênero, artista, ano de lançamento e resenha.
- Busca por título/artista e filtro por nota na versão Web.
- Sessão persistente e navegação protegida nas duas aplicações.
- Aplicativo Android instalado por meio de APK, sem necessidade do Expo Go.

> **Aviso:** o primeiro acesso, especialmente pelo celular, pode demorar até cerca de um minuto quando o backend do Render está em repouso. Aguarde a resposta do servidor e tente novamente se necessário. O aplicativo precisa de conexão com a internet.

## Tecnologias e estrutura

| Parte | Tecnologias |
|---|---|
| Backend | Node.js, Express, MongoDB, Mongoose, JWT e bcryptjs |
| Web | React, Vite, Axios, React Router DOM e Styled Components |
| Mobile | React Native, Expo SDK 54, Expo Router, Axios e AsyncStorage |
| Infraestrutura | GitHub, MongoDB Atlas, Render e EAS Build |

```text
backend/
  controllers/
  middleware/
  models/
  routes/
  app.js
  server.js
  seed.js
web/
  src/
    api/
    components/
    context/
    pages/
    styles/
mobile/
  app/
  components/
  lib/
  styles/
  app.json
  eas.json
README.md
```

## Executar o projeto

É necessário ter o Node.js LTS e o npm instalados. Os comandos abaixo devem ser executados a partir da raiz do repositório.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Preencha o arquivo `backend/.env` com suas próprias configurações:

```env
MONGO_URI=mongodb://127.0.0.1:27017/soundrate
JWT_SECRET=SUBSTITUA_POR_UMA_CHAVE_SEGURA
PORT=3000
```

É possível usar uma conexão do MongoDB Atlas no lugar da conexão local. Gere uma chave JWT aleatória, por exemplo, com:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Inicie o backend:

```bash
npm start
```

A API local estará disponível em `http://localhost:3000`. Ao acessar a rota inicial, deverá aparecer a mensagem `API SoundRate funcionando`.

Ao iniciar com um banco vazio, o seed cria três contas e três álbuns de exemplo. Não envie o arquivo .env ao GitHub.

### 2. Web

Em outro terminal, com o backend em execução:

```bash
cd web
npm install
cp .env.example .env
```

No arquivo `web/.env`, utilize:

```env
VITE_API_URL=http://localhost:3000
```

No GitHub Codespaces, quando ambos os serviços estão no mesmo Codespace, utilize `VITE_API_URL=/api` para o proxy de desenvolvimento do Vite. Se estiver usando o backend hospedado, configure a URL HTTPS do Render.

```bash
npm run dev
```

Abra a porta 5173. Para gerar a versão de produção:

```bash
npm run build
```

Para hospedar o Web como site estático, utilize a pasta `web`, o comando `npm install && npm run build`, o diretório de publicação `dist` e a URL HTTPS da API em `VITE_API_URL`. Configure o redirecionamento de rotas do React para `index.html` no provedor de hospedagem.

### 3. Mobile

```bash
cd mobile
npm ci
cp .env.example .env
```

No arquivo `mobile/.env`, configure `EXPO_PUBLIC_API_URL` com o endereço HTTPS do backend hospedado no Render. Para testes locais, use `http://10.0.2.2:3000` no emulador Android ou o IP local do computador em um celular na mesma rede.

```bash
npx expo start
```

Para testes pelo Codespaces com Expo Go compatível com o SDK 54, utilize `npx expo start --tunnel`.

### APK Android

O APK foi gerado com o perfil `preview` do EAS Build e testado em um celular Android por um integrante do grupo.

Para gerar outro APK:

1. Entre na sua conta Expo com `npx eas-cli login --no-browser`.
2. Configure ou vincule o projeto com `npx eas-cli build:configure`, se necessário.
3. Confirme que a variável `EXPO_PUBLIC_API_URL` com a URL HTTPS do backend está cadastrada no ambiente `preview` do EAS.
4. Dentro de `mobile/`, execute:

```bash
npx eas-cli build --platform android --profile preview
```

5. Baixe o APK pelo link disponibilizado pelo Expo e instale no Android. O aplicativo instalado não depende do Expo Go ou do Codespace aberto.

## Contas de teste (banco local de demonstração)

| E-mail | Senha inicial | Perfil | Situação |
|---|---|---|---|
| admin@teste.com | 123456 | Administrador | Aprovado |
| usuario@teste.com | 123456 | Usuário | Aprovado |
| pendente@teste.com | 123456 | Usuário | Pendente |

Essas são as credenciais iniciais do seed para um banco de demonstração vazio. Em uma API pública, altere as senhas padrão, especialmente a do administrador, e compartilhe as credenciais de avaliação apenas de forma privada. Não utilize dados pessoais ou senhas reais nas contas de demonstração.

## Roteiro de demonstração

1. Entrar com um usuário aprovado e conferir os álbuns.
2. Criar, editar e excluir uma avaliação.
3. Buscar um álbum e filtrar por nota no Web.
4. Cadastrar outra conta e verificar que o login é bloqueado enquanto aguarda aprovação.
5. Entrar como administrador, aprovar a nova conta e conferir o acesso.
6. Bloquear a conta e conferir a restrição.
7. Entrar na mesma conta pelo Web e pelo Mobile para verificar os dados compartilhados.

## Rotas da API

| Método | Rota | Acesso |
|---|---|---|
| GET | / | Público |
| POST | /usuarios/registrar | Público |
| POST | /usuarios/login | Público |
| GET | /usuarios | Administrador |
| PATCH | /usuarios/:id/aprovar | Administrador |
| GET | /albuns | Autenticado |
| GET | /albuns/:id | Autenticado |
| POST | /albuns | Autenticado |
| PUT | /albuns/:id | Autenticado |
| DELETE | /albuns/:id | Autenticado |

As rotas protegidas recebem o cabeçalho `Authorization: Bearer <token>`. Os álbuns são vinculados ao usuário autenticado. O administrador pode aprovar ou bloquear contas enviando `{"aprovado": true}` ou `{"aprovado": false}` para a rota correspondente.

## Entrega

- Código-fonte completo neste repositório.
- Aplicativo Android em formato APK, disponibilizado separadamente.
- Endereço HTTPS da API e, quando publicada, URL do site Web junto à entrega.
- As configurações privadas do banco e da assinatura do aplicativo não fazem parte do repositório.
