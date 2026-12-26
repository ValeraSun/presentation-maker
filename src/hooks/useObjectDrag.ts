import { useEffect, useRef, useState } from "react";
import { useAppDispatch } from "@/store/hooks.js";
import {
	moveObjects,
	presentationActions,
	type Position,
	type Resize,
} from "@/store/slices/presentationSlice.js";
import { resizeObject } from "@/functions/objects.js";
import type { SlideObject } from "@/types/objects.js";
import type { Slide } from "@/types/slide.js";

type Point = { x: number; y: number };
type ObjectChange = { positions: Position[] } | Resize;
type Drag = {
	canvas: HTMLElement;
	start: Point;
	target:
		| { type: "move"; objects: SlideObject[] }
		| { type: "resize"; object: SlideObject };
};

function slidePoint(event: MouseEvent, canvas: HTMLElement): Point {
	const bounds = canvas.getBoundingClientRect();
	return {
		x: ((event.clientX - bounds.left) * canvas.clientWidth) / bounds.width,
		y: ((event.clientY - bounds.top) * canvas.clientHeight) / bounds.height,
	};
}

function limitMovement(
	objects: SlideObject[],
	canvas: HTMLElement,
	dx: number,
	dy: number,
): Point {
	let minX = -Infinity;
	let maxX = Infinity;
	let minY = -Infinity;
	let maxY = Infinity;

	for (const { x, y, width, height } of objects) {
		const right = canvas.clientWidth - width;
		const bottom = canvas.clientHeight - height;
		minX = Math.max(minX, Math.min(0, right, x) - x);
		maxX = Math.min(maxX, Math.max(0, right, x) - x);
		minY = Math.max(minY, Math.min(0, bottom, y) - y);
		maxY = Math.min(maxY, Math.max(0, bottom, y) - y);
	}

	return {
		x: Math.max(minX, Math.min(dx, maxX)),
		y: Math.max(minY, Math.min(dy, maxY)),
	};
}

function changeForDrag(drag: Drag, point: Point): ObjectChange | null {
	const dx = point.x - drag.start.x;
	const dy = point.y - drag.start.y;
	if (dx === 0 && dy === 0) {
		return null;
	}

	const target = drag.target;
	if (target.type === "move") {
		const offset = limitMovement(target.objects, drag.canvas, dx, dy);
		if (offset.x === 0 && offset.y === 0) {
			return null;
		}
		return {
			positions: target.objects.map((object) => ({
				objectId: object.id,
				x: object.x + offset.x,
				y: object.y + offset.y,
			})),
		};
	}

	const { object } = target;
	const width = Math.max(30, object.width + dx);
	const height = Math.max(30, object.height + dy);
	if (width === object.width && height === object.height) return null;
	return { objectId: object.id, width, height };
}

function useObjectDrag(slideId: string | undefined) {
	const dispatch = useAppDispatch();
	const drag = useRef<Drag | null>(null);
	const moved = useRef(false);
	const [preview, setPreviewChange] = useState<ObjectChange | null>(null);

	useEffect(() => {
		function handleMove(event: MouseEvent): void {
			const current = drag.current;
			if (current) {
				const point = slidePoint(event, current.canvas);
				if (point.x !== current.start.x || point.y !== current.start.y) {
					moved.current = true;
				}
				const change = changeForDrag(current, point);
				setPreviewChange(change);
			}
		}

		function handleUp(event: MouseEvent): void {
			if (!drag.current) {
				return;
			}
			const change = changeForDrag(
				drag.current,
				slidePoint(event, drag.current.canvas),
			);
			drag.current = null;
			setPreviewChange(null);
			if (slideId && moved.current && change) {
				if ("positions" in change) {
					dispatch(presentationActions.moveObjects({ slideId, ...change }));
				} else {
					dispatch(presentationActions.resizeObject({ slideId, ...change }));
				}
			}
		}

		function cancelDrag(): void {
			drag.current = null;
			setPreviewChange(null);
		}

		document.addEventListener("mousemove", handleMove);
		document.addEventListener("mouseup", handleUp);
		window.addEventListener("blur", cancelDrag);
		return () => {
			document.removeEventListener("mousemove", handleMove);
			document.removeEventListener("mouseup", handleUp);
			window.removeEventListener("blur", cancelDrag);
		};
	}, [dispatch, slideId]);

	function startDrag(
		event: MouseEvent,
		canvas: HTMLElement,
		target: Drag["target"],
	): void {
		drag.current = { canvas, start: slidePoint(event, canvas), target };
	}

	return {
		previewChange(slide: Slide) {
			if (!preview) return slide;
			if ("positions" in preview) return moveObjects(slide, preview.positions);
			return resizeObject(
				slide,
				preview.objectId,
				preview.width,
				preview.height,
			);
		},
		startDrag,
		hasDragged: () => moved.current,
		resetDragged: () => {
			moved.current = false;
		},
	};
}

export { useObjectDrag };
