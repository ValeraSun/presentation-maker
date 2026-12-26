import { displayUrl } from "@/services/storage.js";
import type { CSSProperties, MouseEvent, RefObject } from "react";
import type { SlideObject } from "@/types/objects.js";
import type { Background, Slide } from "@/types/slide.js";
import { SlideObjectView } from "./SlideObject.js";
import styles from "./SlidePreview.module.css";

type SlideEditing = {
	zoom: number;
	canvasRef: RefObject<HTMLDivElement | null>;
	selectedIds: string[];
	onSelect: (object: SlideObject, event: MouseEvent<HTMLButtonElement>) => void;
	onMove: (object: SlideObject, event: MouseEvent<HTMLButtonElement>) => void;
	onResize: (object: SlideObject, event: MouseEvent<HTMLButtonElement>) => void;
	onClear: () => void;
	resetDragged: () => void;
};

function backgroundStyle(background: Background): CSSProperties {
	switch (background.type) {
		case "none":
			return {};
		case "color":
			return { backgroundColor: background.color };
		case "image":
			return { backgroundImage: `url(${JSON.stringify(displayUrl(background.src))})` };
		case "gradient": {
			const colors = background.colors.join(", ");
			const gradient =
				background.kind === "radial"
					? `radial-gradient(circle, ${colors})`
					: `linear-gradient(${background.angle ?? 180}deg, ${colors})`;
			return {
				backgroundColor: background.colors[0],
				backgroundImage: background.colors.length > 1 ? gradient : undefined,
			};
		}
	}
}

function SlidePreview({
	slide,
	thumbnail = false,
	editing,
}: {
	slide: Slide;
	thumbnail?: boolean;
	editing?: SlideEditing;
}) {
	const className = thumbnail
		? `${styles.preview} ${styles.thumbnail}`
		: styles.preview;

	const style = backgroundStyle(slide.background);
	if (!editing) {
		return (
			<span className={className} style={style}>
				{slide.objects.map((object) => (
					<SlideObjectView key={object.id} object={object} />
				))}
			</span>
		);
	}

	return (
		<div
			ref={editing.canvasRef}
			className={`${className} ${styles.editable}`}
			style={{ ...style, zoom: editing.zoom }}
		>
			<button
				className={styles.backgroundButton}
				type="button"
				title="Снять выделение"
				onClick={editing.onClear}
			/>
			{slide.objects.map((object) => (
				<SlideObjectView
					key={object.id}
					object={object}
					editing={{
						selected: editing.selectedIds.includes(object.id),
						onSelect: (event) => editing.onSelect(object, event),
						onMove: (event) => {
							editing.resetDragged();
							editing.onMove(object, event);
						},
						onResize: (event) => {
							editing.resetDragged();
							editing.onResize(object, event);
						},
					}}
				/>
			))}
		</div>
	);
}

export { SlidePreview };
