import { type SubmitEvent, useState } from "react";
import { useAppDispatch } from "@/store/hooks.js";
import { presentationActions } from "@/store/slices/presentationSlice.js";
import type { TextObject } from "@/types/objects.js";
import type { Slide } from "@/types/slide.js";
import { BackgroundPanel } from "./BackgroundPanel.js";
import { Button } from "./Button.js";
import styles from "./SlideProperties.module.css";
import { TextInput } from "./TextInput.js";
import { TextStylePanel } from "./TextStylePanel.js";

function SlideProperties({
	slide,
	hasSelection,
	textObject,
}: {
	slide: Slide;
	hasSelection: boolean;
	textObject?: TextObject;
}) {
	const dispatch = useAppDispatch();
	const [showBackground, setShowBackground] = useState(true);
	function addText(event: SubmitEvent<HTMLFormElement>): void {
		event.preventDefault();
		const form = event.currentTarget;
		const data = new FormData(form);
		const text = String(data.get("text") ?? "").trim();
		if (!text) {
			return;
		}

		dispatch(presentationActions.addTextObject(slide.id, text));
		form.reset();
	}

	return (
		<section className={styles.panel}>
			{!hasSelection && (
				<div className={styles.background}>
					<Button
						text={showBackground ? "Скрыть настройки фона" : "Настроить фон"}
						onClick={() => setShowBackground(!showBackground)}
					/>
					{showBackground && <BackgroundPanel slide={slide} />}
				</div>
			)}
			{textObject && (
				<TextStylePanel
					key={textObject.id}
					slideId={slide.id}
					object={textObject}
				/>
			)}
			<form className={styles.row} onSubmit={addText}>
				<TextInput name="text" placeholder="Текст" />
				<Button text="Добавить текст" type="submit" />
			</form>
		</section>
	);
}

export { SlideProperties };
