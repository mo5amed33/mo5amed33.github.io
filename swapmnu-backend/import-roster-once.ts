// GENERATED single-file bundle of functions/import-roster-once/index.ts +
// functions/_shared/util.ts for dashboard paste-deploy. DO NOT EDIT;
// edit the sources and re-run scripts/bundle-functions.mjs.
import { createClient } from "jsr:@supabase/supabase-js@2";

// Shared helpers for SwapMNU Edge Functions. Secrets come from function env
// (Supabase dashboard -> Edge Functions -> Secrets). NEVER hardcode keys here,
// and never send service-role / pepper / Gemini keys to the browser.
//
// Required secrets:
//   SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (auto-provided)
//   ROSTER_PEPPER   - long random string, HMAC key for university codes.
//                     PERMANENT: changing/losing it breaks verify + login for
//                     every student (internal email is derived from it).
//   GEMINI_API_KEY  - Google AI Studio free key (assistant only, optional)
//   ALLOWED_ORIGIN  - optional, comma-separated frontend origins for CORS.
//                     Unset = "*" (demo). Set to the Vercel domain at launch.

// ---------- CORS ----------
// CORS is a browser-only control; the real gates are auth + rate limits.
// When ALLOWED_ORIGIN is set, only listed origins get an ACAO header back.
function corsHeaders(req?: Request): Record<string, string> {
  const allowed = (Deno.env.get("ALLOWED_ORIGIN") ?? "")
    .split(",").map((s) => s.trim()).filter(Boolean);
  const origin = req?.headers.get("Origin") ?? "";
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
  if (allowed.length === 0) headers["Access-Control-Allow-Origin"] = "*";
  else if (origin && allowed.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

function json(body: unknown, status = 200, req?: Request): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders(req),
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

/** OPTIONS preflight, or 405 for anything that is not POST. Null = proceed. */
function methodGate(req: Request): Response | null {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders(req) });
  }
  if (req.method !== "POST") return json({ error: "غير متاح" }, 405, req);
  return null;
}

/** Parse a JSON body with a hard size cap. Null = invalid/oversized. */
async function readJson(
  req: Request,
  maxBytes = 16_384,
): Promise<Record<string, unknown> | null> {
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > maxBytes) return null;
  const text = await req.text().catch(() => "");
  if (!text || text.length > maxBytes) return null;
  try {
    const parsed = JSON.parse(text);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed as Record<string, unknown>
      : null;
  } catch {
    return null;
  }
}

// ---------- hashing ----------
const enc = new TextEncoder();

