import { useEffect, useState } from "react";
import { useAppDispatch } from "@/store/hooks.js";
import { presentationActions } from "@/store/slices/presentationSlice.js";
import { useImageFile } from "@/hooks/useImageFile.js";
import type { Background, GradientKind, Slide } from "@/types/slide.js";
import { Button } from "./Button.js";
import styles from "./SlideProperties.module.css";

function BackgroundPanel({ slide }: { slide: Slide }) {
	const dispatch = useAppDispatch();
	function changeBackground(background: Background) {
		dispatch(
			presentationActions.setBackground({ slideId: slide.id, background }),
		);
	}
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
	const { inputRef, readImage, uploading } = useImageFile((source) => {
		changeBackground({ type: "image", src: source });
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
							changeBackground({ type: "color", color });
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
					text={uploading ? "Загрузка…" : "Добавить фоновое изображение"}
					disabled={uploading}
					onClick={() => inputRef.current?.click()}
				/>
				<Button
					text="Убрать фон"
					onClick={() => changeBackground({ type: "none" })}
				/>
			</div>
			<form
				className={styles.row}
				onSubmit={(event) => {
					event.preventDefault();
					changeBackground({
						type: "gradient",
						colors: [firstColor, secondColor],
						kind,
						angle: kind === "linear" ? angle : null,
					});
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
