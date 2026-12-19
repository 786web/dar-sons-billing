type RequestLike = { method?: string; body?: { field?: string; answer?: string } | string };
type ResponseLike = { status: (code: number) => ResponseLike; json: (value: unknown) => void };

export default async function handler(req: RequestLike, res: ResponseLike) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(503).json({ error: "AI is not configured yet. Add GEMINI_API_KEY in Vercel." });

  let body: { field?: string; answer?: string };
  try {
    body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
  } catch {
    return res.status(400).json({ error: "Invalid request" });
  }
  const allowed = ["name", "phone", "address", "transport"];
  const field = typeof body.field === "string" ? body.field : "";
  const answer = typeof body.answer === "string" ? body.answer.trim().slice(0, 500) : "";
  if (!allowed.includes(field) || !answer) return res.status(400).json({ error: "A valid field and answer are required" });

  const prompt = [
    "You are the polite Urdu order assistant for Dar Sons & Company in Pakistan.",
    "Understand the customer's spoken Urdu, Roman Urdu, or English answer and normalize it for the given order field.",
    "Do not invent missing details. Preserve names and addresses as spoken. For phone numbers, preserve all digits and country code if present.",
    "Reply briefly and naturally in Urdu script, acknowledging the answer and inviting the next detail.",
    "Return only valid JSON with exactly two string properties: value and reply.",
    "Field: " + field,
    "Customer answer: " + answer
  ].join("\n");

  try {
    const upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + encodeURIComponent(apiKey), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.2 }
      })
    });
    const payload = await upstream.json();
    if (!upstream.ok) {
      console.error("Gemini request failed:", upstream.status, payload?.error?.message || "unknown error");
      return res.status(502).json({ error: "AI request failed. Please try again." });
    }
    const output = payload?.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || "").join("").trim();
    if (!output) return res.status(502).json({ error: "AI returned an empty response" });
    const parsed = JSON.parse(output);
    return res.status(200).json({
      value: typeof parsed.value === "string" ? parsed.value.slice(0, 500) : answer,
      reply: typeof parsed.reply === "string" ? parsed.reply.slice(0, 300) : "شکریہ۔ اگلی تفصیل بتائیے۔"
    });
  } catch (error) {
    console.error("Gemini assistant error:", error);
    return res.status(502).json({ error: "AI service is temporarily unavailable" });
  }
}
