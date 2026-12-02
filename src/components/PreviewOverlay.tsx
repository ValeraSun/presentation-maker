import { createPortal } from "react-dom";
import { selectSlide } from "@/editor.js";
import type { Presentation } from "@/types/presentation.js";
import { Button } from "./Button.js";
import styles from "./PreviewOverlay.module.css";
import { SlidePreview } from "./SlidePreview.js";

type PreviewOverlayProps = {
	presentation: Presentation;
	onClose: () => void;
};

function PreviewOverlay({ presentation, onClose }: PreviewOverlayProps) {
	const container = document.getElementById("preview");
	if (!container) {
		return null;
	}

	const { slides, activeSlideId } = presentation;
	const index = Math.max(
		0,
		slides.findIndex((slide) => slide.id === activeSlideId),
	);
	const slide = slides[index];

	function goToSlide(index: number): void {
		const target = slides[index];
		if (target) {
			selectSlide(target.id);
		}
	}

	return createPortal(
		<section className={styles.overlay}>
			<div className={styles.slide}>
				{slide && <SlidePreview slide={slide} />}
			</div>
			<div className={styles.controls}>
				<Button
					text="Назад"
					disabled={index === 0}
					onClick={() => goToSlide(index - 1)}
				/>
				<span>
					{slide ? index + 1 : 0} / {slides.length}
				</span>
				<Button
					text="Далее"
					disabled={index >= slides.length - 1}
					onClick={() => goToSlide(index + 1)}
				/>
				<Button text="Закрыть" onClick={onClose} />
			</div>
		</section>,
		container,
	);
}

export { PreviewOverlay };
