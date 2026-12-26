import { z } from "zod";

const geometry = {
	id: z.string(),
	x: z.number(),
	y: z.number(),
	width: z.number(),
	height: z.number(),
};

const TextSchema = z.object({
	...geometry,
	type: z.literal("text"),
	content: z.string(),
	fontFamily: z.string(),
	fontSize: z.number(),
	fontColor: z.string(),
});
const ImageSchema = z.object({
	...geometry,
	type: z.literal("image"),
	src: z.string(),
});
const ObjectSchema = z.discriminatedUnion("type", [TextSchema, ImageSchema]);
const GradientKindSchema = z.enum(["linear", "radial"]);
const BackgroundSchema = z.discriminatedUnion("type", [
	z.object({ type: z.literal("none") }),
	z.object({ type: z.literal("color"), color: z.string() }),
	z.object({ type: z.literal("image"), src: z.string() }),
	z.object({
		type: z.literal("gradient"),
		colors: z.array(z.string()),
		angle: z.number().nullable(),
		kind: GradientKindSchema.optional(),
	}),
]);
const SlideSchema = z.object({
	id: z.string(),
	name: z.string(),
	background: BackgroundSchema,
	objects: z.array(ObjectSchema),
});
const PresentationSchema = z.object({
	id: z.string(),
	name: z.string(),
	slides: z.array(SlideSchema),
});

export {
	PresentationSchema,
	SlideSchema,
	BackgroundSchema,
	GradientKindSchema,
	ObjectSchema,
	TextSchema,
	ImageSchema,
};
