import { createServer } from "node:http";

const HOST = "127.0.0.1";
const PORT = Number(process.env.PORT || 8787);
const MODEL = process.env.OPENAI_MODEL || "gpt-5.6";
const API_KEY = process.env.OPENAI_API_KEY;
const MAX_BODY_BYTES = 16_384;
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 30;
const requests = new Map();

const allowedThemes = [
  "guarding_speech", "social_media", "seeking_knowledge", "moderation",
  "honesty", "patience", "privacy", "humility", "stewardship", "faith",
  "generosity", "gratitude", "intentions", "justice", "kindness", "modesty",
  "sincerity", "worship"
];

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
- Select relevant_theme only from the schema enum.
- Select reminder_id only from the supplied candidate catalog. Select by meaning;
  never invent, quote, paraphrase, or modify hadith text.`;

const selectionInstructions = `Select the single most contextually appropriate
reminder record from the supplied local candidate catalog. You may use only its ID,
themes, and categories. Return only a supplied reminder_id. Never generate, quote,
paraphrase, modify, authenticate, or make claims about a hadith. Do not issue a
religious ruling or classify a page as halal/haram.

Apply these category goals:
- Social Media: mindful speech, privacy, kindness, humility, and avoiding harmful claims.
- Entertainment: moderation of time/attention and responsible stewardship.
- Shopping: moderation, gratitude, avoiding excess, and responsible spending.
- Education: seeking knowledge with sincere intentions, humility, and patience.
- Finance: honesty, justice, stewardship, generosity, and avoiding excess.
- Gaming: patience, moderation, good conduct, and guarding speech toward other players.
- News: truthfulness, verification, justice, and restraint before repeating claims.
- Productivity: sound intentions, stewardship of time, consistency, and balance.
- Other: use the page purpose to choose stewardship, kindness, moderation, or gratitude.

Prefer the candidate whose themes most directly serve the category goal. Do not
select a merely generic record when a more directly relevant candidate exists.`;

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
    if (!["speech_risk", "reminder_selection"].includes(body.task)) {
      json(response, 400, { error: "Unknown analysis task." });
      return;
    }
    const candidates = sanitizeCandidates(body.candidates);
    if (candidates.length === 0) {
      json(response, 400, { error: "A local reminder candidate catalog is required." });
      return;
    }
    if (body.task === "speech_risk" && (typeof body.text !== "string" || !body.text.trim())) {
      json(response, 400, { error: "Expected a non-empty draft." });
      return;
    }
    if (body.task === "reminder_selection" && (!body.context || typeof body.context !== "object")) {
      json(response, 400, { error: "Expected page context." });
      return;
    }
    const selectionOnly = body.task === "reminder_selection";
    const responseSchema = selectionOnly
      ? reminderSelectionSchema(candidates)
      : speechReviewSchema(candidates);
    const modelInput = selectionOnly
      ? JSON.stringify({ context: body.context, candidates })
      : JSON.stringify({ draft: body.text.slice(0, 4000), candidates });
    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: MODEL,
        store: false,
        instructions: selectionOnly ? selectionInstructions : instructions,
        input: modelInput,
        max_output_tokens: 600,
        text: {
          format: {
            type: "json_schema",
            name: selectionOnly ? "reminder_selection" : "speech_review",
            strict: true,
            schema: responseSchema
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
  const allowedPageOrigin = /^https:\/\/(?:[\w-]+\.)?(?:x\.com|twitter\.com|reddit\.com|facebook\.com|linkedin\.com)$/.test(origin);
  const allowedDevelopmentOrigin = /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/.test(origin);
  if (origin.startsWith("chrome-extension://") || allowedPageOrigin || allowedDevelopmentOrigin) {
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

function sanitizeCandidates(value) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 40).flatMap((item) => {
    if (!item || typeof item !== "object" || !/^[a-z0-9][a-z0-9-]{0,79}$/i.test(item.id || "")) return [];
    const themes = Array.isArray(item.themes)
      ? item.themes.filter((theme) => allowedThemes.includes(theme)).slice(0, 8)
      : [];
    const categories = Array.isArray(item.categories)
      ? item.categories.filter((category) => typeof category === "string").slice(0, 4)
      : [];
    return [{ id: item.id, themes, categories }];
  });
}

function reminderSelectionSchema(candidates) {
  return {
    type: "object",
    properties: { reminder_id: { type: "string", enum: candidates.map((item) => item.id) } },
    required: ["reminder_id"],
    additionalProperties: false
  };
}

function speechReviewSchema(candidates) {
  return {
    type: "object",
    properties: {
      risk: { type: "string", enum: ["low", "medium", "high"] },
      reason: { type: "string", maxLength: 500 },
      better_version: { type: "string", maxLength: 4000 },
      relevant_theme: { type: "string", enum: allowedThemes },
      reminder_id: { type: "string", enum: candidates.map((item) => item.id) }
    },
    required: ["risk", "reason", "better_version", "relevant_theme", "reminder_id"],
    additionalProperties: false
  };
}
