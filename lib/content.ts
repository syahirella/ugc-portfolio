import "server-only";
import { cache } from "react";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { SiteContent } from "./types";

export type SiteResult = {
  data: { site: SiteContent };
  query: string;
  variables: { relativePath: string };
};

const relativePath = "home.json";

/**
 * Loads the website content through TinaCMS (so live editing works).
 * If Tina is unreachable for any reason, it reads the same content file straight
 * from the project, so your site never breaks.
 */
export const getSite = cache(async (): Promise<SiteResult> => {
  try {
    const { default: client } = await import("@/tina/__generated__/client");
    const res = await client.queries.site({ relativePath });
    return res as unknown as SiteResult;
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[content] Tina unavailable, reading content file directly:", (error as Error).message);
    }
    const file = await fs.readFile(path.join(process.cwd(), "content/site", relativePath), "utf8");
    return { data: { site: JSON.parse(file) as SiteContent }, query: "", variables: { relativePath } };
  }
});
