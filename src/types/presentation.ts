import type { z } from "zod";
import type { PresentationSchema } from "@/schemas/presentation.js";

type Presentation = z.infer<typeof PresentationSchema>;

export type { Presentation };
