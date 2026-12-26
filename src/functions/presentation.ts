import type { Presentation } from "@/types/presentation.js";
import { generateId } from "./id.js";
import { createDefaultSlide, isSlide } from "./slide.js";

function createPresentation(name: string): Presentation {
	const slide = createDefaultSlide("Слайд 1");
	return {
		id: generateId(),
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
	return JSON.stringify({
		id: presentation.id,
		name: presentation.name,
		slides: presentation.slides,
	});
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
		candidate.slides.every(isSlide)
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
		return { id: loaded.id, name: loaded.name, slides: loaded.slides };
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
