import { z } from "zod";

const appPriceProposalSchema = z.object({
  menuName: z.string().trim().min(1).max(120),
  platform: z.enum(["GOFOOD", "GRABFOOD", "SHOPEEFOOD"]),
});

export type GeminiFunctionCall = {
  name: "propose_app_price_change";
  args: z.infer<typeof appPriceProposalSchema>;
};

export class GeminiError extends Error {
  constructor(message: string, public status = 502) {
    super(message);
  }
}

function recordOf(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

export function sanitizeGeminiMessage(message: string) {
  return message
    .replace(/\b[\w.+-]+@[\w.-]+\.[A-Z]{2,}\b/gi, "[email dihapus]")
    .replace(/(?:\+?62|0)(?:[\s().-]*\d){8,13}/g, "[nomor telepon dihapus]")
    .replace(/\b(password|kata sandi|pin|token|secret|api[\s_-]?key)(\s*[:=]\s*)[^\s,;]+/gi, "$1$2[rahasia dihapus]")
    .replace(/\bBearer\s+[A-Za-z0-9._~+/-]+=*/gi, "Bearer [token dihapus]")
    .replace(/\bAIza[0-9A-Za-z_-]{20,}\b/g, "[kunci API dihapus]");
}

export async function generateGeminiReply(input: {
  apiKey: string;
  model: string;
  message: string;
  page: string;
  financeContext: Record<string, unknown>;
}) {
  let response: Response;
  try {
    response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(input.model)}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": input.apiKey,
        },
        signal: AbortSignal.timeout(15_000),
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: [
                "Anda adalah asisten analisis keuangan FinUMKM.",
                "Jawab hanya berdasarkan konteks usaha yang diberikan. Jangan mengarang angka.",
                "Semua perhitungan uang harus menggunakan angka dari backend; jangan menghitung ulang.",
                "Jangan meminta atau mengungkap nomor telepon, email, atau data pribadi pelanggan.",
                "Anda tidak boleh mengubah data. Untuk perubahan harga aplikasi, panggil propose_app_price_change; tindakan itu hanya membuat usulan yang tetap harus disetujui pemilik.",
                "Jika konteks tidak cukup, jelaskan keterbatasannya.",
              ].join(" "),
            }],
          },
          contents: [{
            role: "user",
            parts: [{
              text: JSON.stringify({
                page: sanitizeGeminiMessage(input.page),
                question: sanitizeGeminiMessage(input.message),
                financeContext: input.financeContext,
              }),
            }],
          }],
          tools: [{
            functionDeclarations: [{
              name: "propose_app_price_change",
              description: "Buat usulan perubahan harga menu di aplikasi pesan-antar. Tidak menerapkan perubahan.",
              parameters: {
                type: "OBJECT",
                properties: {
                  menuName: { type: "STRING", description: "Nama menu yang ada pada konteks usaha." },
                  platform: {
                    type: "STRING",
                    enum: ["GOFOOD", "GRABFOOD", "SHOPEEFOOD"],
                  },
                },
                required: ["menuName", "platform"],
              },
            }],
          }],
        }),
      },
    );
  } catch (error) {
    if (error instanceof Error) {
      throw new GeminiError(
        error.name === "TimeoutError"
          ? "Gemini tidak merespons dalam batas waktu."
          : "Gemini tidak dapat dijangkau.",
        503,
      );
    }
    throw error;
  }

  if (!response.ok) {
    throw new GeminiError(`Permintaan ke Gemini gagal (HTTP ${response.status}).`);
  }

  let result: unknown;
  try {
    result = await response.json();
  } catch {
    throw new GeminiError("Gemini mengirim respons yang tidak dapat dibaca.");
  }

  const root = recordOf(result);
  const candidates = Array.isArray(root?.candidates) ? root.candidates : [];
  const content = recordOf(recordOf(candidates[0])?.content);
  const parts = Array.isArray(content?.parts) ? content.parts : [];
  let text = "";

  for (const partValue of parts) {
    const part = recordOf(partValue);
    if (typeof part?.text === "string") text += part.text;

    const call = recordOf(part?.functionCall);
    if (call?.name === "propose_app_price_change") {
      const parsed = appPriceProposalSchema.safeParse(call.args);
      if (!parsed.success) {
        throw new GeminiError("Gemini mengirim parameter usulan yang tidak valid.");
      }
      return {
        text: text.trim(),
        functionCall: {
          name: "propose_app_price_change" as const,
          args: parsed.data,
        },
      };
    }
  }

  if (!text.trim()) throw new GeminiError("Gemini tidak menghasilkan jawaban.");
  return { text: text.trim(), functionCall: null };
}
