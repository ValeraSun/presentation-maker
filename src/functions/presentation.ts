import { PresentationSchema } from "@/schemas/presentation.js";
import type { Presentation } from "@/types/presentation.js";
import { generateId } from "./id.js";
import { createDefaultSlide } from "./slide.js";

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

function isPresentation(value: unknown): value is Presentation {
	return PresentationSchema.safeParse(value).success;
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

	const result = PresentationSchema.safeParse(loaded);
	return result.success ? result.data : onInvalid();
}

export {
	createPresentation,
	isPresentation,
	loadPresentation,
	savePresentation,
	updatePresentationName,
};
