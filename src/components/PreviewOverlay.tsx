import { useAppDispatch, useAppSelector } from "@/store/hooks.js";
import { getActiveSlideId } from "@/store/selectors.js";
import { setActiveSlide } from "@/store/slices/editorSlice.js";
import type { Presentation } from "@/types/presentation.js";
import { Button } from "./Button.js";
import styles from "./PreviewOverlay.module.css";
import { SlidePreview } from "./SlidePreview.js";

type PreviewOverlayProps = {
	presentation: Presentation;
	onClose: () => void;
};

function PreviewOverlay({ presentation, onClose }: PreviewOverlayProps) {
	const dispatch = useAppDispatch();
	const activeSlideId = useAppSelector(getActiveSlideId);

	const { slides } = presentation;
	const index = Math.max(
		0,
		slides.findIndex((slide) => slide.id === activeSlideId),
	);
	const slide = slides[index];

	function goToSlide(index: number): void {
		const target = slides[index];
		if (target) {
			dispatch(setActiveSlide(target.id));
		}
	}

	return (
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
		</section>
	);
}

export { PreviewOverlay };
