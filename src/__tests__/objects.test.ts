import { describe, expect, it } from "vitest";
import {
	addDefaultImageObject,
	addImageObject,
	addTextObject,
	isSlideObject,
	moveObject,
	removeObject,
	resizeObject,
	updateTextObjectStyle,
} from "../functions/objects.js";
import type { ImageObject, TextObject } from "../types/objects.js";
import type { Slide } from "../types/slide.js";

const textObject: TextObject = {
	id: "text",
	type: "text",
	content: "Текст",
	x: 10,
	y: 20,
	width: 100,
	height: 40,
	fontFamily: "Arial",
	fontSize: 20,
	fontColor: "#000000",
};

const imageObject: ImageObject = {
	id: "image",
	type: "image",
	src: "image.png",
	x: 0,
	y: 0,
	width: 100,
	height: 50,
};

function makeSlide(): Slide {
	return {
		id: "slide",
		name: "Слайд",
		background: { type: "none" },
		objects: [{ ...textObject }, { ...imageObject }],
	};
}

describe("addTextObject", () => {
	it("appends a text object with the supplied position, size and style", () => {
		const slide = makeSlide();
		const original = structuredClone(slide);

		const updated = addTextObject(
			slide,
			"Заголовок",
			5,
			6,
			90,
			30,
			"Georgia",
			28,
			"#123456",
		);
		const added = updated.objects[2];

		expect(updated.objects.slice(0, 2)).toEqual(original.objects);
		expect(added).toMatchObject({
			type: "text",
			content: "Заголовок",
			x: 5,
			y: 6,
			width: 90,
			height: 30,
			fontFamily: "Georgia",
			fontSize: 28,
			fontColor: "#123456",
		});
		expect(added.id).toBeTruthy();
		expect(updated.objects).not.toBe(slide.objects);
		expect(slide).toEqual(original);
	});

	it("accepts empty text and coordinates at zero", () => {
		const slide: Slide = { ...makeSlide(), objects: [] };
		const original = structuredClone(slide);

		const updated = addTextObject(
			slide,
			"",
			0,
			0,
			50,
			20,
			"Arial",
			8,
			"#000000",
		);

		expect(updated.objects).toHaveLength(1);
		expect(updated.objects[0]).toMatchObject({
			type: "text",
			content: "",
			x: 0,
			y: 0,
		});
		expect(slide).toEqual(original);
	});
});

describe("addImageObject", () => {
	it("appends an image with its source and geometry without editing the slide", () => {
		const slide = makeSlide();
		const original = structuredClone(slide);

		const updated = addImageObject(slide, "photo.png", 15, 25, 300, 180);
		const added = updated.objects[2];

		expect(added).toMatchObject({
			type: "image",
			src: "photo.png",
			x: 15,
			y: 25,
			width: 300,
			height: 180,
		});
		expect(added.id).toBeTruthy();
		expect(updated.objects.slice(0, 2)).toEqual(original.objects);
		expect(updated.objects).not.toBe(slide.objects);
		expect(slide).toEqual(original);
	});

	it("accepts a data URL and a position partly outside the slide", () => {
		const slide: Slide = { ...makeSlide(), objects: [] };
		const original = structuredClone(slide);
		const src = "data:image/png;base64,AA==";

		const updated = addImageObject(slide, src, -10, 0, 100, 50);

		expect(updated.objects).toHaveLength(1);
		expect(updated.objects[0]).toMatchObject({
			type: "image",
			src,
			x: -10,
			y: 0,
		});
		expect(slide).toEqual(original);
	});
});

describe("addDefaultImageObject", () => {
	it("appends an image with the default geometry", () => {
		const slide = makeSlide();
		const original = structuredClone(slide);

		const updated = addDefaultImageObject(slide, "photo.png");

		expect(updated.objects[2]).toMatchObject({
			type: "image",
			src: "photo.png",
			x: 200,
			y: 150,
			width: 300,
			height: 200,
		});
		expect(updated.objects.slice(0, 2)).toEqual(original.objects);
		expect(slide).toEqual(original);
	});

	it("keeps the supplied image size and leaves the empty slide unchanged", () => {
		const slide: Slide = { ...makeSlide(), objects: [] };
		const original = structuredClone(slide);
		const src = "data:image/png;base64,AA==";

		const size = { width: 1200, height: 900 };
		const updated = addDefaultImageObject(slide, src, size);

		expect(updated.objects).toHaveLength(1);
		expect(updated.objects[0]).toMatchObject({
			type: "image",
			src,
			x: 200,
			y: 150,
			width: 1200,
			height: 900,
		});
		expect(size).toEqual({ width: 1200, height: 900 });
		expect(updated.objects).not.toBe(slide.objects);
		expect(slide).toEqual(original);
	});
});

describe("removeObject", () => {
	it("removes the requested object and preserves the other objects", () => {
		const slide = makeSlide();
		const original = structuredClone(slide);

		const updated = removeObject(slide, textObject.id);

		expect(updated.objects).toEqual([imageObject]);
		expect(updated.objects[0]).toBe(slide.objects[1]);
		expect(slide).toEqual(original);
	});

	it("ignores an unknown ID or removal from an empty slide", () => {
		const slide = makeSlide();
		const empty = { ...slide, objects: [] };
		const original = structuredClone([slide, empty]);

		expect(removeObject(slide, "missing")).toBe(slide);
		expect(removeObject(empty, textObject.id)).toBe(empty);
		expect([slide, empty]).toEqual(original);
	});

	it("returns an independent array even when the last object is removed", () => {
		const slide: Slide = { ...makeSlide(), objects: [{ ...textObject }] };
		const original = structuredClone(slide);

		const updated = removeObject(slide, textObject.id);

		expect(updated.objects).toEqual([]);
		expect(updated.objects).not.toBe(slide.objects);
		updated.objects.push({ ...imageObject });
		expect(slide).toEqual(original);
	});
});

