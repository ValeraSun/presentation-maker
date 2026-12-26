import { pb } from "@/lib/pocketbase.js";
import { PresentationSchema } from "@/schemas/presentation.js";
import type { Presentation } from "@/types/presentation.js";
import { importImages, prepareImages } from "./storage.js";

type PresentationRecord = {
	id: string;
	name: string;
	data: unknown;
	updated: string;
};
const records = pb.collection<PresentationRecord>("presentations");

function parseRecord(record: PresentationRecord) {
	const data =
		typeof record.data === "string" ? JSON.parse(record.data) : record.data;
	return PresentationSchema.parse({
		...data,
		id: record.id,
		name: record.name,
	});
}

async function listPresentations() {
	const items = await records.getFullList({ sort: "-updated" });
	return Promise.all(
		items.map(async (record) => {
			const document = parseRecord(record);
			const preview = { ...document, slides: document.slides.slice(0, 1) };
			await prepareImages(preview);
			return {
				...preview,
				updated: String(record.updated),
				count: document.slides.length,
			};
		}),
	);
}

async function getPresentation(id: string) {
	const document = parseRecord(await records.getOne(id));
	await prepareImages(document);
	return document;
}

async function saveDocument(presentation: Presentation) {
	const { id, name, slides } = PresentationSchema.parse(presentation);
	if (!name.trim() || name.length > 200)
		throw new Error("Название должно содержать от 1 до 200 символов");
	await records.update(id, { name, data: { slides } });
}

async function createDocument(input: Presentation) {
	const document = PresentationSchema.parse(input);
	document.name = document.name.trim() || "Без названия";
	const record = await records.create({
		user_id: pb.authStore.record?.id,
		name: document.name,
		data: { slides: [] },
	});
	document.id = record.id;
	try {
		await importImages(document);
		await saveDocument(document);
		return document.id;
	} catch (error) {
		await records.delete(record.id);
		throw error;
	}
}

async function deleteDocument(id: string) {
	await records.delete(id);
	return id;
}

export {
	listPresentations,
	getPresentation,
	createDocument,
	saveDocument,
	deleteDocument,
};
