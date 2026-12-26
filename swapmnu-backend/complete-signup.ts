// GENERATED single-file bundle of functions/complete-signup/index.ts +
// functions/_shared/util.ts for dashboard paste-deploy. DO NOT EDIT;
// edit the sources and re-run scripts/bundle-functions.mjs.
import { createClient } from "jsr:@supabase/supabase-js@2";

// Shared helpers for SwapMNU Edge Functions. Secrets come from function env
// (Supabase dashboard -> Edge Functions -> Secrets). NEVER hardcode keys here,
// and never send service-role / pepper / Gemini keys to the browser.
//
// Required secrets:
//   SUPABASE_URL, SUPABASE_PUBLISHABLE_KEYS, SUPABASE_SECRET_KEYS
//   (auto-provided JSON dictionaries; legacy ANON/SERVICE_ROLE fallbacks)
//   ROSTER_PEPPER   - long random string, HMAC key for university codes.
//                     PERMANENT: changing/losing it breaks verify + login for
//                     every student (internal email is derived from it).
//   GEMINI_API_KEY  - Google AI Studio free key (assistant only, optional)
//   ALLOWED_ORIGIN  - optional, comma-separated frontend origins for CORS.
//                     Unset = "*" (demo). Set to the Vercel domain at launch.


// ---------- Supabase API keys ----------
// Current projects inject SUPABASE_PUBLISHABLE_KEYS / SUPABASE_SECRET_KEYS
// as JSON dictionaries keyed by key name ({"default":"sb_..."}), while
// older projects used plain SUPABASE_ANON_KEY / SUPABASE_SERVICE_ROLE_KEY
// strings. Resolve every documented shape without ever logging a value.
function keyFromParsed(value: unknown, depth = 0): string | null {
  if (depth > 4) return null;
  if (typeof value === "string") {
    const v = value.trim();
    return v.length >= 20 ? v : null;
  }
  if (Array.isArray(value)) {
    // Prefer an explicitly named default entry, then any usable entry.
    for (const item of value) {
      if (item && typeof item === "object" &&
          (item as Record<string, unknown>).name === "default") {
        const found = keyFromParsed(item, depth + 1);
        if (found) return found;
      }
    }
    for (const item of value) {
      const found = keyFromParsed(item, depth + 1);
      if (found) return found;
    }
    return null;
  }
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    for (const field of ["default", "key", "api_key", "apiKey", "value", "token"]) {
      const found = keyFromParsed(obj[field], depth + 1);
      if (found) return found;
    }
    for (const item of Object.values(obj)) {
      const found = keyFromParsed(item, depth + 1);
      if (found) return found;
    }
  }
  return null;
}

function resolveSupabaseKey(
  pluralEnv: string,
  singularEnv: string,
  legacyEnv: string,
): string {
  const plural = Deno.env.get(pluralEnv)?.trim();
  if (plural) {
    // Tolerate a plain key as well as the documented JSON dictionary.
    if (!plural.startsWith("{") && !plural.startsWith("[")) {
      const plain = keyFromParsed(plural);
      if (plain) return plain;
    } else {
      try {
        const parsed = keyFromParsed(JSON.parse(plural));
        if (parsed) return parsed;
      } catch {
        // Fall through to singular/legacy variables; never log the value.
      }
    }
  }
  for (const name of [singularEnv, legacyEnv]) {
    const value = Deno.env.get(name)?.trim();
    if (value) {
      const key = keyFromParsed(value);
      if (key) return key;
    }
  }
  throw new Error(`${pluralEnv}/${singularEnv}/${legacyEnv} missing or invalid`);
}

function supabaseUrl(): string {
  const url = Deno.env.get("SUPABASE_URL")?.trim();
  if (!url) throw new Error("SUPABASE_URL missing");
  return url;
}

/** Secret/service-role key. Server-only; never return or log it. */
function serviceRoleKey(): string {
  return resolveSupabaseKey(
    "SUPABASE_SECRET_KEYS",
    "SUPABASE_SECRET_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
  );
}

/** Publishable/anon key for user-scoped Auth/PostgREST calls. */
function publishableKey(): string {
  return resolveSupabaseKey(
    "SUPABASE_PUBLISHABLE_KEYS",
    "SUPABASE_PUBLISHABLE_KEY",
    "SUPABASE_ANON_KEY",
  );
}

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

function sanitizedErrorField(value: unknown, max = 300): string | undefined {
  if (typeof value !== "string" && typeof value !== "number") return undefined;
  const cleaned = String(value)
    // API keys, JWTs, bearer tokens, long hashes/IDs, emails, URL queries.
    .replace(/\bsb_(?:secret|publishable)_[A-Za-z0-9_-]+/g, "[redacted]")
    .replace(/\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g, "[redacted]")
    .replace(/\bBearer\s+\S+/gi, "Bearer [redacted]")
    .replace(/\b[0-9a-f]{32,}\b/gi, "[redacted]")
    .replace(/\b[0-9a-f]{8}-[0-9a-f-]{27,}\b/gi, "[redacted]")
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[redacted]")
    .replace(/([?&][^=\s]+)=[^\s&]+/g, "$1=[redacted]")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
  return cleaned || undefined;
}

/**
 * Log only diagnostic metadata (name/code/status/sanitized message).
 * Deliberately excludes PostgREST details/hints and stacks, which can
 * contain row values or other PII.
 */
