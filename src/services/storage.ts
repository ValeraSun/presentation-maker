import { pb } from "@/lib/pocketbase.js";
import type { Presentation } from "@/types/presentation.js";

const cache = new Map<string, string>();
const filesRoot = new URL("/api/files/", pb.baseURL).href;

function clearImages() {
	for (const url of cache.values()) URL.revokeObjectURL(url);
	cache.clear();
}

function displayUrl(src: string) {
	return cache.get(src) ?? src;
}

function imageFields(document: Presentation) {
	const fields: { src: string }[] = [];
	for (const slide of document.slides) {
		if (slide.background.type === "image") fields.push(slide.background);
		for (const object of slide.objects) {
			if (object.type === "image") fields.push(object);
		}
	}
	return fields;
}

async function prepareImages(document: Presentation) {
	const sources = new Set(imageFields(document).map((field) => field.src));
	const missing = [...sources].filter(
		(src) => src.startsWith(filesRoot) && !cache.has(src),
	);
	if (!missing.length) return;
	const session = pb.authStore.token;
	const token = await pb.files.getToken();
	await Promise.all(
		missing.map(async (src) => {
			const url = new URL(src);
			if (
				url.origin !== new URL(filesRoot).origin ||
				!url.pathname.startsWith("/api/files/")
			)
				return;
			url.searchParams.set("token", token);
			const response = await fetch(url, { redirect: "error" });
			if (!response.ok) throw new Error("Не удалось загрузить изображение");
			const blob = await response.blob();
			if (session === pb.authStore.token && !cache.has(src)) {
				cache.set(src, URL.createObjectURL(blob));
			}
		}),
	);
}

async function uploadImage(id: string, file: File) {
	const session = pb.authStore.token;
	const record = await pb
		.collection("images")
		.create({ presentation_id: id, file });
	if (session !== pb.authStore.token) throw new Error("Сессия изменилась");
	const src = pb.files.getURL(record, record.file);
	cache.set(src, URL.createObjectURL(file));
	return src;
}

async function importImages(document: Presentation) {
	const uploaded = new Map<string, string>();
	for (const field of imageFields(document)) {
		if (!field.src.startsWith("data:image/")) continue;
		let url = uploaded.get(field.src);
		if (!url) {
			const blob = await (await fetch(field.src)).blob();
			const file = new File([blob], "image." + blob.type.split("/")[1], {
				type: blob.type,
			});
			url = await uploadImage(document.id, file);
			uploaded.set(field.src, url);
		}
		field.src = url;
	}
}

function dataUrl(blob: Blob) {
	return new Promise<string>((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(String(reader.result));
		reader.onerror = () => reject(reader.error);
		reader.readAsDataURL(blob);
	});
}

async function portableCopy(document: Presentation) {
	const copy = structuredClone(document);
	await prepareImages(copy);
	for (const field of imageFields(copy)) {
		const url = cache.get(field.src);
		if (url) field.src = await dataUrl(await (await fetch(url)).blob());
	}
	return copy;
}

export {
	clearImages,
	displayUrl,
	prepareImages,
	uploadImage,
	importImages,
	portableCopy,
};
