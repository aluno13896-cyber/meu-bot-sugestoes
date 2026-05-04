import nacl from 'tweetnacl';

export default async function handler(req, res) {
  // 1. Verificação de Segurança (Obrigatório para a Vercel)
  const PUBLIC_KEY = process.env.DISCORD_PUBLIC_KEY;
  const signature = req.headers['x-signature-ed25519'];
  const timestamp = req.headers['x-signature-timestamp'];
  const body = JSON.stringify(req.body);

  if (!signature || !timestamp) return res.status(401).end('Missing signatures');

  const isVerified = nacl.sign.detached.verify(
    Buffer.from(timestamp + body),
    Buffer.from(signature, 'hex'),
    Buffer.from(PUBLIC_KEY, 'hex')
  );

  if (!isVerified) return res.status(401).end('Invalid request signature');

  // 2. Responder ao PING do Discord
  if (req.body.type === 1) return res.status(200).json({ type: 1 });

  // 3. Lógica do Comando /sugerir
  if (req.body.type === 2 && req.body.data.name === 'sugerir') {
    const sugestao = req.body.data.options[0].value;
    const user = req.body.member.user.username;

    // Enviar para o teu Webhook (Canal Privado)
    await fetch(process.env.WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        embeds: [{
          title: "📌 Nova Sugestão",
          description: sugestao,
          color: 5814783,
          footer: { text: `Enviado por: ${user}` }
        }]
      })
    });

    return res.status(200).json({
      type: 4,
      data: { content: "✅ **Obrigado!** A tua sugestão foi enviada aos administradores." }
    });
  }

  return res.status(404).json({ error: "Not found" });
}
