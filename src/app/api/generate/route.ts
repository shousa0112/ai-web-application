import { anthropic } from "@/lib/anthropic";
import { getSystemPrompt, type Task } from "@/lib/prompts";

export const runtime = "nodejs";

type RequestBody =
  | { task: "summarize"; input: { text: string } }
  | {
      task: "email";
      input: { recipient: string; purpose: string; tone: string };
    }
  | {
      task: "blog";
      input:
        | { stage: "outline"; theme: string; keywords: string }
        | {
            stage: "article";
            theme: string;
            keywords: string;
            outline: string;
          };
    };

function pickSystemPromptKey(body: RequestBody): Task {
  switch (body.task) {
    case "summarize":
      return "summarize";
    case "email":
      return "email";
    case "blog":
      return body.input.stage === "outline" ? "blog-outline" : "blog-article";
  }
}

function buildUserMessage(body: RequestBody): string {
  switch (body.task) {
    case "summarize":
      return `次のテキストを要約してください：\n\n${body.input.text}`;
    case "email": {
      const { recipient, purpose, tone } = body.input;
      return `以下の条件でメールを作成してください。

宛先: ${recipient}
用件: ${purpose}
トーン: ${tone}

出力フォーマットの指示に従って、件名から本文までを生成してください。`;
    }
    case "blog": {
      if (body.input.stage === "outline") {
        const { theme, keywords } = body.input;
        return `次の条件でブログ記事の構成案を作成してください。

テーマ: ${theme}
キーワード: ${keywords}

指定の Markdown フォーマットで構成案のみを出力してください。`;
      } else {
        const { theme, keywords, outline } = body.input;
        return `次のテーマ・キーワード・構成案をもとに、Markdown でブログ記事の本文を執筆してください。

テーマ: ${theme}
キーワード: ${keywords}

構成案:
${outline}`;
      }
    }
  }
}

function pickMaxTokens(body: RequestBody): number {
  if (body.task === "blog" && body.input.stage === "article") {
    return 8192;
  }
  return 4096;
}

export async function POST(req: Request) {
  const body = (await req.json()) as RequestBody;
  const system = getSystemPrompt(pickSystemPromptKey(body));
  const userMessage = buildUserMessage(body);
  const maxTokens = pickMaxTokens(body);

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        const sdkStream = anthropic.messages.stream({
          model: "claude-sonnet-4-6",
          max_tokens: maxTokens,
          system: [
            {
              type: "text",
              text: system,
              cache_control: { type: "ephemeral" },
            },
          ],
          messages: [{ role: "user", content: userMessage }],
        });
        for await (const event of sdkStream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
