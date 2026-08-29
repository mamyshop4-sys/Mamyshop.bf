# Mamyshop.bf

Site statique pour Mamy Shop avec un assistant IA intégré (exemple serverless proxy vers OpenAI).

Contents:
- index.html
- css/styles.css
- js/main.js
- api/chat.js (Vercel serverless example)
- assets/ (placeholder images)

Quick start (recommended: Vercel)
1. Fork/clone this repository or use it directly in Vercel.
2. Add an environment variable named OPENAI_API_KEY with your OpenAI API key in the Vercel project settings.
3. Deploy: Vercel will automatically detect the project and deploy both the static site and the serverless function (api/chat).

Notes
- The chat widget calls /api/chat which proxies to OpenAI. The API key must be set on the server side only.
- For Netlify, you can adapt the function to netlify/functions/ and set the env var in site settings.

Security
- Do NOT commit your OpenAI API key. Use deployment platform secrets.
- Consider adding rate limiting, input sanitization and content moderation depending on usage.

Alternatives
- If you prefer a hosted chat widget (Tidio, Crisp), replace the chat UI with the provider's snippet.
- For WhatsApp automation (inbound bot) you will need a WhatsApp Business API provider (e.g., Twilio) and backend logic.

