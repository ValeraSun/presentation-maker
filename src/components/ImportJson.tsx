import { type ChangeEvent, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { loadPresentation } from "@/functions/presentation.js";
import { useAppDispatch, useAppSelector } from "@/store/hooks.js";
import { createDocument, notify } from "@/store/slices/serverSlice.js";
import { Button } from "./Button.js";

function ImportJson({ disabled = false }: { disabled?: boolean }) {
	const input = useRef<HTMLInputElement>(null);
	const dispatch = useAppDispatch();
	const navigate = useNavigate();
	const busy = useAppSelector((state) => !!state.server.request);

	async function open(event: ChangeEvent<HTMLInputElement>) {
		const file = event.currentTarget.files?.[0];
		event.currentTarget.value = "";
		if (!file) return;
		try {
			const imported = loadPresentation(await file.text(), () => {
				throw new Error("Неверный формат");
			});
			const action = await dispatch(createDocument(imported));
			if (createDocument.fulfilled.match(action))
				navigate("/editor/" + action.payload);
			else dispatch(notify("Не удалось импортировать презентацию"));
		} catch {
			dispatch(notify("Выберите корректный JSON-файл презентации"));
		}
	}

	return (
		<>
			<input
				hidden
				type="file"
				accept=".json,application/json"
				ref={input}
				onChange={open}
			/>
			<Button
				text="Импорт JSON"
				disabled={disabled || busy}
				onClick={() => input.current?.click()}
			/>
		</>
	);
}

export { ImportJson };
