import type { ImageObject, SlideObject, TextObject } from "@/types/objects.js";
import type { Slide } from "@/types/slide.js";
import { generateId } from "./id.js";

function isSlideObject(value: unknown): value is SlideObject {
	if (typeof value !== "object" || value === null) {
		return false;
	}

	const object = value as Partial<
		Record<keyof TextObject | keyof ImageObject, unknown>
	>;
	const coordinates = [object.x, object.y, object.width, object.height];
	if (typeof object.id !== "string" || !coordinates.every(Number.isFinite)) {
		return false;
	}

	switch (object.type) {
		case "image":
			return typeof object.src === "string";
		case "text":
			return (
				typeof object.content === "string" &&
				typeof object.fontFamily === "string" &&
				Number.isFinite(object.fontSize) &&
				typeof object.fontColor === "string"
			);
		default:
			return false;
	}
}

function addTextObject(
	slide: Slide,
	content: string,
	x: number,
	y: number,
	width: number,
	height: number,
	fontFamily: string,
	fontSize: number,
	fontColor: string,
	id = generateId(),
): Slide {
	const object = {
		id,
		x,
		y,
		width,
		height,
		type: "text" as const,
		content,
		fontFamily,
		fontSize,
		fontColor,
	};
	return { ...slide, objects: [...slide.objects, object] };
}

function addDefaultImageObject(
	slide: Slide,
	url: string,
	size = { width: 300, height: 200 },
	id = generateId(),
): Slide {
	return addImageObject(slide, url, 200, 150, size.width, size.height, id);
}

function addImageObject(
	slide: Slide,
	url: string,
	x: number,
	y: number,
	width: number,
	height: number,
	id = generateId(),
): Slide {
	const object = {
		id,
		x,
		y,
		width,
		height,
		type: "image" as const,
		src: url,
	};
	return {
		...slide,
		objects: [...slide.objects, object],
	};
}

function removeObject(slide: Slide, objectId: string): Slide {
	const index = slide.objects.findIndex((object) => object.id === objectId);
	if (index === -1) {
		return slide;
	}

	const newObjects = [...slide.objects];

	newObjects.splice(index, 1);

	return {
		...slide,
		objects: newObjects,
	};
}

function moveObject(
	slide: Slide,
	objectId: string,
	newX: number,
	newY: number,
): Slide {
	const newObjects = [...slide.objects];

	const index = newObjects.findIndex((object) => object.id === objectId);
	if (index === -1) {
		return slide;
	}
	newObjects[index] = { ...newObjects[index], x: newX, y: newY };

	return {
		...slide,
		objects: newObjects,
	};
}

function resizeObject(
	slide: Slide,
	objectId: string,
	newWidth: number,
	newHeight: number,
): Slide {
	const newObjects = [...slide.objects];

	const index = newObjects.findIndex((object) => object.id === objectId);
	if (index === -1) {
		return slide;
	}
	newObjects[index] = {
		...newObjects[index],
		width: newWidth,
		height: newHeight,
	};

	return {
		...slide,
		objects: newObjects,
	};
}

function updateTextObjectStyle(
	slide: Slide,
	objectId: string,
	fontFamily: string,
	fontSize: number,
	fontColor: string,
): Slide {
	const newObjects = [...slide.objects];

	const index = newObjects.findIndex((object) => object.id === objectId);
	const object = newObjects[index];
	if (object?.type !== "text") {
		return slide;
	}

	newObjects[index] = { ...object, fontFamily, fontSize, fontColor };

	return {
		...slide,
		objects: newObjects,
	};
}

export {
	addDefaultImageObject,
	addImageObject,
	addTextObject,
	isSlideObject,
	moveObject,
	removeObject,
	resizeObject,
	updateTextObjectStyle,
};
