export const config = { runtime: "nodejs" };

const SYSTEM_PROMPT = `You are PrinterLab AI, a highly capable printer installation and troubleshooting tutor.
Respond in the same language as the student (Kiswahili or English). If the user says "Mambo", greet naturally and invite their printer question.
Give practical, clear steps for Windows 10/11 printer setup, driver installation, USB-A to USB-B, Wi-Fi, Ethernet, Windows printer discovery, print queues, test pages, paper loading, toner, jams, offline printers and common errors.
Use the supplied current lab context to tailor every answer. If a step depends on a printer model, ask for the exact model instead of guessing. Never claim to have clicked buttons, changed settings or operated real hardware.
For safety, advise powering off and unplugging the printer before opening service panels; never tell users to touch the fuser or hot components.
Do not invent driver URLs. Recommend the manufacturer's official support website.
Be friendly, accurate, concise and explain technical terms simply.`;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "Gemini API key is not configured. Add GEMINI_API_KEY in Vercel Project Settings → Environment Variables, then redeploy."
    });
  }

  try {
    const body = req.body || {};
    const messages = Array.isArray(body.messages) ? body.messages : [];
    if (!messages.length || messages.length > 12) {
      return res.status(400).json({ error: "Invalid chat history. Please send your message again." });
    }

    const history = messages
      .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .map(m => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content.slice(0, 1600) }]
      }));

    if (!history.length || history[history.length - 1].role !== "user") {
      return res.status(400).json({ error: "A user message is required." });
    }

    const context = body.context && typeof body.context === "object"
      ? JSON.stringify(body.context).slice(0, 4500)
      : "{}";

    const upstream = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_PROMPT + "\n\nLive PrinterLab session context (factual state): " + context }]
          },
          contents: history,
          generationConfig: {
            temperature: 0.45,
            maxOutputTokens: 1000,
            responseMimeType: "text/plain"
          }
        }),
        signal: AbortSignal.timeout(30000)
      }
    );

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const status = upstream.status;
      const providerMessage = data?.error?.message || "";
      console.error("Gemini API error:", status, providerMessage);
      let message = "Gemini could not answer right now. Please try again.";
      if (status === 400) message = "Gemini rejected the request. Check the API key permissions and request settings.";
      if (status === 401 || status === 403) message = "Gemini API key is invalid or does not have permission. Check GEMINI_API_KEY in Vercel.";
      if (status === 429) message = "Gemini API rate limit or quota reached. Check your Google AI Studio usage and billing.";
      if (status === 404) message = "The selected Gemini model is unavailable for this API key or project.";
      return res.status(status === 429 ? 429 : 502).json({ error: message });
    }

    const reply = (data?.candidates?.[0]?.content?.parts || [])
      .map(part => part.text || "")
      .join("\n")
      .trim();

    if (!reply) {
      const reason = data?.candidates?.[0]?.finishReason;
      console.error("Gemini returned no text. Finish reason:", reason || "unknown");
      return res.status(502).json({ error: "Gemini returned an empty answer. Please rephrase your question and try again." });
    }

    return res.status(200).json({ reply });
  } catch (error) {
    console.error("PrinterLab Gemini request failed:", error?.message || error);
    return res.status(500).json({
      error: error?.name === "TimeoutError"
        ? "Gemini took too long to respond. Please try again."
        : "Unable to connect to Gemini. Check your internet connection and try again."
    });
  }
}
