import { describe, expect, it } from "vitest";
import {
	addSlide,
	clearSlideBackground,
	createDefaultSlide,
	duplicateSlide,
	isSlide,
	moveSlide,
	removeSlides,
	setActiveSlide,
	setSlideBackgroundColor,
	setSlideBackgroundGradient,
	setSlideBackgroundImage,
} from "../functions/slide.js";
import type { Presentation } from "../types/presentation.js";
import type { Background, Slide } from "../types/slide.js";

function makeSlide(id = "a"): Slide {
	return { id, name: `Слайд ${id}`, background: { type: "none" }, objects: [] };
}

function makePresentation(): Presentation {
	return {
		id: "p",
		name: "Презентация",
		activeSlideId: "b",
		slides: [makeSlide("a"), makeSlide("b"), makeSlide("c")],
	};
}

describe("createDefaultSlide", () => {
	it("creates a named slide with no background and no objects", () => {
		const slide = createDefaultSlide("Черновик");

		expect(slide.id).toBeTruthy();
		expect(slide.name).toBe("Черновик");
		expect(slide.background).toEqual({ type: "none" });
		expect(slide.objects).toEqual([]);
	});

	it("accepts an empty name and creates independent defaults", () => {
		const first = createDefaultSlide("");
		const second = createDefaultSlide("");
		const original = structuredClone(first);

		second.background = { type: "color", color: "red" };

		expect(first.name).toBe("");
		expect(second.objects).not.toBe(first.objects);
		expect(first).toEqual(original);
	});
});

describe("isSlide", () => {
	it("accepts every supported background without changing the slide", () => {
		const backgrounds: Background[] = [
			{ type: "none" },
			{ type: "color", color: "red" },
			{ type: "image", src: "background.png" },
			{ type: "gradient", colors: ["red", "blue"], angle: 90 },
			{
				type: "gradient",
				colors: ["white", "black"],
				angle: null,
				kind: "radial",
			},
		];
		const slides = backgrounds.map((background) => ({
			...makeSlide(),
			background,
		}));
		const original = structuredClone(slides);

		for (const slide of slides) {
			expect(isSlide(slide)).toBe(true);
		}
		expect(slides).toEqual(original);
	});

	it("rejects malformed backgrounds and object lists without editing them", () => {
		const slide = makeSlide();
		const invalidValues = [
			null,
			{ ...slide, id: 5 },
			{ ...slide, name: null },
			{ ...slide, background: undefined },
			{ ...slide, background: null },
			{ ...slide, background: { type: "color" } },
			{ ...slide, background: { type: "image", src: 12 } },
			{ ...slide, background: { type: "gradient", colors: "red", angle: 0 } },
			{
				...slide,
				background: { type: "gradient", colors: ["red", null], angle: 0 },
			},
			{
				...slide,
				background: { type: "gradient", colors: ["red"], angle: "0" },
			},
			{
				...slide,
				background: {
					type: "gradient",
					colors: ["red"],
					angle: 0,
					kind: "square",
				},
			},
			{ ...slide, background: { type: "unknown" } },
			{ ...slide, objects: undefined },
			{ ...slide, objects: [null] },
		];
		const original = structuredClone(invalidValues);

		for (const value of invalidValues) {
			expect(isSlide(value)).toBe(false);
		}
		expect(invalidValues).toEqual(original);
	});
});

describe("addSlide", () => {
	it("appends a named slide and makes it active", () => {
		const presentation = makePresentation();
		const original = structuredClone(presentation);

		const updated = addSlide(presentation, "Итоги");
		const added = updated.slides[3];

		expect(updated.slides.slice(0, 3)).toEqual(original.slides);
		expect(added).toMatchObject({ name: "Итоги", objects: [] });
		expect(updated.activeSlideId).toBe(added.id);
		expect(presentation).toEqual(original);
	});

	it("uses a default name for missing or empty names and leaves the input intact", () => {
		const presentation = makePresentation();
		const original = structuredClone(presentation);

		expect(addSlide(presentation).slides[3].name).toBe("Слайд 4");
		expect(addSlide(presentation, "").slides[3].name).toBe("Слайд 4");
		expect(presentation).toEqual(original);
	});

	it("selects the first slide added to an empty presentation", () => {
		const presentation: Presentation = {
			...makePresentation(),
			slides: [],
			activeSlideId: null,
		};
		const original = structuredClone(presentation);

		const updated = addSlide(presentation);

		expect(updated.slides).toHaveLength(1);
		expect(updated.slides[0].name).toBe("Слайд 1");
		expect(updated.activeSlideId).toBe(updated.slides[0].id);
		expect(presentation).toEqual(original);
	});
});

