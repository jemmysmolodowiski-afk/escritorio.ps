import app from "./app.js";
import "./banco/conexao.js";

const PORTA = Number(process.env.PORTA) || 3001;

app.listen(PORTA, () => {
  console.log(`API Escritório PS rodando em http://localhost:${PORTA}`);
});
