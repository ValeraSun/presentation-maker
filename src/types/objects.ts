import type { z } from "zod";
import type {
	ImageSchema,
	ObjectSchema,
	TextSchema,
} from "@/schemas/presentation.js";

type SlideObject = z.infer<typeof ObjectSchema>;
type TextObject = z.infer<typeof TextSchema>;
type ImageObject = z.infer<typeof ImageSchema>;

export type { ImageObject, SlideObject, TextObject };
