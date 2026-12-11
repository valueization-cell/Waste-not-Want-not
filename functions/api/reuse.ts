interface Env {
  AI: {
    run: (model: string, input: {
      messages: Array<{ role: "system" | "user"; content: string }>;
      chat_template_kwargs?: { enable_thinking?: boolean };
      max_completion_tokens?: number;
    }) => Promise<unknown>;
  };
}

export async function onRequestPost(context: {
  request: Request;
  env: Env;
}): Promise<Response> {
  const { request, env } = context;
  const origin = request.headers.get("Origin");
  const requestOrigin = new URL(request.url).origin;

  if (origin && origin !== requestOrigin) {
    return Response.json({ error: "Request origin not allowed." }, { status: 403 });
  }

  const contentLength = Number(request.headers.get("Content-Length") || 0);
  if (contentLength > 4000) {
    return Response.json({ error: "Request is too large." }, { status: 413 });
  }

  let body: { item?: unknown };
  try {
    body = await request.json() as { item?: unknown };
  } catch {
    return Response.json({ error: "A valid JSON request is required." }, { status: 400 });
  }

  const item = typeof body.item === "string" ? body.item.trim() : "";
  if (!item || item.length > 500) {
    return Response.json(
      { error: "Describe an item using 1–500 characters." },
      { status: 400 }
    );
  }

  try {
    const result = await env.AI.run("@cf/google/gemma-4-26b-a4b-it", {
      messages: [
        {
          role: "system",
          content: [
            "You are the Waste Not Want Not reuse assistant for Valuization Collective.",
            "Give practical, concise ideas in this order where relevant: reuse, repair, upcycle, donate, recycle.",
            "Include simple steps, materials needed, and safety cautions.",
            "Do not invent local organizations, buyers, donation destinations, prices, tax deductions, or environmental impact figures.",
            "For construction materials, warn users to verify condition, contamination, code compliance, and suitability with qualified professionals.",
            "If the material may be hazardous, moldy, chemically treated, or structurally unsafe, prioritize safe handling and professional guidance."
          ].join(" ")
        },
        { role: "user", content: `Suggest safe ways to give this item a new use: ${item}` }
      ],
      chat_template_kwargs: { enable_thinking: false },
      max_completion_tokens: 900
    });

    return Response.json(
      { result },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return Response.json(
      { error: "The AI service is temporarily unavailable. Please try again." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
