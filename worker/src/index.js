const TTL_MS = 86400000;
const ALLOWED = new Set(["https://hzlmaminirinarh.github.io", "http://localhost:8000", "http://127.0.0.1:8000"]);

function cors(req) {
  const o = req.headers.get("Origin") || "";
  return {
    "Access-Control-Allow-Origin": ALLOWED.has(o) ? o : "https://hzlmaminirinarh.github.io",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Cache-Control": "no-store"
  };
}

function json(data, status, req) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", ...cors(req) } });
}

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
    const id = env.SALON.idFromName("global");
    return env.SALON.get(id).fetch(req);
  }
};

export class SalonRoom {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.sql = ctx.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS messages (id TEXT PRIMARY KEY, session_id TEXT, pseudo TEXT, text TEXT, created_at INTEGER, hidden INTEGER DEFAULT 0);
      CREATE TABLE IF NOT EXISTS reports (msg_id TEXT, session_id TEXT, reason TEXT, created_at INTEGER, PRIMARY KEY (msg_id, session_id));
      CREATE TABLE IF NOT EXISTS bans (session_id TEXT PRIMARY KEY, expires_at INTEGER);
      CREATE TABLE IF NOT EXISTS presence (session_id TEXT PRIMARY KEY, seen_at INTEGER);
    `);
  }

  cleanup() {
    const cut = Date.now() - TTL_MS;
    this.sql.exec("DELETE FROM messages WHERE created_at < ?", cut);
    this.sql.exec("DELETE FROM reports WHERE created_at < ?", cut);
    this.sql.exec("DELETE FROM bans WHERE expires_at < ?", Date.now());
    this.sql.exec("DELETE FROM presence WHERE seen_at < ?", Date.now() - 90000);
  }

  async alarm() {
    this.cleanup();
    const n = this.sql.exec("SELECT COUNT(*) AS c FROM messages").one().c;
    if (n > 0) await this.ctx.storage.setAlarm(Date.now() + 3600000);
  }

  broadcast(payload) {
    const raw = JSON.stringify(payload);
    for (const ws of this.ctx.getWebSockets()) {
      try { ws.send(raw); } catch {}
    }
  }

  isMod(req) {
    const expected = String(this.env.MOD_TOKEN || "");
    const tok = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!expected || tok.length !== expected.length) return false;
    let diff = 0;
    for (let i = 0; i < expected.length; i++) diff |= tok.charCodeAt(i) ^ expected.charCodeAt(i);
    return diff === 0;
  }

  async fetch(req) {
    const url = new URL(req.url);
    this.cleanup();

    if (url.pathname === "/ws" && req.headers.get("Upgrade") === "websocket") {
      const origin = req.headers.get("Origin") || "";
      if (origin && !ALLOWED.has(origin)) return json({ error: "Origine refusée." }, 403, req);
      if (this.ctx.getWebSockets().length >= 200) return json({ error: "Salon complet." }, 503, req);
      const pair = new WebSocketPair();
      this.ctx.acceptWebSocket(pair[1]);
      return new Response(null, { status: 101, webSocket: pair[0] });
    }

    if ((req.method === "GET" || req.method === "POST") && url.pathname === "/presence") {
      const sid = (url.searchParams.get("sid") || "").trim();
      const now = Date.now();
      if (/^[A-Za-z0-9_-]{8,64}$/.test(sid)) {
        const cur = this.sql.exec("SELECT COUNT(*) AS c FROM presence WHERE seen_at > ?", now - 90000).one().c;
        if (cur < 500) this.sql.exec("INSERT OR REPLACE INTO presence (session_id, seen_at) VALUES (?, ?)", sid, now);
      }
      const c = this.sql.exec("SELECT COUNT(*) AS c FROM presence WHERE seen_at > ?", now - 90000).one().c;
      const online = Math.max(c, this.ctx.getWebSockets().length);
      return json({ online }, 200, req);
    }

    if (req.method === "GET" && url.pathname === "/messages") {
      const rows = this.sql.exec("SELECT id, pseudo, text, created_at FROM messages WHERE hidden = 0 ORDER BY created_at DESC LIMIT 100").toArray().reverse();
      return json({ messages: rows }, 200, req);
    }

    if (req.method === "POST" && url.pathname === "/messages") {
      const b = await req.json().catch(() => ({}));
      const sid = String(b.session_id || "").slice(0, 64);
      const pseudo = String(b.pseudo || "").trim();
      const text = String(b.text || "").trim();
      if (!sid || !/^[A-Za-zÀ-ÿ0-9_-]{3,24}$/.test(pseudo)) return json({ error: "Session ou pseudo invalide." }, 400, req);
      if (!text || text.length > 450 || /(https?:\/\/|www\.)/i.test(text)) return json({ error: "Message invalide (450 car. max, sans liens)." }, 400, req);
      const ban = this.sql.exec("SELECT 1 FROM bans WHERE session_id = ? AND expires_at > ?", sid, Date.now()).toArray();
      if (ban.length) return json({ error: "Session suspendue." }, 403, req);
      const last = this.sql.exec("SELECT created_at FROM messages WHERE session_id = ? ORDER BY created_at DESC LIMIT 1", sid).toArray();
      if (last.length && Date.now() - last[0].created_at < 8000) return json({ error: "Patientez 8 secondes." }, 429, req);

      const msg = { id: crypto.randomUUID(), pseudo, text, created_at: Date.now() };
      this.sql.exec("INSERT INTO messages (id, session_id, pseudo, text, created_at) VALUES (?, ?, ?, ?, ?)", msg.id, sid, pseudo, text, msg.created_at);
      if (!(await this.ctx.storage.getAlarm())) await this.ctx.storage.setAlarm(Date.now() + 3600000);
      this.broadcast({ type: "msg", msg });
      return json({ ok: true, msg }, 201, req);
    }

    if (req.method === "POST" && url.pathname === "/report") {
      const b = await req.json().catch(() => ({}));
      const id = String(b.msg_id || "");
      const sid = String(b.session_id || "").slice(0, 64);
      const reason = b.reason === "spam" || b.reason === "offensant" ? b.reason : "";
      if (!id || !sid || !reason) return json({ error: "Signalement invalide." }, 400, req);
      const banned = this.sql.exec("SELECT 1 FROM bans WHERE session_id = ? AND expires_at > ?", sid, Date.now()).toArray();
      if (banned.length) return json({ error: "Session suspendue." }, 403, req);
      const exists = this.sql.exec("SELECT 1 FROM messages WHERE id = ? AND hidden = 0", id).toArray();
      if (!exists.length) return json({ ok: true }, 200, req);
      this.sql.exec("INSERT OR IGNORE INTO reports (msg_id, session_id, reason, created_at) VALUES (?, ?, ?, ?)", id, sid, reason, Date.now());
      const c = this.sql.exec("SELECT COUNT(*) AS c FROM reports WHERE msg_id = ?", id).one().c;
      if (c >= 3) {
        this.sql.exec("UPDATE messages SET hidden = 1 WHERE id = ?", id);
        this.broadcast({ type: "hide", id });
      }
      return json({ ok: true }, 200, req);
    }

    if (url.pathname.startsWith("/mod/")) {
      if (!this.isMod(req)) return json({ error: "Non autorisé." }, 401, req);
      if (req.method === "GET" && url.pathname === "/mod/reports") {
        const rows = this.sql.exec("SELECT r.msg_id, r.reason, m.pseudo, m.text, m.session_id FROM reports r JOIN messages m ON m.id = r.msg_id ORDER BY r.created_at DESC LIMIT 50").toArray();
        return json({ reports: rows }, 200, req);
      }
      const b = await req.json().catch(() => ({}));
      if (req.method === "POST" && url.pathname === "/mod/hide" && b.id) {
        this.sql.exec("UPDATE messages SET hidden = 1 WHERE id = ?", String(b.id));
        this.broadcast({ type: "hide", id: String(b.id) });
        return json({ ok: true }, 200, req);
      }
      if (req.method === "POST" && url.pathname === "/mod/ban" && b.session_id) {
        const s = String(b.session_id);
        this.sql.exec("INSERT OR REPLACE INTO bans (session_id, expires_at) VALUES (?, ?)", s, Date.now() + TTL_MS);
        this.sql.exec("UPDATE messages SET hidden = 1 WHERE session_id = ?", s);
        this.broadcast({ type: "ban", session_id: s });
        return json({ ok: true }, 200, req);
      }
    }

    return json({ error: "Not found" }, 404, req);
  }
}