async function hmacHex(key: string, msg: string): Promise<string> {
  const k = await crypto.subtle.importKey(
    "raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", k, enc.encode(msg));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function sha256Hex(msg: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", enc.encode(msg));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Constant-time string compare (via fixed-length digests). */
async function safeEqual(a: string, b: string): Promise<boolean> {
  const ha = await sha256Hex(a);
  const hb = await sha256Hex(b);
  let diff = 0;
  for (let i = 0; i < ha.length; i++) diff |= ha.charCodeAt(i) ^ hb.charCodeAt(i);
  return diff === 0;
}

function pepper(): string {
  const p = Deno.env.get("ROSTER_PEPPER");
  if (!p || p.length < 32) throw new Error("ROSTER_PEPPER missing/short");
  return p;
}

/** Normalize a university code before hashing (trim, strip spaces, upper). */
function normalizeCode(raw: string): string {
  return raw.replace(/\s+/g, "").toUpperCase();
}

function codeHmac(code: string): Promise<string> {
  return hmacHex(pepper(), normalizeCode(code));
}

/** Internal Auth email the student never sees or uses directly. */
async function internalEmail(code: string): Promise<string> {
  const h = await codeHmac(code);
  return `s${h.slice(0, 40)}@students.swapmnu.invalid`;
}

/** Egyptian mobile -> 20xxxxxxxxxx, or null if invalid. */
function normalizePhone(raw: string): string | null {
  const d = raw.replace(/[^\d]/g, "");
  if (/^01[0-9]{9}$/.test(d)) return "20" + d.slice(1);
  if (/^201[0-9]{9}$/.test(d)) return d;
  return null;
}

/**
 * Password policy: 8-72 chars (72 = bcrypt input limit), at least one
 * letter and one digit, never equal to the university code.
 * Returns an Arabic reason, or null when acceptable.
 */
function passwordProblem(password: unknown, code?: string): string | null {
  if (typeof password !== "string") return "راجع البيانات وحاول تاني";
  if (password.length < 8 || password.length > 72) {
    return "كلمة المرور من 8 لـ 72 حرف";
  }
  if (!/[A-Za-z\u0600-\u06FF]/.test(password) || !/[0-9]/.test(password)) {
    return "كلمة المرور لازم فيها حرف ورقم على الأقل";
  }
  if (code && normalizeCode(password) === normalizeCode(code)) {
    return "كلمة المرور ما ينفعش تكون الكود الجامعي";
  }
  return null;
}

const GENERIC_CODE_ERROR = "الكود مش صحيح أو مسجل قبل كده";
const GENERIC_LOGIN_ERROR = "الكود أو كلمة المرور مش صح";
const GENERIC_ERROR = "حصلت مشكلة، حاول تاني";
const RATE_LIMIT_ERROR = "محاولات كتير، استنى شوية وحاول تاني";

// ---------- rate limiting via auth_attempts ----------
// Subjects are HMACs (never raw code/IP). Limits count FAILURES in a sliding
// window. When already limited we do NOT record the attempt, so an attacker
// cannot extend a victim's lockout forever; the window always slides open.
// IP limits are generous: a whole faculty may share one university NAT IP.
function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-real-ip") || "unknown";
}

async function subjectHash(kind: string, value: string): Promise<string> {
  return hmacHex(pepper(), `attempt:${kind}:${value}`);
}

// deno-lint-ignore no-explicit-any
type Admin = any;

interface RateRule { subject: string; maxFails: number; windowMin: number }

/** Build the subject hashes for one request (code + IP). */
async function rateSubjects(
  req: Request,
  code?: string,
): Promise<{ code?: string; ip: string }> {
  return {
    code: code ? await subjectHash("code", normalizeCode(code)) : undefined,
    ip: await subjectHash("ip", clientIp(req)),
  };
}

/** True when any rule's failure count in its window reached the cap. */
async function isRateLimited(
  admin: Admin,
  kind: string,
  rules: RateRule[],
): Promise<boolean> {
  for (const rule of rules) {
    const since = new Date(Date.now() - rule.windowMin * 60_000).toISOString();
    const { count, error } = await admin
      .from("auth_attempts")
      .select("id", { count: "exact", head: true })
      .eq("subject_hash", rule.subject)
      .eq("kind", kind)
      .eq("success", false)
      .gte("created_at", since);
    // Fail open on a DB hiccup: auth itself still gates; never lock everyone
    // out because the attempts table glitched.
    if (!error && (count ?? 0) >= rule.maxFails) return true;
  }
  return false;
}

async function recordAttempts(
  admin: Admin,
  kind: string,
  subjects: (string | undefined)[],
  success: boolean,
): Promise<void> {
  const rows = subjects.filter(Boolean)
    .map((subject_hash) => ({ subject_hash, kind, success }));
  if (!rows.length) return;
  const { error } = await admin.from("auth_attempts").insert(rows);
  // Pre-0004 databases reject kind='signup' (check constraint); fall back to
  // 'verify' so limiting still works before the migration runs.
  if (error && kind === "signup") {
    await admin.from("auth_attempts")
      .insert(rows.map((r) => ({ ...r, kind: "verify" })));
  }
}

/** Small fixed delay on auth failures: blunts timing/enumeration probing. */
function failureDelay(): Promise<void> {
  return new Promise((r) => setTimeout(r, 250 + Math.random() * 250));
}

/** Log server-side without PII/secrets, return a generic 500. */
function serverError(err: unknown, req: Request): Response {
  console.error("swapmnu fn error:", err instanceof Error ? err.name : "unknown");
  return json({ error: GENERIC_ERROR }, 500, req);
}

// ---------- import-roster-once ----------
// TEMPORARY one-time roster import. DELETE this function (and the
// IMPORT_TOKEN secret) immediately after the import is verified.
//
// Why this exists: the roster codes must be HMACed with ROSTER_PEPPER, and
// the pepper + service-role key must never leave Supabase. So the CSV rows
// travel (over HTTPS, token-gated) to this function, which HMACs server-side
// and upserts. Raw codes are never stored, logged, or echoed back; the
// response carries counts only.
//
// POST { rows: [{ code, name, department }] }   (max 200 rows/batch)
// Header: x-import-token: <IMPORT_TOKEN secret, >= 32 chars>
// -> { received, inserted, skipped }   (skipped = already present)
// Faculty is fixed to engineering (4); the client cannot choose it.
// Idempotent: re-sending a batch inserts nothing twice and never touches
// claimed rows (ignoreDuplicates on code_hmac).



// Plain JSON reply with NO CORS headers (server-to-server only).
function reply(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

const FACULTY_ID = 4; // engineering — this import is the Level Zero roster
const DEPT: Record<string, number> = {
  MTE: 1, AIE: 2, BCE: 3, SAE: 4, BME: 5, CCE: 6,
};
const MAX_BATCH = 200;

Deno.serve(async (req) => {
  // No CORS headers on purpose: this is server-to-server only, browsers
  // have no business calling it.
  if (req.method !== "POST") return reply({ error: "غير متاح" }, 405);
  try {
    const expected = Deno.env.get("IMPORT_TOKEN") ?? "";
    const given = req.headers.get("x-import-token") ?? "";
    if (expected.length < 32 || !(await safeEqual(given, expected))) {
      return reply({ error: "غير مصرح" }, 401);
    }

    const body = await readJson(req, 256_000);
    const rows = body?.rows;
    if (!Array.isArray(rows) || rows.length === 0 || rows.length > MAX_BATCH) {
      return reply({ error: "دفعة غير صالحة" }, 400);
    }

    // Validate everything before writing anything.
    const prepared: {
      code_hmac: string; full_name: string;
      faculty_id: number; department_id: number;
    }[] = [];
    const seen = new Set<string>();
    for (const row of rows as Record<string, unknown>[]) {
      const code = typeof row?.code === "string" ? row.code.trim() : "";
      const name = typeof row?.name === "string" ? row.name.trim() : "";
      const dept = typeof row?.department === "string"
        ? row.department.trim().toUpperCase() : "";
      if (
        code.length < 3 || code.length > 32 ||
        !name || name.length > 100 || !(dept in DEPT)
      ) {
        return reply({ error: "صف غير صالح في الدفعة" }, 400);
      }
      const hmac = await codeHmac(code);
      if (seen.has(hmac)) continue; // duplicate inside the batch
      seen.add(hmac);
      prepared.push({
        code_hmac: hmac,
        full_name: name,
        faculty_id: FACULTY_ID,
        department_id: DEPT[dept],
      });
    }

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const { data, error } = await admin
      .from("roster_codes")
      .upsert(prepared, { onConflict: "code_hmac", ignoreDuplicates: true })
      .select("id");
    if (error) throw error;

    const inserted = data?.length ?? 0;
    return reply({
      received: rows.length,
      inserted,
      skipped: prepared.length - inserted,
    }, 200);
  } catch (err) {
    console.error("import-roster-once error:", err instanceof Error ? err.name : "unknown");
    return reply({ error: "حصلت مشكلة، حاول تاني" }, 500);
  }
});
