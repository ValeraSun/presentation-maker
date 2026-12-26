import { type ChangeEvent, useCallback, useRef } from "react";
import { loadPresentation, savePresentation } from "@/functions/presentation.js";
import { useAppDispatch, useAppSelector } from "@/store/hooks.js";
import { getActiveSlideId, getCanUndo, getCanRedo } from "@/store/selectors.js";
import { setActiveSlide, setPreviewMode } from "@/store/slices/editorSlice.js";
import { undo, redo } from "@/store/slices/historySlice.js";
import { presentationActions } from "@/store/slices/presentationSlice.js";
import { useImageFile } from "@/hooks/useImageFile.js";
import { usePdfExport } from "@/hooks/usePdfExport.js";
import type { Presentation } from "@/types/presentation.js";
import { Button } from "./Button.js";
import { SlidePreview } from "./SlidePreview.js";
import { TextInput } from "./TextInput.js";
import styles from "./Toolbar.module.css";

const objectUrlCleanupDelayMs = 1000;

function Toolbar({ presentation }: { presentation: Presentation }) {
	const dispatch = useAppDispatch();
	const slideId = useAppSelector(getActiveSlideId);
	const canUndo = useAppSelector(getCanUndo);
	const canRedo = useAppSelector(getCanRedo);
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
				dispatch(presentationActions.addImageObject({
					slideId, src: source, width: image.naturalWidth, height: image.naturalHeight,
				}));
			};
			image.onerror = () => window.alert("Не удалось открыть изображение.");
			image.src = source;
		},
		[dispatch, slideId],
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
			dispatch(presentationActions.setPresentation(imported));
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
					onChange={(name) =>
						dispatch(presentationActions.renamePresentation(name))
					}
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
					<Button text="Экспорт JSON" onClick={save} />
					<Button
						text="Экспорт PDF"
						disabled={!!pdfPresentation || presentation.slides.length === 0}
						onClick={() => startPdfExport(presentation)}
					/>
					<Button
						className={styles.previewButton}
						text="Предпросмотр"
						disabled={!!pdfPresentation || presentation.slides.length === 0}
						onClick={() => dispatch(setPreviewMode(true))}
					/>
				</div>
			</div>
			<div className={styles.tools}>
				<Button
					text="Отменить"
					disabled={!canUndo}
					onClick={() => dispatch(undo())}
				/>
				<Button
					text="Повторить"
					disabled={!canRedo}
					onClick={() => dispatch(redo())}
				/>
				<Button
					text="+ Слайд"
					onClick={() => {
						const action = presentationActions.addSlide();
						dispatch(action);
						dispatch(setActiveSlide(action.payload.slideId));
					}}
				/>
				<Button
					text="Дублировать слайд"
					disabled={!slideId}
					onClick={() => {
						if (slideId) dispatch(presentationActions.duplicateSlide(slideId));
					}}
				/>
				<Button
					text="Слайд выше"
					disabled={slideIndex <= 0}
					onClick={() => {
						if (slideId)
							dispatch(
								presentationActions.moveSlide({
									slideId,
									newIndex: slideIndex - 1,
								}),
							);
					}}
				/>
				<Button
					text="Слайд ниже"
					disabled={
						slideIndex < 0 || slideIndex >= presentation.slides.length - 1
					}
					onClick={() => {
						if (slideId)
							dispatch(
								presentationActions.moveSlide({
									slideId,
									newIndex: slideIndex + 1,
								}),
							);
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
