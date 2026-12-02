import type { Presentation } from "@/types/presentation.js";
import { generateId } from "./id.js";
import { createDefaultSlide, isSlide } from "./slide.js";

function createPresentation(name: string): Presentation {
	const slide = createDefaultSlide("Слайд 1");
	return {
		id: generateId(),
		activeSlideId: slide.id,
		name: name,
		slides: [slide],
	};
}

function updatePresentationName(
	presentation: Presentation,
	name: string,
): Presentation {
	return {
		...presentation,
		name,
	};
}

function savePresentation(presentation: Presentation): string {
	return JSON.stringify(presentation);
}

function isPresentation(object: unknown): object is Presentation {
	const candidate = object as
		| Partial<Record<keyof Presentation, unknown>>
		| null
		| undefined;

	return (
		typeof candidate === "object" &&
		candidate !== null &&
		typeof candidate?.id === "string" &&
		typeof candidate?.name === "string" &&
		Array.isArray(candidate?.slides) &&
		candidate.slides.every(isSlide) &&
		(candidate.activeSlideId === null ||
			candidate.slides.some((slide) => slide.id === candidate.activeSlideId))
	);
}

function loadPresentation(
	json: string,
	onInvalid = () => createPresentation(""),
): Presentation {
	let loaded: unknown;
	try {
		loaded = JSON.parse(json);
	} catch {
		return onInvalid();
	}

	if (isPresentation(loaded)) {
		return loaded;
	}
	return onInvalid();
}

export {
	createPresentation,
	isPresentation,
	loadPresentation,
	savePresentation,
	updatePresentationName,
};
