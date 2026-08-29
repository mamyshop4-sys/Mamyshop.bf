# Serverless function for Vercel (api/chat.js)
// This example proxies user messages to OpenAI Chat Completions API.
// Set environment variable OPENAI_API_KEY in your deployment (Vercel/Netlify).

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const { message, cart } = req.body || {};
    if (!message || typeof message !== 'string') return res.status(400).json({ error: 'Missing message' });

    // System prompt in French
    const system = `Vous êtes l'assistant de Mamy Shop. Répondez en français, aidez l'utilisateur à connaître les tailles, disponibilités, et proposez d'ajouter les articles du panier à la commande. Soyez poli et concis.`;

    const messages = [
      { role: 'system', content: system },
      { role: 'user', content: message }
    ];

    // Optionally provide cart context (brief)
    if (Array.isArray(cart) && cart.length) {
      const items = cart.map((it, i) => `${i + 1}. ${it.name}`).join('\n');
      messages.push({ role: 'system', content: `Contexte panier:\n${items}` });
    }

    const resp = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({ model: 'gpt-3.5-turbo', messages, max_tokens: 400 })
    });

    if (!resp.ok) {
      const errText = await resp.text();
      console.error('OpenAI error', errText);
      return res.status(502).json({ error: 'OpenAI error', details: errText });
    }

    const data = await resp.json();
    const reply = data.choices?.[0]?.message?.content || '';
    return res.status(200).json({ reply });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
}
