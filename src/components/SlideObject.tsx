import { displayUrl } from "@/services/storage.js";
import type { CSSProperties, MouseEvent } from "react";
import type { SlideObject } from "@/types/objects.js";
import styles from "./SlideObject.module.css";

type ObjectEditing = {
	selected: boolean;
	onSelect: (event: MouseEvent<HTMLButtonElement>) => void;
	onMove: (event: MouseEvent<HTMLButtonElement>) => void;
	onResize: (event: MouseEvent<HTMLButtonElement>) => void;
};

function SlideObjectView({
	object,
	editing,
}: {
	object: SlideObject;
	editing?: ObjectEditing;
}) {
	const style: CSSProperties = {
		left: object.x,
		top: object.y,
		width: object.width,
		height: object.height,
	};

	const content =
		object.type === "text" ? (
			<span
				className={styles.content}
				style={{
					color: object.fontColor,
					fontFamily: object.fontFamily,
					fontSize: object.fontSize,
				}}
			>
				{object.content}
			</span>
		) : (
			<img
				className={styles.content}
				alt=""
				src={displayUrl(object.src)}
				draggable={false}
			/>
		);

	if (!editing) {
		return (
			<span className={styles.object} style={style}>
				{content}
			</span>
		);
	}

	return (
		<div
			className={styles.object}
			style={style}
			data-selected={editing.selected}
		>
			{content}
			<button
				className={styles.select}
				type="button"
				title={object.type === "text" ? "Выбрать текст" : "Выбрать изображение"}
				onMouseDown={editing.onMove}
				onClick={editing.onSelect}
			/>
			{editing.selected && (
				<div
					className={styles.resize}
					style={
						{
							"--object-right": `${object.x + object.width}px`,
							"--object-bottom": `${object.y + object.height}px`,
						} as CSSProperties
					}
				>
					<button
						className={styles.resizeButton}
						type="button"
						title="Изменить размер"
						onMouseDown={editing.onResize}
					/>
				</div>
			)}
		</div>
	);
}

export { SlideObjectView };
