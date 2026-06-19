import { createHmac, timingSafeEqual } from "node:crypto";
import pg from "pg";

const { Pool } = pg;
let pool = null;

const restoreTokenMaxAgeSeconds = 60 * 5;
const linkConflictTokenMaxAgeSeconds = 60 * 5;

export async function handler(event) {
  if (event.httpMethod === "OPTIONS") return json({});

  try {
    const clientId = event.headers["x-nom-client-id"] || event.headers["X-Nom-Client-Id"];
    const action = event.queryStringParameters?.action || "profile";

    if (event.httpMethod === "POST" && action === "link-wholegrain-account") {
      requireWholegrainLinkSecret(event);
      const body = parseBody(event);
      if (!body.identityId || !body.gameAccountId) return json({ error: "Wholegrain identity id and Nom account id are required." }, 400);
      const profile = await linkWholegrainAccount(body.identityId, body.gameAccountId, body.identityEmail, body.linkChoice, body.conflictToken);
      return json({ profile, restoreToken: createRestoreToken(profile.id) });
    }

    if (event.httpMethod === "POST" && action === "restore-wholegrain-profile") {
      const body = parseBody(event);
      if (!body.restoreToken) return json({ error: "Restore token is required." }, 400);
      const profileId = verifyRestoreToken(body.restoreToken);
      const profile = await getAccountByActor([profileId], null);
      if (!profile?.identityId) return json({ error: "That restore token does not match a linked Nom account." }, 401);
      return json({ profile });
    }

    if (!clientId) return json({ error: "A local client id is required." }, 401);

    if (event.httpMethod === "GET" && action === "profile") {
      const profile = await getAccountByActor([clientId], null);
      return json({ profile });
    }

    if (event.httpMethod === "PATCH" && action === "state") {
      const body = parseBody(event);
      const profile = await upsertState(clientId, normalizeNomState(body.state));
      return json({ profile });
    }

    return json({ error: "Not found." }, 404);
  } catch (error) {
    if (error.statusCode && error.responseBody) return json(error.responseBody, error.statusCode);
    return json({ error: error instanceof Error ? error.message : "Unexpected Nom profile service error." }, 500);
  }
}

function getPool() {
  if (!pool) {
    const connectionString = process.env.NETLIFY_DB_URL || process.env.DATABASE_URL;
    if (!connectionString) throw new Error("NETLIFY_DB_URL is not configured.");
    pool = new Pool({ connectionString });
  }
  return pool;
}

async function getAccountByActor(actorIds, identityId) {
  const ids = padActorIds(actorIds);
  const { rows } = await getPool().query(
    "SELECT * FROM nom_accounts WHERE id = $1 OR id = $2 OR id = $3 OR identity_id = $4 LIMIT 1",
    [ids[0], ids[1], ids[2], identityId]
  );
  return rows[0] ? toProfile(rows[0]) : null;
}

async function upsertState(accountId, state) {
  const { rows } = await getPool().query(
    `INSERT INTO nom_accounts (id, state)
     VALUES ($1, $2)
     ON CONFLICT (id) DO UPDATE
       SET state = EXCLUDED.state,
           updated_at = NOW()
     RETURNING *`,
    [accountId, JSON.stringify(state)]
  );
  return toProfile(rows[0]);
}

