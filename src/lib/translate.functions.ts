import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const schema = z.object({
  texts: z.array(z.string()).max(80),
  lang: z.enum(["bn", "en", "hi", "ar", "es", "fr"]),
});

export const translateTexts = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => schema.parse(data))
  .handler(async ({ data }): Promise<Record<string, string>> => {
    const { translateBatch } = await import("./translate.server");
    try {
      return await translateBatch(data.texts, data.lang);
    } catch (error) {
      console.error("[translate]", error);
      return {};
    }
  });
