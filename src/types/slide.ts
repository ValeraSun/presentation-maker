import type { z } from "zod";
import type {
	SlideSchema,
	BackgroundSchema,
	GradientKindSchema,
} from "@/schemas/presentation.js";

type Slide = z.infer<typeof SlideSchema>;
type Background = z.infer<typeof BackgroundSchema>;
type GradientKind = z.infer<typeof GradientKindSchema>;

export type { Background, GradientKind, Slide };
