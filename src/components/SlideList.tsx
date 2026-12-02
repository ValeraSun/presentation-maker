import { dispatch, selectSlide } from "@/editor.js";
import { removeSlides } from "@/functions/slide.js";
import type { Presentation } from "@/types/presentation.js";
import { Button } from "./Button.js";
import styles from "./SlideList.module.css";
import { SlidePreview } from "./SlidePreview.js";

function SlideList({ presentation }: { presentation: Presentation }) {
	function remove(id: string): void {
		if (window.confirm("Удалить слайд?")) {
			dispatch(removeSlides, [id]);
		}
	}

	return (
		<aside className={styles.list}>
			<h2 className={styles.heading}>Слайды</h2>
			<div className={styles.items}>
				{presentation.slides.map((slide, index) => (
					<div key={slide.id} className={styles.item}>
						<button
							type="button"
							className={styles.slide}
							data-active={presentation.activeSlideId === slide.id}
							onClick={() => selectSlide(slide.id)}
							onContextMenu={(event) => {
								event.preventDefault();
								remove(slide.id);
							}}
						>
							<span className={styles.number}>{index + 1}</span>
							<SlidePreview slide={slide} thumbnail />
							<span className={styles.name}>{slide.name}</span>
						</button>
						<Button
							className={styles.deleteButton}
							text="Удалить"
							onClick={() => remove(slide.id)}
						/>
					</div>
				))}
			</div>
		</aside>
	);
}

export { SlideList };
