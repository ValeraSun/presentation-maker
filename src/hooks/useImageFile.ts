import { type ChangeEvent, useCallback, useRef } from "react";

function useImageFile(onImage: (source: string) => void) {
	const inputRef = useRef<HTMLInputElement>(null);

	const readImage = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			const file = event.currentTarget.files?.[0];
			event.currentTarget.value = "";
			if (!file) {
				return;
			}
			if (!file.type.startsWith("image/")) {
				window.alert("Выберите файл изображения.");
				return;
			}

			const reader = new FileReader();
			reader.onload = () => {
				if (typeof reader.result === "string") {
					onImage(reader.result);
				}
			};
			reader.onerror = () => window.alert("Не удалось прочитать изображение.");
			reader.readAsDataURL(file);
		},
		[onImage],
	);

	return { inputRef, readImage };
}

export { useImageFile };
