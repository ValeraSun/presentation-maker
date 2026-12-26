import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { App } from "@/components/App.js";
import { store } from "@/store/index.js";
import { presentationActions } from "@/store/slices/presentationSlice.js";
import { createTestPresentation } from "./data.js";

const container = document.getElementById("root");
if (!container) throw new Error("Не найден контейнер приложения");

store.dispatch(presentationActions.setPresentation(createTestPresentation()));

createRoot(container).render(
	<Provider store={store}>
		<App />
	</Provider>,
);
