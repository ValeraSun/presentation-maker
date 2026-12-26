import { configureStore } from "@reduxjs/toolkit";
import { expect, it } from "vitest";
import { createTestPresentation } from "@/data.js";
import { rootReducer } from "@/store/index.js";
import {
	getCanRedo,
	getCanUndo,
	getSelectedIds,
} from "@/store/selectors.js";
import {
	selectObject,
	setActiveSlide,
	setPreviewMode,
	setZoom,
} from "@/store/slices/editorSlice.js";
import { redo, undo } from "@/store/slices/historySlice.js";
import { presentationActions as actions } from "@/store/slices/presentationSlice.js";
import { fetchDocument, saveDocument } from "@/store/slices/serverSlice.js";

function makeStore() {
	const store = configureStore({ reducer: rootReducer });
	store.dispatch(actions.setPresentation(createTestPresentation()));
	return store;
}

it("keeps navigation and selection out of the document and history", () => {
	const store = makeStore();
	const { presentation } = store.getState();
	const [first, second] = presentation.slides;
	expect(store.getState().editor.activeSlideId).toBe(first.id);
	store.dispatch(
		selectObject({ objectId: first.objects[0].id, multiple: false }),
	);
	store.dispatch(setZoom(1.5));
	store.dispatch(setPreviewMode(true));
	store.dispatch(setActiveSlide("missing"));
	expect(getSelectedIds(store.getState())).toEqual([first.objects[0].id]);
	store.dispatch(setActiveSlide(second.id));
	expect(store.getState().editor).toEqual({
		activeSlideId: second.id,
		selectedObjectIds: [],
		isPreviewMode: true,
		zoom: 1.5,
	});
	expect(store.getState().presentation).toBe(presentation);
	expect(getCanUndo(store.getState())).toBe(false);
});

it("undoes a group move in one step and keeps redo across navigation", () => {
	const store = makeStore();
	const [first, second] = store.getState().presentation.slides;
	const positions = first.objects.map((object) => ({
		objectId: object.id,
		x: 10,
		y: 20,
	}));
	store.dispatch(actions.moveObjects({ slideId: first.id, positions }));
	const moved = store.getState().presentation;
	expect(moved.slides[0].objects.map((object) => object.x)).toEqual([10, 10]);
	store.dispatch(undo());
	expect(store.getState().presentation.slides[0]).toEqual(first);
	expect(getCanUndo(store.getState())).toBe(false);
	store.dispatch(setActiveSlide(second.id));
	store.dispatch(redo());
	expect(store.getState().presentation).toEqual(moved);
	expect(store.getState().editor.activeSlideId).toBe(second.id);
	store.dispatch(undo());
	store.dispatch(actions.renamePresentation("Новая версия"));
	expect(getCanRedo(store.getState())).toBe(false);
});

it("drops deleted selections and resets history on import", () => {
	const store = makeStore();
	const [slide] = store.getState().presentation.slides;
	const objectIds = slide.objects.map((object) => object.id);
	for (const objectId of objectIds) {
		store.dispatch(selectObject({ objectId, multiple: true }));
	}
	expect(getSelectedIds(store.getState())).toEqual(objectIds);
	store.dispatch(actions.removeObjects({ slideId: slide.id, objectIds }));
	expect(store.getState().editor.selectedObjectIds).toEqual([]);
	store.dispatch(undo());
	expect(store.getState().presentation.slides[0].objects).toEqual(
		slide.objects,
	);
	store.dispatch(actions.setPresentation(createTestPresentation()));
	expect(store.getState().history).toEqual({ past: [], future: [] });
});

it("selects added slides and recovers after deleting the last slide", () => {
	const store = makeStore();
	const add = actions.addSlide();
	store.dispatch(add);
	store.dispatch(setActiveSlide(add.payload.slideId));
	expect(store.getState().editor.activeSlideId).toBe(add.payload.slideId);
	store.dispatch(actions.removeSlides([add.payload.slideId]));
	const { slides } = store.getState().presentation;
	expect(store.getState().editor.activeSlideId).toBe(slides[0].id);
	store.dispatch(actions.removeSlides(slides.map((slide) => slide.id)));
	expect(store.getState().editor.activeSlideId).toBeNull();
	store.dispatch(undo());
	expect(store.getState().editor.activeSlideId).toBe(slides[0].id);
});

it("replays serialized document edits with the same IDs on a different active slide", () => {
	const first = makeStore();
	const second = makeStore();
	const { presentation } = first.getState();
	second.dispatch(actions.setPresentation(presentation));
	const slideId = presentation.slides[1].id;
	second.dispatch(setActiveSlide(slideId));
	const text = actions.addTextObject(slideId, "Текст");
	const edits = [
		actions.addSlide(),
		text,
		actions.resizeObject({
			slideId,
			objectId: text.payload.objectId,
			width: 90,
			height: 40,
		}),
		actions.addImageObject({
			slideId,
			src: "image.png",
			width: 50,
			height: 60,
		}),
		actions.duplicateSlide(slideId),
	];
	for (const edit of edits) {
		first.dispatch(edit);
		second.dispatch(JSON.parse(JSON.stringify(edit)));
	}
	expect(first.getState().presentation).toEqual(second.getState().presentation);
	expect(first.getState().editor.activeSlideId).toBe(presentation.slides[0].id);
	expect(second.getState().editor.activeSlideId).toBe(slideId);
	expect(first.getState().presentation.slides[2].objects[4]).toMatchObject({
		id: text.payload.objectId,
		width: 90,
		height: 40,
	});
});

it("keeps edits dirty when an earlier save completes and preserves undo", () => {
	const store = makeStore();
	store.dispatch(actions.renamePresentation("Первое"));
	const first = store.getState().presentation;
	store.dispatch(saveDocument.pending("save", first));
	store.dispatch(actions.renamePresentation("Второе"));
	store.dispatch(saveDocument.fulfilled(undefined, "save", first));
	expect(store.getState().server.saveStatus).toBe("dirty");
	const next = store.getState().presentation;
	store.dispatch(saveDocument.pending("retry", next));
	store.dispatch(saveDocument.fulfilled(undefined, "retry", next));
	expect(store.getState().server.saveStatus).toBe("saved");
	store.dispatch(undo());
	expect(store.getState().presentation).toEqual(first);
	expect(store.getState().server.saveStatus).toBe("dirty");
});

it("ignores stale responses when opening another presentation", () => {
	const store = makeStore();
	store.dispatch(actions.renamePresentation("Черновик"));
	const latest = createTestPresentation();
	store.dispatch(fetchDocument.pending("old", "a"));
	store.dispatch(fetchDocument.pending("new", latest.id));
	store.dispatch(fetchDocument.fulfilled(latest, "new", latest.id));
	store.dispatch(fetchDocument.fulfilled(createTestPresentation(), "old", "a"));
	expect(store.getState().presentation).toEqual(latest);
	expect(store.getState().server.saveStatus).toBe("saved");
	expect(store.getState().history).toEqual({ past: [], future: [] });
});
