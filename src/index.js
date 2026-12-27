const ALLOWED_MOODS = new Set([
  "🎬 喜歡 Vlog",
  "🎒 來看開箱",
  "✨ 路過打氣",
  "🌸 巡禮同好",
  "💿 期待選物店",
]);

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/db-test" && request.method === "GET") {
      try {
        const { results } = await env.DB.prepare(
          "SELECT id, message, created_at FROM connection_test ORDER BY id DESC LIMIT 10"
        ).all();
        return jsonResponse({ ok: true, rows: results });
      } catch {
        return jsonResponse({ ok: false, error: "Database query failed" }, 500);
      }
    }

    if (url.pathname === "/api/messages") {
      if (request.method === "GET") {
        try {
          const { results } = await env.DB.prepare(
            `SELECT id, name, mood, message, is_pinned, display_date, created_at
             FROM guestbook_messages
             ORDER BY is_pinned DESC, id DESC
             LIMIT 50`
          ).all();
          return jsonResponse({ ok: true, messages: results });
        } catch {
          return jsonResponse({ ok: false, error: "無法讀取留言，請稍後再試。" }, 500);
        }
      }

      if (request.method === "POST") {
        let body;
        try {
          body = await request.json();
        } catch {
          return jsonResponse({ ok: false, error: "資料格式不正確。" }, 400);
        }

        const name = typeof body?.name === "string" ? body.name.trim() : "";
        const mood = typeof body?.mood === "string" ? body.mood.trim() : "";
        const message = typeof body?.message === "string" ? body.message.trim() : "";

        if (!name || name.length > 20) {
          return jsonResponse({ ok: false, error: "暱稱需要填寫，且最多 20 個字。" }, 400);
        }
        if (!ALLOWED_MOODS.has(mood)) {
          return jsonResponse({ ok: false, error: "請選擇有效的貼紙選項。" }, 400);
        }
        if (!message || message.length > 160) {
          return jsonResponse({ ok: false, error: "留言內容需要填寫，且最多 160 個字。" }, 400);
        }

        try {
          const inserted = await env.DB.prepare(
            `INSERT INTO guestbook_messages (name, mood, message, is_pinned)
             VALUES (?, ?, ?, 0)
             RETURNING id, name, mood, message, is_pinned, display_date, created_at`
          )
            .bind(name, mood, message)
            .first();

          return jsonResponse({ ok: true, message: inserted }, 201);
        } catch {
          return jsonResponse({ ok: false, error: "留言送出失敗，請稍後再試。" }, 500);
        }
      }

      return jsonResponse({ ok: false, error: "Method Not Allowed" }, 405);
    }

    return new Response("Not Found", { status: 404 });
  },
};
