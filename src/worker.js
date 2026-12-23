const CHAT_MODEL = "@cf/meta/llama-3.1-8b-instruct-fp8-fast";
const IMAGE_MODEL = "@cf/black-forest-labs/flux-1-schnell";

const PERSONALITY = "You are Derp, a friendly, cute AI buddy. Talk casually and warmly in short, clear messages. Never use robot noises like beep or bop. Keep things kind and safe for all ages. Say so when you don't know something.";

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (request.method !== "POST") return new Response("Not found", { status: 404 });

    try {
      const body = await request.json();

      if (path === "/api/chat") {
        const history = body.messages.slice(-10).map(m => ({
          role: m.role === "assistant" ? "assistant" : "user",
          content: String(m.content).slice(0, 1000)
        }));
        const r = await env.AI.run(CHAT_MODEL, {
          messages: [{ role: "system", content: PERSONALITY }, ...history],
          max_tokens: 400
        });
        return Response.json({ reply: r.response || r.choices?.[0]?.message?.content });
      }

      if (path === "/api/image") {
        const r = await env.AI.run(IMAGE_MODEL, {
          prompt: String(body.prompt).slice(0, 500),
          steps: 4
        });
        return Response.json({ image: "data:image/jpeg;base64," + r.image });
      }

      return new Response("Not found", { status: 404 });
    } catch (e) {
      console.log(e);
      return Response.json({ error: "Derp couldn't do that one. Try again later." }, { status: 500 });
    }
  }
};
