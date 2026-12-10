/**
 * Testa a configuração de e-mail da API sem passar pelo app.
 *
 *   npm run testar-email voce@email.com
 *
 * Confere a conexão com o servidor SMTP do .env (SMTP_HOST, SMTP_PORT,
 * SMTP_USER, SMTP_PASS) e manda um e-mail de teste pelo mesmo emailService que
 * a recuperação de senha usa. Se falhar, mostra o erro e o que costuma causá-lo.
 */
require('dotenv').config();
const nodemailer = require('nodemailer');
const { sendEmail } = require('../src/services/emailService');

// Códigos de erro do nodemailer e o que costuma causar cada um
const DICAS = {
  EAUTH: 'Usuário ou senha recusados. No Gmail, SMTP_PASS precisa ser uma "senha de app" (16 letras, sem espaços), com a verificação em duas etapas ligada.',
  ETIMEDOUT: 'A conexão não respondeu. A rede ou o servidor de hospedagem pode estar bloqueando a porta de e-mail (SMTP).',
  ECONNECTION: 'Não foi possível conectar. Confira SMTP_HOST e SMTP_PORT, ou se a rede bloqueia a porta de e-mail.',
  ESOCKET: 'Falha na conexão segura. Na porta 587 use SMTP_SECURE=false; na 465, SMTP_SECURE=true.',
  EDNS: 'Endereço do servidor não encontrado. Confira SMTP_HOST (ex.: smtp.gmail.com).',
  EENVELOPE: 'Endereço de destino ou remetente inválido. Confira o e-mail informado e o MAIL_FROM.',
};

async function main() {
  const destino = process.argv[2];
  if (!destino || !destino.includes('@')) {
    console.log('Uso: npm run testar-email voce@email.com');
    process.exit(1);
  }

  if (!process.env.SMTP_HOST) {
    console.log('⚠️  SMTP_HOST está vazio no .env: o envio vai para o Ethereal, uma caixa de TESTE.');
    console.log('   Nenhum e-mail chega de verdade; o link para ver a mensagem aparece abaixo.\n');
  } else {
    console.log(`Servidor: ${process.env.SMTP_HOST}:${process.env.SMTP_PORT || 587} · usuário: ${process.env.SMTP_USER || '(vazio)'}`);
    // verify() só conecta e autentica, sem enviar: separa erro de conexão de erro de envio
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_SECURE === 'true',
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      connectionTimeout: 15000,
    });
    await transporter.verify();
    console.log('1. Conexão e login no servidor de e-mail: ok');
  }

  await sendEmail({
    to: destino,
    subject: 'Teste de e-mail - Planeja',
    html: '<p>Se você recebeu este e-mail, o envio da API do Planeja está funcionando. ✅</p>',
  });
  console.log(`2. E-mail de teste enviado para ${destino}. Confira a caixa de entrada (e o spam).`);
}

main().catch((erro) => {
  console.error(`\n❌ Falhou: ${erro.message}`);
  const dica = DICAS[erro.code];
  if (dica) console.error(`   Dica: ${dica}`);
  process.exit(1);
});