async function linkWholegrainAccount(identityId, gameAccountId, identityEmail, linkChoice, conflictToken) {
  if (linkChoice && !isLinkChoice(linkChoice)) throw new Error("Invalid Wholegrain account link choice.");
  const email = cleanString(identityEmail).slice(0, 320);

  const existingAccount = await getAccountByActor([], identityId);
  if (existingAccount) {
    if (email) await setIdentityEmail(existingAccount.id, email);
    if (existingAccount.id === gameAccountId) return email ? { ...existingAccount, identityEmail: email } : existingAccount;

    const localAccount = await getAccountByActor([gameAccountId], null);
    if (!localAccount) return email ? { ...existingAccount, identityEmail: email } : existingAccount;
    if (localAccount.identityId && localAccount.identityId !== identityId) throw new Error("That Nom account is already linked to another Wholegrain account.");

    if (!linkChoice) throw createLinkChoiceRequired(existingAccount, localAccount);
    verifyLinkConflictToken(conflictToken || "", identityId, existingAccount.id, localAccount.id);

    if (linkChoice === "useLinked") {
      await deleteAccount(localAccount.id);
      return email ? { ...existingAccount, identityEmail: email } : existingAccount;
    }

    await replaceLinkedAccount(identityId, email, existingAccount.id, localAccount.id);
    const linkedLocal = await getAccountByActor([localAccount.id], identityId);
    if (!linkedLocal) throw new Error("Unable to link the selected Nom data.");
    return linkedLocal;
  }

  const { rows } = await getPool().query(
    "UPDATE nom_accounts SET identity_id = $1, identity_email = COALESCE($2, identity_email), updated_at = NOW() WHERE id = $3 AND (identity_id IS NULL OR identity_id = $1) RETURNING *",
    [identityId, email || null, gameAccountId]
  );
  if (rows[0]) return toProfile(rows[0]);

  const created = await getPool().query(
    "INSERT INTO nom_accounts (id, identity_id, identity_email, state) VALUES ($1, $2, $3, '{}'::jsonb) RETURNING *",
    [gameAccountId, identityId, email || null]
  );
  return toProfile(created.rows[0]);
}

async function setIdentityEmail(accountId, email) {
  await getPool().query("UPDATE nom_accounts SET identity_email = $1, updated_at = NOW() WHERE id = $2", [email, accountId]);
}

async function replaceLinkedAccount(identityId, identityEmail, existingAccountId, localAccountId) {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    await client.query("UPDATE nom_accounts SET identity_id = NULL, updated_at = NOW() WHERE id = $1 AND identity_id = $2", [existingAccountId, identityId]);
    await client.query("UPDATE nom_accounts SET identity_id = $1, identity_email = COALESCE($2, identity_email), updated_at = NOW() WHERE id = $3 AND identity_id IS NULL", [identityId, identityEmail || null, localAccountId]);
    await client.query("DELETE FROM nom_accounts WHERE id = $1 AND identity_id IS NULL", [existingAccountId]);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function deleteAccount(accountId) {
  await getPool().query("DELETE FROM nom_accounts WHERE id = $1", [accountId]);
}

function normalizeNomState(value) {
  const state = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  return {
    version: Number(state.version) || 1,
    theme: state.theme === "dark" ? "dark" : "light",
    selectedDay: /^\d{4}-\d{2}-\d{2}$/.test(cleanString(state.selectedDay)) ? cleanString(state.selectedDay) : "",
    itemFilter: cleanString(state.itemFilter).slice(0, 80) || undefined,
    items: normalizeArray(state.items, 1000),
    recipes: normalizeArray(state.recipes, 1000),
    plan: normalizePlainObject(state.plan, 100),
    shopping: normalizeArray(state.shopping, 1000)
  };
}

function normalizeArray(value, max) {
  return Array.isArray(value) ? JSON.parse(JSON.stringify(value.slice(0, max))) : [];
}

function normalizePlainObject(value, maxKeys) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).slice(0, maxKeys));
}

function createLinkChoiceRequired(existingAccount, localAccount) {
  const error = new Error("Choose which Nom data to keep.");
  error.statusCode = 409;
  error.responseBody = {
    code: "LINK_CHOICE_REQUIRED",
    requiresChoice: true,
    existingUsername: profileSummary("Linked Nom", existingAccount.state),
    localUsername: profileSummary("This device", localAccount.state),
    conflictToken: createLinkConflictToken(existingAccount.identityId || "", existingAccount.id, localAccount.id)
  };
  return error;
}

