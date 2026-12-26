import { createSlice, current, type PayloadAction } from "@reduxjs/toolkit";
import { generateId } from "@/functions/id.js";
import * as objects from "@/functions/objects.js";
import { updatePresentationName } from "@/functions/presentation.js";
import * as slides from "@/functions/slide.js";
import type { Presentation } from "@/types/presentation.js";
import type { Background, Slide } from "@/types/slide.js";

type Position = { objectId: string; x: number; y: number };
type Resize = { objectId: string; width: number; height: number };
type ImageData = {
	slideId: string;
	src: string;
	width: number;
	height: number;
};
type TextStyle = {
	slideId: string;
	objectId: string;
	fontFamily: string;
	fontSize: number;
	fontColor: string;
};

function updateSlide(
	state: Presentation,
	slideId: string,
	change: (slide: Slide) => Slide,
) {
	const index = state.slides.findIndex((slide) => slide.id === slideId);
	if (index >= 0) {
		state.slides[index] = change(state.slides[index]);
	}
}

function changeBackground(slide: Slide, background: Background): Slide {
	switch (background.type) {
		case "none":
			return slides.clearSlideBackground(slide);
		case "color":
			return slides.setSlideBackgroundColor(slide, background.color);
		case "image":
			return slides.setSlideBackgroundImage(slide, background.src);
		case "gradient":
			return slides.setSlideBackgroundGradient(
				slide,
				background.colors,
				background.angle ?? undefined,
				background.kind,
			);
	}
}

function moveObjects(slide: Slide, positions: Position[]): Slide {
	return positions.reduce(
		(result, position) =>
			objects.moveObject(result, position.objectId, position.x, position.y),
		slide,
	);
}

const initialState: Presentation = { id: "", name: "", slides: [] };

const presentationSlice = createSlice({
	name: "presentation",
	initialState,
	reducers: {
		setPresentation(_state, action: PayloadAction<Presentation>) {
			return action.payload;
		},
		renamePresentation(state, action: PayloadAction<string>) {
			if (state.name !== action.payload) {
				return updatePresentationName(state, action.payload);
			}
		},
		addSlide: {
			prepare(name?: string) {
				return { payload: { slideId: generateId(), name } };
			},
			reducer(
				state,
				action: PayloadAction<{ slideId: string; name?: string }>,
			) {
				return slides.addSlide(
					state,
					action.payload.name,
					action.payload.slideId,
				);
			},
		},
		duplicateSlide: {
			prepare(slideId: string) {
				return { payload: { slideId, copyId: generateId() } };
			},
			reducer(
				state,
				action: PayloadAction<{ slideId: string; copyId: string }>,
			) {
				return slides.duplicateSlide(
					current(state),
					action.payload.slideId,
					action.payload.copyId,
				);
			},
		},
		removeSlides(state, action: PayloadAction<string[]>) {
			return slides.removeSlides(state, action.payload);
		},
		moveSlide(
			state,
			action: PayloadAction<{ slideId: string; newIndex: number }>,
		) {
			return slides.moveSlide(
				state,
				action.payload.slideId,
				action.payload.newIndex,
			);
		},
		setBackground(
			state,
			action: PayloadAction<{ slideId: string; background: Background }>,
		) {
			const { slideId, background } = action.payload;
			updateSlide(state, slideId, (slide) =>
				changeBackground(slide, background),
			);
		},
		addTextObject: {
			prepare(slideId: string, content: string) {
				return { payload: { slideId, content, objectId: generateId() } };
			},
			reducer(
				state,
				action: PayloadAction<{
					slideId: string;
					content: string;
					objectId: string;
				}>,
			) {
				const { slideId, content, objectId } = action.payload;
				updateSlide(state, slideId, (slide) =>
					objects.addTextObject(
						slide,
						content,
						50,
						50,
						400,
						80,
						"Arial",
						24,
						"#222222",
						objectId,
					),
				);
			},
		},
		addImageObject: {
			prepare(image: ImageData) {
				return { payload: { ...image, objectId: generateId() } };
			},
			reducer(state, action: PayloadAction<ImageData & { objectId: string }>) {
				const image = action.payload;
				updateSlide(state, image.slideId, (slide) =>
					objects.addDefaultImageObject(
						slide,
						image.src,
						image,
						image.objectId,
					),
				);
			},
		},
		removeObjects(
			state,
			action: PayloadAction<{ slideId: string; objectIds: string[] }>,
		) {
			const { slideId, objectIds } = action.payload;
			updateSlide(state, slideId, (slide) =>
				objectIds.reduce(objects.removeObject, slide),
			);
		},
		moveObjects(
			state,
			action: PayloadAction<{ slideId: string; positions: Position[] }>,
		) {
			const { slideId, positions } = action.payload;
			updateSlide(state, slideId, (slide) => moveObjects(slide, positions));
		},
		resizeObject(state, action: PayloadAction<Resize & { slideId: string }>) {
			const { slideId, objectId, width, height } = action.payload;
			updateSlide(state, slideId, (slide) =>
				objects.resizeObject(slide, objectId, width, height),
			);
		},
		updateTextStyle(state, action: PayloadAction<TextStyle>) {
			const { slideId, objectId, fontFamily, fontSize, fontColor } =
				action.payload;
			updateSlide(state, slideId, (slide) =>
				objects.updateTextObjectStyle(
					slide,
					objectId,
					fontFamily,
					fontSize,
					fontColor,
				),
			);
		},
	},
});

const presentationActions = presentationSlice.actions;
export {
	presentationSlice,
	presentationActions,
	moveObjects,
	type Position,
	type Resize,
};
