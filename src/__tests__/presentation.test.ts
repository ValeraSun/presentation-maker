import { describe, expect, it } from "vitest";
import { addImageObject, addTextObject } from "../functions/objects.js";
import {
	createPresentation,
	isPresentation,
	loadPresentation,
	savePresentation,
	updatePresentationName,
} from "../functions/presentation.js";
import {
	createDefaultSlide,
	setSlideBackgroundGradient,
	setSlideBackgroundImage,
} from "../functions/slide.js";

describe("createPresentation", () => {
	it("creates a named presentation with its first slide selected", () => {
		const presentation = createPresentation("Презентация");

		expect(presentation.id).toBeTruthy();
		expect(presentation.name).toBe("Презентация");
		expect(presentation.slides).toHaveLength(1);
		expect(presentation.slides[0]).toMatchObject({
			name: "Слайд 1",
			background: { type: "none" },
			objects: [],
		});
		expect(presentation.activeSlideId).toBe(presentation.slides[0].id);
	});

	it("accepts an empty name and creates independent slide data", () => {
		const first = createPresentation("");
		const second = createPresentation("");
		const original = structuredClone(first);

		second.slides[0].objects.push({
			id: "image",
			type: "image",
			src: "image.png",
			x: 0,
			y: 0,
			width: 50,
			height: 50,
		});

		expect(first.name).toBe("");
		expect(second.slides).not.toBe(first.slides);
		expect(second.slides[0]).not.toBe(first.slides[0]);
		expect(first).toEqual(original);
	});
});

describe("updatePresentationName", () => {
	it("changes the name and keeps the slide list and active slide", () => {
		const presentation = createPresentation("До");
		const original = structuredClone(presentation);

		const renamed = updatePresentationName(presentation, "После");

		expect(renamed).toEqual({ ...original, name: "После" });
		expect(presentation).toEqual(original);
	});

	it("allows an empty name", () => {
		const presentation = createPresentation("Черновик");

		expect(updatePresentationName(presentation, "").name).toBe("");
		expect(presentation.name).toBe("Черновик");
	});

	it("returns a new presentation and reuses the unchanged slide list", () => {
		const presentation = createPresentation("Исходник");
		const original = structuredClone(presentation);

		const renamed = updatePresentationName(presentation, "Копия");

		expect(renamed).not.toBe(presentation);
		expect(renamed.slides).toBe(presentation.slides);
		expect(presentation).toEqual(original);
	});
});

describe("savePresentation", () => {
	it("serializes the presentation and its contents without changing them", () => {
		const slide = addTextObject(
			createDefaultSlide("Текст"),
			"Привет",
			0,
			0,
			100,
			50,
			"Arial",
			24,
			"#333333",
		);
		const presentation = {
			...createPresentation("Сохранение"),
			slides: [slide],
			activeSlideId: slide.id,
		};
		const original = structuredClone(presentation);

		const json = savePresentation(presentation);

		expect(JSON.parse(json)).toEqual(original);
		expect(presentation).toEqual(original);
	});

	it("serializes a presentation without slides or an active slide", () => {
		const presentation = { id: "p", name: "", slides: [], activeSlideId: null };
		const original = structuredClone(presentation);

		expect(JSON.parse(savePresentation(presentation))).toEqual(original);
		expect(presentation).toEqual(original);
	});
});

describe("loadPresentation", () => {
	it("loads text, images and all configured backgrounds into independent objects", () => {
		const first = addTextObject(
			setSlideBackgroundGradient(
				createDefaultSlide("Линейный"),
				["red", "blue"],
				0,
			),
			"Привет",
			0,
			0,
			100,
			50,
			"Arial",
			24,
			"#333333",
		);
		const second = addImageObject(
			setSlideBackgroundGradient(
				createDefaultSlide("Радиальный"),
				["white", "black"],
				undefined,
				"radial",
			),
			"image.png",
			0,
			0,
			100,
			50,
		);
		const third = setSlideBackgroundImage(
			createDefaultSlide("Картинка"),
			"background.png",
		);
		const presentation = {
			...createPresentation("Загрузка"),
			slides: [first, second, third],
			activeSlideId: first.id,
		};
		const original = structuredClone(presentation);
		const json = savePresentation(presentation);

		const loaded = loadPresentation(json);

		expect(loaded).toEqual(original);
		expect(loaded.slides[1]).not.toBe(second);
		expect(loaded.slides[1].objects[0]).not.toBe(second.objects[0]);
		expect(presentation).toEqual(original);
	});

	it("loads a valid presentation with no slides", () => {
		const presentation = {
			id: "p",
			name: "Пустая",
			slides: [],
			activeSlideId: null,
		};
		const original = structuredClone(presentation);

		expect(loadPresentation(savePresentation(presentation))).toEqual(original);
		expect(presentation).toEqual(original);
	});

	it("keeps the active slide unset when loading existing slides without a selection", () => {
		const presentation = {
			...createPresentation("Без выбора"),
			activeSlideId: null,
		};
		const original = structuredClone(presentation);

		const loaded = loadPresentation(savePresentation(presentation));

		expect(loaded.slides).toEqual(original.slides);
		expect(loaded.activeSlideId).toBeNull();
		expect(presentation).toEqual(original);
	});

	it("uses the fallback for malformed JSON or invalid model data", () => {
		const fallback = createPresentation("Запасной вариант");
		const original = structuredClone(fallback);

		for (const json of [
			"",
			"{",
			"null",
			"[]",
			'{"id":"p","name":"P","slides":[]}',
		]) {
			expect(loadPresentation(json, () => fallback)).toBe(fallback);
		}
		expect(loadPresentation("{")).toMatchObject({
			name: "",
			slides: [{ objects: [] }],
		});
		expect(fallback).toEqual(original);
	});
});

describe("isPresentation", () => {
	it("accepts a populated or empty presentation without modifying the input", () => {
		const populated = createPresentation("Презентация");
		const empty = { ...populated, slides: [], activeSlideId: null };
		const original = structuredClone([populated, empty]);

		expect(isPresentation(populated)).toBe(true);
		expect(isPresentation(empty)).toBe(true);
		expect([populated, empty]).toEqual(original);
	});

	it("rejects malformed fields, slides and references to unknown slides", () => {
		const presentation = createPresentation("Презентация");
		const invalidValues = [
			null,
			"presentation",
			{ ...presentation, id: 1 },
			{ ...presentation, name: null },
			{ ...presentation, slides: undefined },
			{ ...presentation, slides: [{ id: "slide", name: "Неполный слайд" }] },
			{ ...presentation, activeSlideId: "missing" },
		];
		const original = structuredClone(invalidValues);

		for (const value of invalidValues) {
			expect(isPresentation(value)).toBe(false);
		}
		expect(invalidValues).toEqual(original);
	});
});
