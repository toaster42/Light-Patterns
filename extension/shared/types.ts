import type { z } from "zod";
import type { ruleSchema } from "../build/contracts";

export type Rule = z.infer<typeof ruleSchema>;
export type Guide = { title: string; status: string; url: string };
export type Catalog = Record<string, Guide[]>;