function logServerError(err: unknown, context = "swapmnu fn"): void {
  const obj = err && typeof err === "object"
    ? err as Record<string, unknown>
    : {};
  const diagnostic = {
    name: sanitizedErrorField(
      err instanceof Error ? err.name : obj.name, 80,
    ) ?? "unknown",
    code: sanitizedErrorField(obj.code, 80),
    status: sanitizedErrorField(obj.status ?? obj.statusCode, 20),
    message: sanitizedErrorField(
      err instanceof Error ? err.message : obj.message,
    ),
  };
  console.error(`${context} error:`, JSON.stringify(diagnostic));
}

/** Log server-side without PII/secrets, return a generic 500. */
function serverError(err: unknown, req: Request): Response {
  logServerError(err);
  return json({ error: GENERIC_ERROR }, 500, req);
}

// ---------- complete-signup ----------
// POST { claimToken, code, password, phone } -> { ok }
// Step 2 of signup: creates the Supabase Auth user (internal email), the
// locked profile (faculty from roster, phone required + immutable), and marks
// the roster row claimed. Password is hashed by Supabase Auth, never stored raw.
//
// Hardening:
// - The submitted code MUST hash to the claimed roster row (a claim token for
//   student A can never register student B's code).
// - Claim token is consumed with one atomic conditional UPDATE
//   (used_at IS NULL + not expired), so two parallel requests cannot both
//   spend it. On any later failure the claim is released for a retry.
// - Roster claim is a conditional UPDATE (claimed_by IS NULL); profile
//   roster_id is UNIQUE and the internal Auth email is unique — three
//   independent guards against double registration.
// - Password policy + IP/code rate limit (10 fails/hour per code, 60/IP).



const SESSION_ERROR = "انتهت الجلسة، ابدأ التسجيل من الأول";

Deno.serve(async (req) => {
  const gate = methodGate(req);
  if (gate) return gate;
  try {
    const body = await readJson(req);
    const { claimToken, code, password, phone } = body ?? {};
    const normalizedPhone = typeof phone === "string" ? normalizePhone(phone) : null;
    const pwProblem = passwordProblem(password, typeof code === "string" ? code : undefined);
    if (
      typeof claimToken !== "string" || claimToken.length < 32 || claimToken.length > 128 ||
      typeof code !== "string" || code.trim().length < 3 || code.length > 32 ||
      pwProblem || !normalizedPhone
    ) {
      return json({ error: pwProblem ?? "راجع البيانات وحاول تاني" }, 400, req);
    }

    const admin = createClient(
      supabaseUrl(),
      serviceRoleKey(),
    );

    const subjects = await rateSubjects(req, code);
    if (await isRateLimited(admin, "signup", [
      { subject: subjects.code!, maxFails: 10, windowMin: 60 },
      { subject: subjects.ip, maxFails: 60, windowMin: 60 },
    ])) {
      return json({ error: RATE_LIMIT_ERROR }, 429, req);
    }
    const fail = async (error: string, status = 400) => {
      await recordAttempts(admin, "signup", [subjects.code, subjects.ip], false);
      await failureDelay();
      return json({ error }, status, req);
    };

    // Atomically consume the claim token (single-use even under races).
    const tokenHash = await sha256Hex(claimToken);
    const { data: claim, error: claimErr } = await admin
      .from("signup_claims")
      .update({ used_at: new Date().toISOString() })
      .eq("token_hash", tokenHash)
      .is("used_at", null)
      .gt("expires_at", new Date().toISOString())
      .select("roster_id")
      .maybeSingle();
    if (claimErr) throw claimErr;
    if (!claim) return await fail(SESSION_ERROR);

    // From here, any failure releases the claim so the student can retry
    // within the original 10-minute window.
    const releaseClaim = () =>
      admin.from("signup_claims")
        .update({ used_at: null })
        .eq("token_hash", tokenHash);

    const { data: roster, error: rosterErr } = await admin
      .from("roster_codes")
      .select("id, code_hmac, full_name, faculty_id, department_id, claimed_by")
      .eq("id", claim.roster_id)
      .maybeSingle();
    if (rosterErr) { await releaseClaim(); throw rosterErr; }
    if (!roster || roster.claimed_by) return await fail(GENERIC_CODE_ERROR);
    // The code must belong to THIS roster row.
    if (!(await safeEqual(await codeHmac(code), roster.code_hmac))) {
      return await fail(GENERIC_CODE_ERROR);
    }

    const { data: created, error: authErr } = await admin.auth.admin.createUser({
      email: await internalEmail(code),
      password: password as string,
      email_confirm: true,
    });
    if (authErr || !created.user) {
      await releaseClaim();
      return await fail(GENERIC_ERROR);
    }
    const userId = created.user.id;
    const rollback = async () => {
      await admin.auth.admin.deleteUser(userId).catch(() => {});
      await releaseClaim();
    };

    const { error: profileErr } = await admin.from("profiles").insert({
      id: userId,
      roster_id: roster.id,
      full_name: roster.full_name,
      faculty_id: roster.faculty_id,
      department_id: roster.department_id,
      university_code: normalizeCode(code),
      phone: normalizedPhone,
    });
    if (profileErr) {
      await rollback();
      return await fail(GENERIC_ERROR);
    }

    // Conditional claim: only succeeds if nobody claimed the row meanwhile.
    const { data: claimed, error: claimRowErr } = await admin
      .from("roster_codes")
      .update({ claimed_by: userId, claimed_at: new Date().toISOString() })
      .eq("id", roster.id)
      .is("claimed_by", null)
      .select("id")
      .maybeSingle();
    if (claimRowErr || !claimed) {
      await admin.from("profiles").delete().eq("id", userId);
      await rollback();
      return await fail(GENERIC_CODE_ERROR);
    }

    await recordAttempts(admin, "signup", [subjects.code, subjects.ip], true);
    return json({ ok: true }, 200, req);
  } catch (err) {
    return serverError(err, req);
  }
});
