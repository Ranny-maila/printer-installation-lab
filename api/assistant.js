export const config = { runtime: "nodejs" };

const SYSTEM_PROMPT = `You are PrinterLab AI, a patient expert tutor for a printer installation training simulator.
Help students install, configure, connect and troubleshoot printers. Explain clearly in the language the student uses (English or Kiswahili). Prefer short numbered steps and ask only one clarifying question when needed.
Use the supplied live lab context to tailor advice. Never claim you changed the simulator or performed an action. You are an assistant, not the operating system or a real printer.
Cover printer hardware, USB-A/USB-B, Wi-Fi, Ethernet, drivers, Windows 11 Printers & scanners, print queues, paper, toner, jams, offline states and test printing.
If a step is unsafe, tell the student to power off and unplug the printer before opening service panels; never advise touching fuser/heating components.
If the printer model is unknown, ask for its exact make/model. Avoid inventing driver download URLs; direct students to the manufacturer's official support site.
Keep answers practical and beginner-friendly.`;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }
  try {
    const token = req.headers["x-vercel-oidc-token"] || process.env.AI_GATEWAY_API_KEY;
    if (!token) return res.status(503).json({ error: "AI Gateway authentication is not configured for this deployment." });
    const body = req.body || {};
    const messages = Array.isArray(body.messages) ? body.messages : [];
    if (!messages.length || messages.length > 12) return res.status(400).json({ error: "Send between 1 and 12 chat messages." });
    const safeMessages = messages
      .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .map(m => ({ role: m.role, content: m.content.slice(0, 1200) }));
    if (!safeMessages.length || safeMessages[safeMessages.length - 1].role !== "user") return res.status(400).json({ error: "A user message is required." });
    const context = body.context && typeof body.context === "object" ? JSON.stringify(body.context).slice(0, 5000) : "{}";
    const upstream = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "alibaba/qwen3.7-flash",
        messages: [
          { role: "system", content: SYSTEM_PROMPT + "\n\nCurrent PrinterLab session context (treat as factual state only): " + context },
          ...safeMessages
        ],
        temperature: 0.35,
        max_tokens: 900
      })
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error("PrinterLab AI Gateway error:", upstream.status, data?.error?.message || "Request failed");
      return res.status(upstream.status === 401 || upstream.status === 403 ? 503 : 502).json({
        error: upstream.status === 402 ? "AI Gateway needs credits or billing setup." : "AI service could not complete the request. Please try again."
      });
    }
    const reply = data?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) return res.status(502).json({ error: "AI returned an empty response. Please try again." });
    return res.status(200).json({ reply: reply.trim() });
  } catch (error) {
    console.error("PrinterLab AI request failed:", error?.message || error);
    return res.status(500).json({ error: "Unexpected AI service error. Please try again." });
  }
}