describe("moveObject", () => {
	it("updates only the object position", () => {
		const slide = makeSlide();
		const original = structuredClone(slide);

		const moved = moveObject(slide, textObject.id, 50, 60);

		expect(moved.objects).toEqual([
			{ ...textObject, x: 50, y: 60 },
			imageObject,
		]);
		expect(slide).toEqual(original);
	});

	it("moves to a negative or zero coordinate and ignores an unknown ID", () => {
		const slide = makeSlide();
		const original = structuredClone(slide);

		expect(moveObject(slide, imageObject.id, -10, 0).objects[1]).toEqual({
			...imageObject,
			x: -10,
		});
		expect(moveObject(slide, "missing", 50, 60)).toBe(slide);
		expect(slide).toEqual(original);
	});

	it("copies the moved object without replacing the untouched one", () => {
		const slide = makeSlide();
		const original = structuredClone(slide);

		const moved = moveObject(slide, textObject.id, 50, 60);

		expect(moved.objects).not.toBe(slide.objects);
		expect(moved.objects[0]).not.toBe(slide.objects[0]);
		expect(moved.objects[1]).toBe(slide.objects[1]);
		expect(slide).toEqual(original);
	});
});

describe("resizeObject", () => {
	it("updates the requested dimensions and preserves the position", () => {
		const slide = makeSlide();
		const original = structuredClone(slide);

		const resized = resizeObject(slide, imageObject.id, 320, 180);

		expect(resized.objects).toEqual([
			textObject,
			{ ...imageObject, width: 320, height: 180 },
		]);
		expect(slide).toEqual(original);
	});

	it("ignores an unknown object ID", () => {
		const slide = makeSlide();
		const original = structuredClone(slide);

		expect(resizeObject(slide, "missing", 320, 180)).toBe(slide);
		expect(slide).toEqual(original);
	});

	it("copies the resized object and preserves the prior version", () => {
		const slide = makeSlide();
		const original = structuredClone(slide);

		const resized = resizeObject(slide, textObject.id, 30, 30);

		expect(resized.objects[0]).toMatchObject({ width: 30, height: 30 });
		expect(resized.objects).not.toBe(slide.objects);
		expect(resized.objects[0]).not.toBe(slide.objects[0]);
		expect(resized.objects[1]).toBe(slide.objects[1]);
		expect(slide).toEqual(original);
	});
});

describe("updateTextObjectStyle", () => {
	it("sets the font, size and color without changing the text or geometry", () => {
		const slide = makeSlide();
		const original = structuredClone(slide);

		const updated = updateTextObjectStyle(
			slide,
			textObject.id,
			"Georgia",
			48,
			"#ff0000",
		);

		expect(updated.objects).toEqual([
			{
				...textObject,
				fontFamily: "Georgia",
				fontSize: 48,
				fontColor: "#ff0000",
			},
			imageObject,
		]);
		expect(slide).toEqual(original);
	});

	it("ignores images and unknown object IDs", () => {
		const slide = makeSlide();
		const original = structuredClone(slide);

		expect(
			updateTextObjectStyle(slide, imageObject.id, "Georgia", 48, "#ff0000"),
		).toBe(slide);
		expect(
			updateTextObjectStyle(slide, "missing", "Georgia", 48, "#ff0000"),
		).toBe(slide);
		expect(slide).toEqual(original);
	});

	it("keeps the previous style in the original text object", () => {
		const slide = makeSlide();
		const original = structuredClone(slide);

		const updated = updateTextObjectStyle(
			slide,
			textObject.id,
			"Arial",
			20,
			"#ffffff",
		);

		expect(updated.objects[0]).toMatchObject({ fontColor: "#ffffff" });
		expect(updated.objects[0]).not.toBe(slide.objects[0]);
		expect(updated.objects[1]).toBe(slide.objects[1]);
		expect(slide).toEqual(original);
	});
});

describe("isSlideObject", () => {
	it("accepts text and image objects without modifying their fields", () => {
		const validValues = [{ ...textObject }, { ...imageObject, x: -10 }];
		const original = structuredClone(validValues);

		for (const value of validValues) {
			expect(isSlideObject(value)).toBe(true);
		}
		expect(validValues).toEqual(original);
	});

	it("rejects invalid object types, geometry and required fields", () => {
		const invalidValues = [
			null,
			{ ...textObject, id: 1 },
			{ ...textObject, type: "unknown" },
			{ ...textObject, width: Number.NaN },
			{ ...textObject, height: Number.POSITIVE_INFINITY },
			{ ...imageObject, x: "0" },
			{ ...imageObject, src: undefined },
			{ ...textObject, content: undefined },
			{ ...textObject, fontFamily: 1 },
			{ ...textObject, fontSize: "20" },
			{ ...textObject, fontColor: undefined },
		];
		const original = structuredClone(invalidValues);

		for (const value of invalidValues) {
			expect(isSlideObject(value)).toBe(false);
		}
		expect(invalidValues).toEqual(original);
	});
});
