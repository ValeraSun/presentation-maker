import { createRoot } from "react-dom/client";
import { App } from "@/components/App.js";
import { createTestPresentation } from "./data.js";
import {
	addEditorChangeHandler,
	getPreviewMode,
	getState,
	selectSlide,
	setInitialState,
	setPreviewMode,
} from "./editor.js";

const container = document.getElementById("root");
if (!container) {
	throw new Error("Не найден контейнер приложения");
}

const root = createRoot(container);

function renderApp(): void {
	const presentation = getState();
	if (presentation) {
		root.render(<App presentation={presentation} />);
	}
}

setInitialState(createTestPresentation());
addEditorChangeHandler(renderApp);
renderApp();

document.addEventListener("keydown", (event) => {
	if (event.key === "Escape" && getPreviewMode()) {
		setPreviewMode(false);
		return;
	}

	const isPrevious = event.key === "ArrowUp" || event.key === "ArrowLeft";
	const isNext = event.key === "ArrowDown" || event.key === "ArrowRight";

	if (
		(!isPrevious && !isNext) ||
		event.defaultPrevented ||
		event.ctrlKey ||
		event.metaKey ||
		event.altKey ||
		event.shiftKey ||
		(event.target instanceof HTMLElement &&
			(event.target.isContentEditable ||
				event.target.closest("input, textarea, select")))
	) {
		return;
	}

	const presentation = getState();
	if (!presentation?.slides.length) {
		return;
	}

	event.preventDefault();
	const { slides, activeSlideId } = presentation;
	const index = slides.findIndex((slide) => slide.id === activeSlideId);
	const step = isPrevious ? -1 : 1;
	const next = slides[index < 0 ? 0 : index + step];
	if (next) {
		selectSlide(next.id);
	}
});