function profileSummary(label, state) {
  const recipes = Array.isArray(state?.recipes) ? state.recipes.length : 0;
  const items = Array.isArray(state?.items) ? state.items.length : 0;
  return `${label} (${recipes} recipes, ${items} items)`;
}

function createRestoreToken(profileId) {
  const exp = Math.floor(Date.now() / 1000) + restoreTokenMaxAgeSeconds;
  const payload = encodeBase64Url(JSON.stringify({ profileId, exp }));
  return `${payload}.${signRestorePayload(payload)}`;
}

function verifyRestoreToken(token) {
  const [payload, signature] = token.split(".");
  if (!payload || !signature) throw new Error("Invalid restore token.");
  if (!safeEqual(signature, signRestorePayload(payload))) throw new Error("Invalid restore token.");
  const parsed = JSON.parse(decodeBase64Url(payload));
  if (typeof parsed.profileId !== "string" || typeof parsed.exp !== "number") throw new Error("Invalid restore token.");
  if (parsed.exp < Math.floor(Date.now() / 1000)) throw new Error("Restore token expired.");
  return parsed.profileId;
}

function createLinkConflictToken(identityId, existingProfileId, localProfileId) {
  const exp = Math.floor(Date.now() / 1000) + linkConflictTokenMaxAgeSeconds;
  const payload = encodeBase64Url(JSON.stringify({ identityId, existingProfileId, localProfileId, exp }));
  return `${payload}.${signRestorePayload(payload)}`;
}

function verifyLinkConflictToken(token, identityId, existingProfileId, localProfileId) {
  const [payload, signature] = token.split(".");
  if (!payload || !signature) throw new Error("Invalid account link choice token.");
  if (!safeEqual(signature, signRestorePayload(payload))) throw new Error("Invalid account link choice token.");
  const parsed = JSON.parse(decodeBase64Url(payload));
  if (parsed.identityId !== identityId || parsed.existingProfileId !== existingProfileId || parsed.localProfileId !== localProfileId || typeof parsed.exp !== "number") {
    throw new Error("Invalid account link choice token.");
  }
  if (parsed.exp < Math.floor(Date.now() / 1000)) throw new Error("Account link choice token expired.");
}

function requireWholegrainLinkSecret(event) {
  const expected = process.env.WHOLEGRAIN_LINK_SECRET;
  if (!expected) throw new Error("WHOLEGRAIN_LINK_SECRET is not configured.");
  const provided = event.headers["x-wholegrain-link-secret"] || event.headers["X-Wholegrain-Link-Secret"];
  if (provided !== expected) throw new Error("Not authorized to link this Nom account.");
}

function isLinkChoice(value) {
  return value === "useLinked" || value === "useLocal";
}

function padActorIds(ids) {
  if (!ids.length) return ["", "", ""];
  return [ids[0], ids[1] || ids[0], ids[2] || ids[0]];
}

function signRestorePayload(payload) {
  const secret = process.env.WHOLEGRAIN_LINK_SECRET;
  if (!secret) throw new Error("WHOLEGRAIN_LINK_SECRET is not configured.");
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function safeEqual(left, right) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

function encodeBase64Url(value) {
  return Buffer.from(value).toString("base64url");
}

function decodeBase64Url(value) {
  return Buffer.from(value, "base64url").toString("utf8");
}

function toProfile(row) {
  return {
    id: String(row.id),
    identityId: row.identity_id ? String(row.identity_id) : null,
    identityEmail: row.identity_email ? String(row.identity_email) : "",
    state: row.state && typeof row.state === "object" ? row.state : {}
  };
}

function parseBody(event) {
  return event.body ? JSON.parse(event.body) : {};
}

function cleanString(value) {
  return String(value || "").trim();
}

function json(body, statusCode = 200) {
  return {
    statusCode,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store"
    },
    body: JSON.stringify(body)
  };
}
