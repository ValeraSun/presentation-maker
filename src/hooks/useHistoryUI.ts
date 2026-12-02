import { useEffect, useState } from "react";
import {
	addEditorChangeHandler,
	getHistoryState,
	redo,
	undo,
} from "@/editor.js";

function useHistoryUI() {
	const [history, setHistory] = useState(getHistoryState);

	useEffect(() => {
		const sync = () => setHistory(getHistoryState());
		const unsubscribe = addEditorChangeHandler(sync);
		sync();

		function handleKeyDown(event: KeyboardEvent): void {
			if (
				event.defaultPrevented ||
				(!event.ctrlKey && !event.metaKey) ||
				event.altKey
			) {
				return;
			}
			const key =
				event.code === "KeyZ"
					? "z"
					: event.code === "KeyY"
						? "y"
						: event.key.toLowerCase();
			if (key === "z" || key === "y") {
				event.preventDefault();
				if (key === "y" || event.shiftKey) {
					redo();
				} else {
					undo();
				}
			}
		}

		document.addEventListener("keydown", handleKeyDown);
		return () => {
			unsubscribe();
			document.removeEventListener("keydown", handleKeyDown);
		};
	}, []);

	return { ...history, onUndo: undo, onRedo: redo };
}

export { useHistoryUI };
