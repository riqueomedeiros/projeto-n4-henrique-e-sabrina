import { createGlobalStyle } from 'styled-components';

const GlobalStyle = createGlobalStyle`
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: Arial, Helvetica, sans-serif;
    color: #29263b;
    background: #f4f3f8;
    line-height: 1.5;
  }
  #root { min-height: 100vh; display: flex; flex-direction: column; }
  main { flex: 1; width: min(1100px, 100%); margin: 0 auto; padding: 28px 20px; }
  h1, h2, h3, p { margin: 0 0 12px; }
  h1 { font-size: 28px; }
  a { color: #6545bb; }
  button, input, select, textarea { font: inherit; }
  button {
    background: #6545bb;
    color: white;
    border: 1px solid transparent;
    border-radius: 8px;
    padding: 10px 16px;
    font-weight: bold;
    cursor: pointer;
  }
  button:hover { filter: brightness(0.93); }
  button:disabled { opacity: 0.6; cursor: not-allowed; }
  button.secundario { background: #ede9f6; color: #4f3987; }
  button.perigo { background: #a92e48; }
  input, select, textarea {
    width: 100%;
    padding: 10px 12px;
    border: 1px solid #d4d0e0;
    border-radius: 8px;
    background: #fff;
    color: #29263b;
  }
  input:focus, select:focus, textarea:focus, button:focus-visible, a:focus-visible {
    outline: 2px solid #916bdb;
    outline-offset: 2px;
  }
  label { display: flex; flex-direction: column; gap: 6px; font-weight: bold; }
  form { display: grid; gap: 14px; }
  textarea { resize: vertical; min-height: 90px; }
  .painel {
    background: #fff;
    border: 1px solid #e3e0ed;
    border-radius: 14px;
    padding: 24px;
    margin-bottom: 20px;
  }
  .autenticacao { max-width: 460px; margin: 30px auto; }
  .acoes { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
  .grade { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; }
  .erro { background: #fff0f2; color: #9a2040; padding: 12px; border-radius: 8px; }
  .sucesso { background: #e8f7ed; color: #24593b; padding: 12px; border-radius: 8px; }
  .descricao { color: #656176; }
  .resenha { white-space: pre-wrap; overflow-wrap: anywhere; }
  .nota { font-weight: bold; color: #795516; }
  .lista { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px; }
  .lista .painel { margin-bottom: 0; overflow-wrap: anywhere; }
  .cabecalho { margin-bottom: 20px; }
  .tabela { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; text-align: left; }
  th, td { padding: 12px 10px; border-bottom: 1px solid #eeeaf5; }
  th { background: #f5f2fa; }
  footer { text-align: center; padding: 20px; border-top: 1px solid #e3e0ed; color: #656176; font-size: 14px; }
  @media (max-width: 600px) {
    main { padding: 20px 14px; }
    .painel { padding: 18px; }
  }
`;

export default GlobalStyle;
