import { setActiveSlide } from "@/functions/slide.js";
import type { Presentation } from "@/types/presentation.js";
import type { Slide } from "@/types/slide.js";

let currentPresentation: Presentation | null = null;
const editorChangeHandlers = new Set<() => void>();
const past: Presentation[] = [];
const future: Presentation[] = [];
let previewMode = false;

function setInitialState(presentation: Presentation): void {
	currentPresentation = presentation;
	past.length = 0;
	future.length = 0;
}

function getState(): Presentation | null {
	return currentPresentation;
}

function notifyEditorChange(): void {
	for (const handler of editorChangeHandlers) {
		handler();
	}
}

function dispatch<Args extends unknown[]>(
	modifier: (presentation: Presentation, ...args: Args) => Presentation,
	...args: Args
): void {
	if (!currentPresentation) {
		return;
	}

	const next = modifier(currentPresentation, ...args);
	if (next === currentPresentation) {
		return;
	}

	past.push(currentPresentation);
	future.length = 0;
	currentPresentation = next;
	notifyEditorChange();
}

function selectSlide(slideId: string): void {
	if (!currentPresentation || currentPresentation.activeSlideId === slideId) {
		return;
	}

	const next = setActiveSlide(currentPresentation, slideId);
	if (next !== currentPresentation) {
		currentPresentation = next;
		notifyEditorChange();
	}
}

function getHistoryState() {
	return { canUndo: past.length > 0, canRedo: future.length > 0 };
}

function undo(): void {
	const previous = past.pop();
	if (currentPresentation && previous) {
		future.push(currentPresentation);
		currentPresentation = previous;
		notifyEditorChange();
	}
}

function redo(): void {
	const next = future.pop();
	if (currentPresentation && next) {
		past.push(currentPresentation);
		currentPresentation = next;
		notifyEditorChange();
	}
}

function updateSlide(
	presentation: Presentation,
	slideId: string,
	modifier: (slide: Slide) => Slide,
): Presentation {
	const slides = presentation.slides.map((slide) => {
		if (slide.id === slideId) {
			return modifier(slide);
		}
		return slide;
	});
	return slides.some((slide, index) => slide !== presentation.slides[index])
		? { ...presentation, slides }
		: presentation;
}

function addEditorChangeHandler(handler: () => void): () => void {
	editorChangeHandlers.add(handler);
	return () => {
		editorChangeHandlers.delete(handler);
	};
}

function setPreviewMode(mode: boolean): void {
	previewMode = mode;
	notifyEditorChange();
}

function getPreviewMode(): boolean {
	return previewMode;
}

export {
	addEditorChangeHandler,
	dispatch,
	getHistoryState,
	getPreviewMode,
	getState,
	redo,
	selectSlide,
	setInitialState,
	setPreviewMode,
	undo,
	updateSlide,
};