describe("removeSlides", () => {
	it("removes one slide and keeps the selected slide when it survives", () => {
		const presentation = makePresentation();
		const original = structuredClone(presentation);

		const updated = removeSlides(presentation, ["a"]);

		expect(updated.slides.map((slide) => slide.id)).toEqual(["b", "c"]);
		expect(updated.activeSlideId).toBe("b");
		expect(presentation).toEqual(original);
	});

	it("selects the first remaining slide when the active one is removed", () => {
		const presentation = makePresentation();
		const original = structuredClone(presentation);
		const ids = ["b", "c"];

		const updated = removeSlides(presentation, ids);

		expect(updated.slides).toEqual([original.slides[0]]);
		expect(updated.activeSlideId).toBe("a");
		expect(presentation).toEqual(original);
		expect(ids).toEqual(["b", "c"]);
	});

	it("clears the selection when every slide is removed and tolerates repeated or unknown IDs", () => {
		const presentation = makePresentation();
		const original = structuredClone(presentation);

		expect(removeSlides(presentation, ["a", "a", "b", "c", "missing"])).toEqual(
			{
				...original,
				slides: [],
				activeSlideId: null,
			},
		);
		expect(removeSlides(presentation, ["missing"])).toEqual(original);
		expect(presentation).toEqual(original);
	});
});

describe("moveSlide", () => {
	it("moves a slide into the middle and keeps the active ID", () => {
		const presentation = makePresentation();
		const original = structuredClone(presentation);

		const moved = moveSlide(presentation, "a", 1);

		expect(moved.slides.map((slide) => slide.id)).toEqual(["b", "a", "c"]);
		expect(moved.activeSlideId).toBe("b");
		expect(presentation).toEqual(original);
	});

	it("clamps out-of-range indices to the start and end", () => {
		const presentation = makePresentation();
		const original = structuredClone(presentation);

		expect(
			moveSlide(presentation, "b", -3).slides.map((slide) => slide.id),
		).toEqual(["b", "a", "c"]);
		expect(
			moveSlide(presentation, "b", 99).slides.map((slide) => slide.id),
		).toEqual(["a", "c", "b"]);
		expect(presentation).toEqual(original);
	});

	it("preserves the original for an unknown slide or an unchanged position", () => {
		const presentation = makePresentation();
		const original = structuredClone(presentation);

		expect(moveSlide(presentation, "missing", 0)).toBe(presentation);
		expect(moveSlide(presentation, "b", 1)).toBe(presentation);
		expect(presentation).toEqual(original);
	});
});

describe("setActiveSlide", () => {
	it("updates only the selected ID and keeps the original presentation intact", () => {
		const presentation = makePresentation();
		const original = structuredClone(presentation);

		const updated = setActiveSlide(presentation, "c");

		expect(updated.activeSlideId).toBe("c");
		expect(updated.slides).toBe(presentation.slides);
		expect(presentation).toEqual(original);
	});

	it("ignores an unknown slide ID", () => {
		const presentation = makePresentation();
		const original = structuredClone(presentation);

		expect(setActiveSlide(presentation, "missing")).toBe(presentation);
		expect(presentation).toEqual(original);
	});
});

describe("duplicateSlide", () => {
	it("inserts a copy with a new ID immediately after the source", () => {
		const presentation = makePresentation();
		const original = structuredClone(presentation);

		const duplicated = duplicateSlide(presentation, "b");
		const copy = duplicated.slides[2];

		expect(duplicated.slides.map((slide) => slide.name)).toEqual([
			"Слайд a",
			"Слайд b",
			"Слайд b",
			"Слайд c",
		]);
		expect(copy.id).toBeTruthy();
		expect(copy.id).not.toBe("b");
		expect(duplicated.activeSlideId).toBe("b");
		expect(presentation).toEqual(original);
	});

	it("copies nested objects and gradient colors independently", () => {
		const presentation = makePresentation();
		const slide = setSlideBackgroundGradient(
			presentation.slides[1],
			["red", "blue"],
			45,
		);
		slide.objects.push({
			id: "image",
			type: "image",
			src: "image.png",
			x: 0,
			y: 0,
			width: 40,
			height: 40,
		});
		presentation.slides[1] = slide;
		const original = structuredClone(presentation);

		const copy = duplicateSlide(presentation, "b").slides[2];

		expect(copy.background).toEqual(slide.background);
		expect(copy.objects).toEqual(slide.objects);
		expect(copy.objects[0]).not.toBe(slide.objects[0]);
		copy.objects[0].x = 10;
		if (copy.background.type !== "gradient")
			throw new Error("Missing copied gradient");
		copy.background.colors[0] = "green";
		expect(presentation).toEqual(original);
	});

	it("returns the original when the source ID is missing", () => {
		const presentation = makePresentation();
		const original = structuredClone(presentation);

		expect(duplicateSlide(presentation, "missing")).toBe(presentation);
		expect(presentation).toEqual(original);
	});
});

