import { type ChangeEvent, useRef, useState } from "react";
import { uploadImage } from "@/services/storage.js";
import { useAppDispatch, useAppSelector } from "@/store/hooks.js";
import { notify } from "@/store/slices/serverSlice.js";
import { store } from "@/store/index.js";

function useImageFile(
	onImage: (source: string, width: number, height: number) => void,
) {
	const inputRef = useRef<HTMLInputElement>(null);
	const id = useAppSelector((state) => state.presentation.id);
	const dispatch = useAppDispatch();
	const [uploading, setUploading] = useState(false);

	async function readImage(event: ChangeEvent<HTMLInputElement>) {
		const file = event.currentTarget.files?.[0];
		event.currentTarget.value = "";
		if (!file) return;
		if (
			!/^image\/(png|jpeg|webp|gif|avif)$/.test(file.type) ||
			file.size > 10485760
		) {
			dispatch(notify("Выберите PNG, JPEG, GIF, WebP или AVIF до 10 МБ"));
			return;
		}
		const url = URL.createObjectURL(file);
		setUploading(true);
		try {
			const image = new Image();
			image.src = url;
			await image.decode();
			const src = await uploadImage(id, file);
			if (store.getState().presentation.id === id)
				onImage(src, image.naturalWidth, image.naturalHeight);
		} catch {
			dispatch(notify("Не удалось загрузить изображение"));
		} finally {
			URL.revokeObjectURL(url);
			setUploading(false);
		}
	}
	return { inputRef, readImage, uploading };
}

export { useImageFile };
