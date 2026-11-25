import { createRoot } from 'react-dom/client';
import type { App } from './components/App.js';
import { createTestPresentation } from './data.js';
import { addEditorChangeHandler, setInitialState } from './editor.js';

// Устанавливаем начальное состояние
const initialData = createTestPresentation();
setInitialState(initialData);

// Корневой компонент приложения
const root = createRoot(document.getElementById('root')!);

function renderApp(): void {
  root.render(<App />);
}

// Первичная рендерка
renderApp();

addEditorChangeHandler(() => {
  renderApp();
});
