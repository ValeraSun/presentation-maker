import { useNavigate } from "react-router-dom";
import { savePresentation } from "@/functions/presentation.js";
import { portableCopy } from "@/services/storage.js";
import { notify, saveDocument } from "@/store/slices/serverSlice.js";
import { ImportJson } from "./ImportJson.js";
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
	const navigate = useNavigate();
	const dispatch = useAppDispatch();
	const slideId = useAppSelector(getActiveSlideId);
	const canUndo = useAppSelector(getCanUndo);
	const canRedo = useAppSelector(getCanRedo);
	const slideIndex = presentation.slides.findIndex(
		(slide) => slide.id === slideId,
	);
	const { pdfPresentation, pagesRef, startPdfExport } = usePdfExport();
	const { saveStatus, saveRequest } = useAppSelector((state) => state.server);
	const { inputRef, readImage, uploading } = useImageFile(
		(src, width, height) => {
			if (slideId)
				dispatch(
					presentationActions.addImageObject({ slideId, src, width, height }),
				);
		},
	);

	async function save() {
		try {
			const copy = await portableCopy(presentation);
			const file = new Blob([savePresentation(copy)], {
				type: "application/json",
			});
			const url = URL.createObjectURL(file);
			const link = document.createElement("a");
			link.href = url;
			link.download = `${presentation.name || "Презентация"}.json`;
			link.click();
			setTimeout(() => URL.revokeObjectURL(url), objectUrlCleanupDelayMs);
		} catch {
			dispatch(notify("Ошибка экспорта JSON"));
		}
	}

	return (
		<header className={styles.toolbar}>
			<div className={styles.topRow}>
				<Button text="← Мои презентации" onClick={() => navigate("/")} />
				<TextInput
					className={styles.title}
					placeholder="Название презентации"
					value={presentation.name}
					onChange={(name) =>
						dispatch(presentationActions.renamePresentation(name))
					}
				/>
				<div className={styles.actions}>
					<span role="status">
						{
							{
								saved: "Сохранено",
								saving: "Сохранение…",
								dirty: "Есть изменения",
								error: "Ошибка сохранения",
							}[saveStatus]
						}
					</span>
					<Button
						text={saveStatus === "error" ? "Повторить сохранение" : "Сохранить"}
						disabled={!!saveRequest || saveStatus === "saved"}
						onClick={() => dispatch(saveDocument(presentation))}
					/>
					<ImportJson disabled={saveStatus !== "saved"} />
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
					text={uploading ? "Загрузка…" : "+ Изображение"}
					disabled={!slideId || uploading}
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
