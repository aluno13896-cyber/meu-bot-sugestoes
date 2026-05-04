import nacl from 'tweetnacl';

export default async function handler(req, res) {
  const PUBLIC_KEY = process.env.DISCORD_PUBLIC_KEY;
  const signature = req.headers['x-signature-ed25519'];
  const timestamp = req.headers['x-signature-timestamp'];
  const body = JSON.stringify(req.body);

  // Verificação de segurança do Discord
  const isVerified = nacl.sign.detached.verify(
    Buffer.from(timestamp + body),
    Buffer.from(signature, 'hex'),
    Buffer.from(PUBLIC_KEY, 'hex')
  );

  if (!isVerified) return res.status(401).end('Invalid request signature');

  // Responder ao PING do Discord (necessário para ativar o URL)
  if (req.body.type === 1) return res.status(200).json({ type: 1 });

  // Lógica da Sugestão
  if (req.body.type === 2 && req.body.data.name === 'sugerir') {
    const sugestao = req.body.data.options[0].value;
    const user = req.body.member.user.username;

    // Enviar para o teu Webhook (o canal privado)
    await fetch(process.env.WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: `**Sugestão de ${user}:** ${sugestao}` })
    });

    return res.status(200).json({
      type: 4,
      data: { content: "✅ Sugestão enviada com sucesso!" }
    });
  }
      }
  
