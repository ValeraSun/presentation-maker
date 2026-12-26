import { useEffect } from "react";
import { useBlocker } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "@/store/hooks.js";
import { saveDocument } from "@/store/slices/serverSlice.js";

function useAutoSave() {
	const dispatch = useAppDispatch();
	const document = useAppSelector((state) => state.presentation);
	const { saveStatus, saveRequest } = useAppSelector((state) => state.server);
	const blocker = useBlocker(saveStatus !== "saved");

	useEffect(() => {
		if (saveStatus !== "dirty" || saveRequest) return;
		const timer = window.setTimeout(
			() => {
				dispatch(saveDocument(document));
			},
			blocker.state === "blocked" ? 0 : 2000,
		);
		return () => window.clearTimeout(timer);
	}, [dispatch, document, saveRequest, saveStatus, blocker.state]);

	useEffect(() => {
		if (blocker.state !== "blocked") return;
		if (saveStatus === "saved") blocker.proceed();
		if (saveStatus === "error") {
			if (window.confirm("Сохранение не удалось. Уйти и потерять изменения?"))
				blocker.proceed();
			else blocker.reset();
		}
	}, [blocker, saveStatus]);

	useEffect(() => {
		if (saveStatus === "saved") return;
		function warn(event: BeforeUnloadEvent) {
			event.preventDefault();
			event.returnValue = true;
		}
		window.addEventListener("beforeunload", warn);
		return () => window.removeEventListener("beforeunload", warn);
	}, [saveStatus]);
}

export { useAutoSave };
