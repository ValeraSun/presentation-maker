import { useEffect, useState } from "react";
import { dispatch, updateSlide } from "@/editor.js";
import {
	clearSlideBackground,
	setSlideBackgroundColor,
	setSlideBackgroundGradient,
	setSlideBackgroundImage,
} from "@/functions/slide.js";
import { useImageFile } from "@/hooks/useImageFile.js";
import type { GradientKind, Slide } from "@/types/slide.js";
import { Button } from "./Button.js";
import styles from "./SlideProperties.module.css";

function BackgroundPanel({ slide }: { slide: Slide }) {
	const background = slide.background;
	const gradient = background.type === "gradient" ? background : undefined;
	const [kind, setKind] = useState<GradientKind>(gradient?.kind ?? "linear");
	const [firstColor, setFirstColor] = useState(
		gradient?.colors[0] ?? "#ffffff",
	);
	const [secondColor, setSecondColor] = useState(
		gradient?.colors[1] ?? "#809ddd",
	);
	const [angle, setAngle] = useState(gradient?.angle ?? 180);
	const { inputRef, readImage } = useImageFile((source) => {
		dispatch(updateSlide, slide.id, (current) =>
			setSlideBackgroundImage(current, source),
		);
	});

	useEffect(() => {
		if (gradient) {
			setKind(gradient.kind ?? "linear");
			setFirstColor(gradient.colors[0] ?? "#ffffff");
			setSecondColor(gradient.colors[1] ?? "#809ddd");
			setAngle(gradient.angle ?? 180);
		}
	}, [gradient]);

	return (
		<div className={styles.background}>
			<div className={styles.row}>
				<label>
					Цвет фона
					<input
						type="color"
						value={background.type === "color" ? background.color : "#ffffff"}
						onChange={(event) => {
							const color = event.currentTarget.value;
							dispatch(updateSlide, slide.id, (current) =>
								setSlideBackgroundColor(current, color),
							);
						}}
					/>
				</label>
				<input
					hidden
					ref={inputRef}
					type="file"
					accept="image/*"
					onChange={readImage}
				/>
				<Button
					text="Добавить фоновое изображение"
					onClick={() => inputRef.current?.click()}
				/>
				<Button
					text="Убрать фон"
					onClick={() => dispatch(updateSlide, slide.id, clearSlideBackground)}
				/>
			</div>
			<form
				className={styles.row}
				onSubmit={(event) => {
					event.preventDefault();
					dispatch(updateSlide, slide.id, (current) =>
						setSlideBackgroundGradient(
							current,
							[firstColor, secondColor],
							kind === "linear" ? angle : undefined,
							kind,
						),
					);
				}}
			>
				<label>
					Градиент
					<select
						value={kind}
						onChange={(event) =>
							setKind(
								event.currentTarget.value === "radial" ? "radial" : "linear",
							)
						}
					>
						<option value="linear">Линейный</option>
						<option value="radial">Радиальный</option>
					</select>
				</label>
				<label>
					Цвет 1{" "}
					<input
						type="color"
						value={firstColor}
						onChange={(event) => setFirstColor(event.currentTarget.value)}
					/>
				</label>
				<label>
					Цвет 2{" "}
					<input
						type="color"
						value={secondColor}
						onChange={(event) => setSecondColor(event.currentTarget.value)}
					/>
				</label>
				{kind === "linear" && (
					<label>
						Угол{" "}
						<input
							type="number"
							min={0}
							max={360}
							value={angle}
							onChange={(event) => setAngle(Number(event.currentTarget.value))}
						/>
					</label>
				)}
				<Button type="submit" text="Применить градиент" />
			</form>
		</div>
	);
}

export { BackgroundPanel };
