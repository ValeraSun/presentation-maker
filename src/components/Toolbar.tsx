import { type ChangeEvent, useCallback, useRef } from "react";
import { dispatch, setPreviewMode, updateSlide } from "@/editor.js";
import { addDefaultImageObject } from "@/functions/objects.js";
import {
	loadPresentation,
	savePresentation,
	updatePresentationName,
} from "@/functions/presentation.js";
import { addSlide, duplicateSlide, moveSlide } from "@/functions/slide.js";
import { useImageFile } from "@/hooks/useImageFile.js";
import { usePdfExport } from "@/hooks/usePdfExport.js";
import type { Presentation } from "@/types/presentation.js";
import { Button } from "./Button.js";
import { SlidePreview } from "./SlidePreview.js";
import { TextInput } from "./TextInput.js";
import styles from "./Toolbar.module.css";

const objectUrlCleanupDelayMs = 1000;

type ToolbarProps = {
	presentation: Presentation;
	canUndo: boolean;
	canRedo: boolean;
	onUndo: () => void;
	onRedo: () => void;
};

function Toolbar({
	presentation,
	canUndo,
	canRedo,
	onUndo,
	onRedo,
}: ToolbarProps) {
	const slideId = presentation.activeSlideId;
	const slideIndex = presentation.slides.findIndex(
		(slide) => slide.id === slideId,
	);
	const importRef = useRef<HTMLInputElement>(null);
	const { pdfPresentation, pagesRef, startPdfExport } = usePdfExport();
	const addImage = useCallback(
		(source: string) => {
			if (!slideId) {
				return;
			}

			const image = new Image();
			image.onload = () => {
				dispatch(updateSlide, slideId, (slide) =>
					addDefaultImageObject(slide, source, {
						width: image.naturalWidth,
						height: image.naturalHeight,
					}),
				);
			};
			image.onerror = () => window.alert("Не удалось открыть изображение.");
			image.src = source;
		},
		[slideId],
	);
	const { inputRef, readImage } = useImageFile(addImage);

	function save(): void {
		const file = new Blob([savePresentation(presentation)], {
			type: "application/json",
		});
		const url = URL.createObjectURL(file);
		const link = document.createElement("a");
		link.href = url;
		link.download = `${presentation.name || "Презентация"}.json`;
		link.click();
		setTimeout(() => URL.revokeObjectURL(url), objectUrlCleanupDelayMs);
	}

	async function openPresentation(
		event: ChangeEvent<HTMLInputElement>,
	): Promise<void> {
		const file = event.currentTarget.files?.[0];
		event.currentTarget.value = "";
		if (!file) {
			return;
		}
		try {
			const imported = loadPresentation(await file.text(), () => {
				throw new Error("Недопустимый формат презентации");
			});
			dispatch(() => imported);
		} catch {
			window.alert(
				"Не удалось открыть презентацию. Выберите сохранённый JSON-файл.",
			);
		}
	}

	return (
		<header className={styles.toolbar}>
			<div className={styles.topRow}>
				<TextInput
					className={styles.title}
					placeholder="Название презентации"
					value={presentation.name}
					onChange={(name) => dispatch(updatePresentationName, name)}
				/>
				<div className={styles.actions}>
					<input
						ref={importRef}
						hidden
						type="file"
						accept=".json,application/json"
						onChange={openPresentation}
					/>
					<Button
						text="Открыть JSON"
						onClick={() => importRef.current?.click()}
					/>
					<Button text="Сохранить" onClick={save} />
					<Button
						text="Экспорт PDF"
						disabled={!!pdfPresentation || presentation.slides.length === 0}
						onClick={() => startPdfExport(presentation)}
					/>
					<Button
						className={styles.previewButton}
						text="Предпросмотр"
						disabled={!!pdfPresentation || presentation.slides.length === 0}
						onClick={() => setPreviewMode(true)}
					/>
				</div>
			</div>
			<div className={styles.tools}>
				<Button text="Отменить" disabled={!canUndo} onClick={onUndo} />
				<Button text="Повторить" disabled={!canRedo} onClick={onRedo} />
				<Button text="+ Слайд" onClick={() => dispatch(addSlide)} />
				<Button
					text="Дублировать слайд"
					disabled={!slideId}
					onClick={() => {
						if (slideId) dispatch(duplicateSlide, slideId);
					}}
				/>
				<Button
					text="Слайд выше"
					disabled={slideIndex <= 0}
					onClick={() => {
						if (slideId) dispatch(moveSlide, slideId, slideIndex - 1);
					}}
				/>
				<Button
					text="Слайд ниже"
					disabled={
						slideIndex < 0 || slideIndex >= presentation.slides.length - 1
					}
					onClick={() => {
						if (slideId) dispatch(moveSlide, slideId, slideIndex + 1);
					}}
				/>
				<input
					ref={inputRef}
					hidden
					type="file"
					accept="image/*"
					onChange={readImage}
				/>
				<Button
					text="+ Изображение"
					disabled={!slideId}
					onClick={() => inputRef.current?.click()}
				/>
			</div>
			{pdfPresentation && (
				<div className={styles.pdfPages} ref={pagesRef}>
					{pdfPresentation.slides.map((slide) => (
						<div data-pdf-page key={slide.id}>
							<SlidePreview slide={slide} />
						</div>
					))}
				</div>
			)}
		</header>
	);
}

export { Toolbar };
