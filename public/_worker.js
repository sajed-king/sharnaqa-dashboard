const apiOrigin = "https://sharnaqa-production.up.railway.app";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (!url.pathname.startsWith("/api/")) {
      return env.ASSETS.fetch(request);
    }

    const upstream = new URL(apiOrigin);
    upstream.pathname = url.pathname;
    upstream.search = url.search;

    const headers = new Headers();
    for (const name of ["accept", "authorization", "content-type"]) {
      const value = request.headers.get(name);
      if (value !== null) headers.set(name, value);
    }

    try {
      const forwarded = new Request(request, {
        headers,
        redirect: "manual",
      });
      const response = await fetch(new Request(upstream, forwarded));
      if (response.status >= 300 && response.status < 400) {
        return Response.json({ success: false, message: "تحويل غير متوقع من خادم API." }, { status: 502 });
      }
      const result = new Response(response.body, response);
      result.headers.set("Cache-Control", "no-store");
      return result;
    } catch {
      return Response.json({ success: false, message: "تعذّر الاتصال بخادم API." }, { status: 502 });
    }
  },
};
