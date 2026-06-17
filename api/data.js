import { Redis } from "@upstash/redis";

const DATA_KEY = process.env.DATA_KEY || "jinyuanbao:oil-rice:data:v4";

function setHeaders(res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
}

function getRedis() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    throw new Error("尚未設定 Upstash Redis 環境變數：KV_REST_API_URL / KV_REST_API_TOKEN");
  }
  return new Redis({ url, token });
}

function checkPassword(req) {
  const expected = process.env.SYNC_PASSWORD || "";
  if (!expected) return true;
  const received = req.headers["x-sync-password"] || "";
  return received === expected;
}

function normalizeBody(body) {
  if (!body) return {};
  if (typeof body === "string") return JSON.parse(body);
  return body;
}

export default async function handler(req, res) {
  setHeaders(res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (!checkPassword(req)) {
    return res.status(401).json({ ok: false, error: "同步密碼錯誤" });
  }
  let redis;
  try {
    redis = getRedis();
  } catch (error) {
    return res.status(500).json({ ok: false, error: error.message });
  }
  try {
    if (req.method === "GET") {
      const data = await redis.get(DATA_KEY);
      return res.status(200).json({ ok: true, data: data || null });
    }
    if (req.method === "POST") {
      const body = normalizeBody(req.body);
      if (!Array.isArray(body.rows)) {
        return res.status(400).json({ ok: false, error: "資料格式錯誤：rows 必須是陣列" });
      }
      const rows = body.rows.map((row) => ({
        name: String(row.name || ""),
        city: String(row.city || ""),
        date: String(row.date || ""),
        qty: String(row.qty || ""),
        note: String(row.note || "")
      }));
      while (rows.length < 30) rows.push({ name: "", city: "", date: "", qty: "", note: "" });
      const payload = {
        version: 4,
        updatedAt: new Date().toISOString(),
        rows,
        settings: {
          unitPrice: String(body.settings?.unitPrice || ""),
          manualTotalQty: String(body.settings?.manualTotalQty || "")
        }
      };
      await redis.set(DATA_KEY, payload);
      return res.status(200).json({ ok: true, data: payload });
    }
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  } catch (error) {
    return res.status(500).json({ ok: false, error: error.message || "伺服器錯誤" });
  }
}
