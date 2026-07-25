import { createServer } from "node:http";

const HOST = "127.0.0.1";
const PORT = Number(process.env.PORT || 8787);
const MODEL = process.env.OPENAI_MODEL || "gpt-5.6";
const API_KEY = process.env.OPENAI_API_KEY;
const MAX_BODY_BYTES = 16_384;
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 30;
const requests = new Map();

const schema = {
  type: "object",
  properties: {
    risk: { type: "string", enum: ["low", "medium", "high"] },
    reason: { type: "string", maxLength: 500 },
    better_version: { type: "string", maxLength: 4000 },
    relevant_theme: {
      type: "string",
      enum: [
        "guarding_speech", "social_media", "seeking_knowledge", "moderation",
        "honesty", "patience", "privacy", "humility", "stewardship"
      ]
    }
  },
  required: ["risk", "reason", "better_version", "relevant_theme"],
  additionalProperties: false
};

const instructions = `You analyze a public social-media draft immediately before posting.
Evaluate only these risks: directed insults or humiliation, anger-driven language,
bullying or harassment, exposing private information, clearly presented unverified
claims, arrogance/showing off, unnecessary arguments, oversharing, and long-term
reputation risk.

Important calibration:
- Do not flag a negative adjective merely because it appears. "Cars are beautifully
  stupid" is an opinion about objects and is low risk.
- Distinguish criticism of an idea/product/object from attacks on a person.
- Do not evaluate theology or faith accuracy. Do not issue religious rulings, label
  anything halal/haram, accuse anyone of sin, or generate/paraphrase hadith.
- Use high only for clear person-directed abuse, threats, harassment, or private-data
  exposure. Use medium for a meaningful but non-severe concern. Otherwise use low.
- The reason must be neutral, specific, and brief.
- For medium/high, better_version must be a complete, grammatical, natural rewrite
  that preserves the author's core point while removing the risk. Never fabricate
  facts. For low risk, return the original draft unchanged as better_version.
- Select relevant_theme only from the schema enum.`;

const server = createServer(async (request, response) => {
  applyCors(request, response);
  if (request.method === "OPTIONS") {
    response.writeHead(204).end();
    return;
  }
  if (request.method === "GET" && request.url === "/health") {
    json(response, API_KEY ? 200 : 503, { ok: Boolean(API_KEY), model: MODEL });
    return;
  }
  if (request.method !== "POST" || request.url !== "/analyze") {
    json(response, 404, { error: "Not found" });
    return;
  }
  if (!API_KEY) {
    json(response, 503, { error: "OPENAI_API_KEY is not configured on the proxy." });
    return;
  }
  if (!allowRequest(request.socket.remoteAddress || "local")) {
    json(response, 429, { error: "Rate limit exceeded" });
    return;
  }

  try {
    const body = await readJson(request);
    if (body.task !== "speech_risk" || typeof body.text !== "string" || !body.text.trim()) {
      json(response, 400, { error: "Expected a non-empty speech_risk draft." });
      return;
    }
    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: MODEL,
        store: false,
        instructions,
        input: body.text.slice(0, 4000),
        max_output_tokens: 600,
        text: {
          format: {
            type: "json_schema",
            name: "speech_review",
            strict: true,
            schema
          }
        }
      })
    });
    const payload = await upstream.json();
    if (!upstream.ok) {
      json(response, upstream.status, { error: payload?.error?.message || "OpenAI request failed." });
      return;
    }
    const outputText = payload.output
      ?.flatMap((item) => item.content || [])
      .find((item) => item.type === "output_text")?.text;
    if (typeof outputText !== "string") throw new Error("The model returned no structured text.");
    json(response, 200, JSON.parse(outputText));
  } catch (error) {
    const tooLarge = error instanceof Error && error.message === "BODY_TOO_LARGE";
    json(response, tooLarge ? 413 : 502, { error: tooLarge ? "Request too large" : "Analysis failed" });
  }
});

server.listen(PORT, HOST, () => {
  console.info(`Mindful Web AI proxy listening at http://${HOST}:${PORT}`);
  console.info(`Model: ${MODEL}; API key configured: ${Boolean(API_KEY)}`);
});

function applyCors(request, response) {
  const origin = request.headers.origin || "";
  if (origin.startsWith("chrome-extension://") || /^https?:\/\/localhost(?::\d+)?$/.test(origin)) {
    response.setHeader("Access-Control-Allow-Origin", origin);
    response.setHeader("Vary", "Origin");
  }
  response.setHeader("Access-Control-Allow-Headers", "Content-Type");
  response.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
}

function json(response, status, value) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(value));
}

async function readJson(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new Error("BODY_TOO_LARGE");
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function allowRequest(key) {
  const now = Date.now();
  const existing = requests.get(key);
  if (!existing || now - existing.startedAt >= WINDOW_MS) {
    requests.set(key, { startedAt: now, count: 1 });
    return true;
  }
  existing.count += 1;
  return existing.count <= MAX_REQUESTS_PER_WINDOW;
}