describe("setSlideBackgroundColor", () => {
	it("sets a solid color on a new slide value", () => {
		const slide = makeSlide();
		const original = structuredClone(slide);

		const updated = setSlideBackgroundColor(slide, "#123456");

		expect(updated).not.toBe(slide);
		expect(updated.background).toEqual({ type: "color", color: "#123456" });
		expect(slide).toEqual(original);
	});

	it("replaces an image background without changing the earlier slide", () => {
		const slide: Slide = {
			...makeSlide(),
			background: { type: "image", src: "background.png" },
		};
		const original = structuredClone(slide);

		expect(setSlideBackgroundColor(slide, "#000000").background).toEqual({
			type: "color",
			color: "#000000",
		});
		expect(slide).toEqual(original);
	});
});

describe("setSlideBackgroundImage", () => {
	it("stores the image URL without changing the source slide", () => {
		const slide = makeSlide();
		const original = structuredClone(slide);

		const updated = setSlideBackgroundImage(slide, "background.png");

		expect(updated.background).toEqual({
			type: "image",
			src: "background.png",
		});
		expect(updated).not.toBe(slide);
		expect(slide).toEqual(original);
	});

	it("accepts a data URL and replaces the previous color", () => {
		const slide: Slide = {
			...makeSlide(),
			background: { type: "color", color: "red" },
		};
		const original = structuredClone(slide);
		const src = "data:image/png;base64,AA==";

		expect(setSlideBackgroundImage(slide, src).background).toEqual({
			type: "image",
			src,
		});
		expect(slide).toEqual(original);
	});
});

describe("setSlideBackgroundGradient", () => {
	it("preserves an explicitly supplied zero angle", () => {
		const slide = makeSlide();
		const original = structuredClone(slide);
		const colors = ["red", "blue"];

		const updated = setSlideBackgroundGradient(slide, colors, 0);

		expect(updated.background).toEqual({
			type: "gradient",
			colors: ["red", "blue"],
			angle: 0,
		});
		expect(colors).toEqual(["red", "blue"]);
		expect(slide).toEqual(original);
	});

	it("stores a radial gradient without requiring an angle", () => {
		const slide = makeSlide();
		const original = structuredClone(slide);
		const colors = ["white", "black"];

		expect(
			setSlideBackgroundGradient(slide, colors, undefined, "radial").background,
		).toEqual({
			type: "gradient",
			colors: ["white", "black"],
			angle: null,
			kind: "radial",
		});
		expect(colors).toEqual(["white", "black"]);
		expect(slide).toEqual(original);
	});

	it("copies the supplied color array and keeps the old slide unchanged", () => {
		const slide = makeSlide();
		const original = structuredClone(slide);
		const colors = ["red", "blue"];

		const updated = setSlideBackgroundGradient(slide, colors);
		expect(colors).toEqual(["red", "blue"]);
		colors.push("white");

		expect(updated.background).toEqual({
			type: "gradient",
			colors: ["red", "blue"],
			angle: null,
		});
		expect(slide).toEqual(original);
	});
});

describe("clearSlideBackground", () => {
	it("clears a configured background and keeps the other slide data", () => {
		const slide: Slide = {
			...makeSlide(),
			background: { type: "color", color: "red" },
		};
		const original = structuredClone(slide);

		const cleared = clearSlideBackground(slide);

		expect(cleared).toEqual({ ...original, background: { type: "none" } });
		expect(cleared).not.toBe(slide);
		expect(slide).toEqual(original);
	});

	it("keeps a slide with no background equivalent to its previous value", () => {
		const slide = makeSlide();
		const original = structuredClone(slide);

		expect(clearSlideBackground(slide)).toEqual(original);
		expect(slide).toEqual(original);
	});
});
