import type { Presentation } from "@/types/presentation.js";
import type { Background, GradientKind, Slide } from "@/types/slide.js";
import { generateId } from "./id.js";
import { isSlideObject } from "./objects.js";

function isBackground(value: unknown): value is Background {
	if (typeof value !== "object" || value === null) {
		return false;
	}

	const background = value as Partial<
		Record<"type" | "color" | "src" | "colors" | "angle" | "kind", unknown>
	>;
	switch (background.type) {
		case "none":
			return true;
		case "color":
			return typeof background.color === "string";
		case "image":
			return typeof background.src === "string";
		case "gradient":
			return (
				Array.isArray(background.colors) &&
				background.colors.every((color) => typeof color === "string") &&
				(background.angle === null || Number.isFinite(background.angle)) &&
				(background.kind === undefined ||
					background.kind === "linear" ||
					background.kind === "radial")
			);
		default:
			return false;
	}
}

function isSlide(object: unknown): object is Slide {
	const candidate = object as
		| Partial<Record<keyof Slide, unknown>>
		| null
		| undefined;
	return (
		typeof candidate === "object" &&
		candidate !== null &&
		typeof candidate?.id === "string" &&
		typeof candidate.name === "string" &&
		isBackground(candidate.background) &&
		Array.isArray(candidate.objects) &&
		candidate.objects.every(isSlideObject)
	);
}

function createDefaultSlide(slideName: string, id = generateId()): Slide {
	return {
		id,
		name: slideName,
		background: { type: "none" },
		objects: [],
	};
}

function addSlide(
	presentation: Presentation,
	slideName?: string,
	id = generateId(),
): Presentation {
	const newSlide = createDefaultSlide(
		slideName || `Слайд ${presentation.slides.length + 1}`,
		id,
	);
	return {
		...presentation,
		slides: [...presentation.slides, newSlide],
	};
}

function removeSlides(
	presentation: Presentation,
	slideIds: string[],
): Presentation {
	const removeSet = new Set(slideIds);

	const newSlides = presentation.slides.filter(
		(slide) => !removeSet.has(slide.id),
	);

	if (newSlides.length === presentation.slides.length) return presentation;
	return { ...presentation, slides: newSlides };
}

function moveSlide(
	presentation: Presentation,
	slideId: string,
	newIndex: number,
): Presentation {
	const currentIndex = presentation.slides.findIndex(
		(slide) => slide.id === slideId,
	);

	if (currentIndex === -1 || currentIndex === newIndex) {
		return presentation;
	}

	const newSlides = [...presentation.slides];
	const [movedSlide] = newSlides.splice(currentIndex, 1);

	if (!movedSlide) {
		return presentation;
	}

	const normalizeIndex = Math.max(0, Math.min(newIndex, newSlides.length));
	newSlides.splice(normalizeIndex, 0, movedSlide);

	return {
		...presentation,
		slides: newSlides,
	};
}

function duplicateSlide(
	presentation: Presentation,
	slideId: string,
	copyId = generateId(),
): Presentation {
	const newSlides = [...presentation.slides];

	const originalIndex = newSlides.findIndex((slide) => slide.id === slideId);
	if (originalIndex === -1) {
		return presentation;
	}

	const duplicate = structuredClone(newSlides[originalIndex]);
	duplicate.id = copyId;

	newSlides.splice(originalIndex + 1, 0, duplicate);

	return {
		...presentation,
		slides: newSlides,
	};
}

function setSlideBackgroundColor(slide: Slide, color: string): Slide {
	return {
		...slide,
		background: {
			type: "color",
			color,
		},
	};
}

function setSlideBackgroundImage(slide: Slide, url: string): Slide {
	return {
		...slide,
		background: {
			type: "image",
			src: url,
		},
	};
}

function setSlideBackgroundGradient(
	slide: Slide,
	colors: string[],
	angle?: number,
	kind: GradientKind = "linear",
): Slide {
	return {
		...slide,
		background: {
			type: "gradient",
			colors: [...colors],
			angle: angle ?? null,
			...(kind === "radial" ? { kind } : {}),
		},
	};
}

function clearSlideBackground(slide: Slide): Slide {
	return {
		...slide,
		background: {
			type: "none",
		},
	};
}

export {
	addSlide,
	clearSlideBackground,
	createDefaultSlide,
	duplicateSlide,
	isSlide,
	moveSlide,
	removeSlides,
	setSlideBackgroundColor,
	setSlideBackgroundGradient,
	setSlideBackgroundImage,
};
