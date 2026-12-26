import { useEffect, useState } from "react";
import { useAppDispatch } from "@/store/hooks.js";
import { presentationActions } from "@/store/slices/presentationSlice.js";
import type { TextObject } from "@/types/objects.js";
import { Button } from "./Button.js";
import styles from "./SlideProperties.module.css";

const fonts = [
	"Arial",
	"Calibri",
	"Georgia",
	"Times New Roman",
	"Verdana",
	"Tahoma",
];

function TextStylePanel({
	slideId,
	object,
}: {
	slideId: string;
	object: TextObject;
}) {
	const dispatch = useAppDispatch();
	const [fontFamily, setFontFamily] = useState(object.fontFamily);
	const [fontSize, setFontSize] = useState(String(object.fontSize));
	const [fontColor, setFontColor] = useState(object.fontColor);

	useEffect(() => {
		setFontFamily(object.fontFamily);
		setFontSize(String(object.fontSize));
		setFontColor(object.fontColor);
	}, [object]);

	function apply(family: string, size: number, color: string): void {
		if (
			family === object.fontFamily &&
			size === object.fontSize &&
			color === object.fontColor
		) {
			return;
		}
		dispatch(
			presentationActions.updateTextStyle({
				slideId,
				objectId: object.id,
				fontFamily: family,
				fontSize: size,
				fontColor: color,
			}),
		);
	}

	function changeSize(value: string): void {
		setFontSize(value);
		const size = Number(value);
		if (size >= 8 && size <= 200) {
			apply(fontFamily, size, fontColor);
		}
	}

	return (
		<div className={styles.row}>
			<label>
				Шрифт
				<select
					value={fontFamily}
					onChange={(event) => {
						const family = event.currentTarget.value;
						setFontFamily(family);
						apply(family, object.fontSize, fontColor);
					}}
				>
					{!fonts.includes(object.fontFamily) && (
						<option>{object.fontFamily}</option>
					)}
					{fonts.map((font) => (
						<option key={font}>{font}</option>
					))}
				</select>
			</label>
			<label>
				Размер
				<input
					type="number"
					min={8}
					max={200}
					value={fontSize}
					onChange={(event) => changeSize(event.currentTarget.value)}
					onBlur={() => setFontSize(String(object.fontSize))}
				/>
			</label>
			<Button
				text="−"
				onClick={() => changeSize(String(Math.max(8, object.fontSize - 1)))}
				disabled={object.fontSize <= 8}
			/>
			<Button
				text="+"
				onClick={() => changeSize(String(Math.min(200, object.fontSize + 1)))}
				disabled={object.fontSize >= 200}
			/>
			<label>
				Цвет текста
				<input
					type="color"
					value={fontColor}
					onChange={(event) => {
						const color = event.currentTarget.value;
						setFontColor(color);
						apply(fontFamily, object.fontSize, color);
					}}
				/>
			</label>
		</div>
	);
}

export { TextStylePanel };
