// Step 2 of the admin login: GitHub sends the admin back here; swap the code for a token
// and hand it to the /admin window. Needs GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET.

function reply(origin, status, payload) {
  const message = `authorization:github:${status}:${JSON.stringify(payload)}`;
  const html = `<!doctype html><meta charset="utf-8"><title>Signing in…</title><p>Signing in…</p>
<script>
(function () {
  var origin = ${JSON.stringify(origin)};
  var message = ${JSON.stringify(message).replace(/</g, "\\u003c")};
  if (!window.opener) { document.body.textContent = "Please start the login from /admin."; return; }
  window.addEventListener("message", function (e) {
    if (e.origin !== origin) return;
    window.opener.postMessage(message, origin);
    setTimeout(function () { window.close(); }, 200);
  }, false);
  window.opener.postMessage("authorizing:github", origin);
})();
</script>`;
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Set-Cookie": "oauth_state=; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=0"
    }
  });
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookie = request.headers.get("Cookie") || "";
  const saved = (cookie.match(/(?:^|;\s*)oauth_state=([^;]+)/) || [])[1];

  if (!code || !state || state !== saved) {
    return reply(url.origin, "error", { message: "Login expired or was tampered with. Please try again." });
  }

  const res = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", "User-Agent": "svara-admin" },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: `${url.origin}/api/callback`
    })
  });
  const data = await res.json().catch(() => ({}));

  if (!data.access_token) {
    return reply(url.origin, "error", { message: data.error_description || "GitHub did not return a token." });
  }
  return reply(url.origin, "success", { token: data.access_token, provider: "github" });
}
