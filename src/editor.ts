// src/editor.ts
import type { Presentation } from "./types/presentation.js";

let currentPresentation: Presentation | null = null;

/**
 * Устанавливает начальное состояние презентации.
 * Вызывается один раз при загрузке приложения.
 */
function setInitialState(presentation: Presentation): void {
	currentPresentation = presentation;
}

/**
 * Возвращает актуальное состояние презентации.
 * Вызывается из index.tsx для рендеринга.
 */
function getState(): Presentation | null {
	return currentPresentation;
}

type Modifier<P = any> = (model: Presentation, params: P) => Presentation;

let modifierParams: any = null;

let editorChangeHandler: (() => void) | null = null;

function dispatch(modifier: Modifier, params: any = null): void {
	if (!currentPresentation) {
		console.error("State is not initialized! Call setInitialState first.");
		return;
	}

	modifierParams = params;
	currentPresentation = modifier(currentPresentation, params);

	// Вызываем обработчик изменения, если он установлен
	if (editorChangeHandler) {
		editorChangeHandler();
	}
}

function addEditorChangeHandler(handler: () => void): void {
	editorChangeHandler = handler;
}

export { addEditorChangeHandler, type dispatch, getState, setInitialState };
