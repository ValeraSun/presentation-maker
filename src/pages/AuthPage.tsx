import { useState, type SubmitEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { AuthSchema } from "@/schemas/auth.js";
import { authenticate } from "@/services/auth.js";
import { useAppSelector } from "@/store/hooks.js";
import styles from "./Pages.module.css";

function AuthPage({ register = false }: { register?: boolean }) {
	const [error, setError] = useState("");
	const [busy, setBusy] = useState(false);
	const user = useAppSelector((state) => state.auth.user);
	if (user) return <Navigate to="/" replace />;

	async function submit(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		const data = new FormData(event.currentTarget);
		const result = AuthSchema.safeParse(Object.fromEntries(data));
		if (!result.success) {
			setError(result.error.issues[0].message);
			return;
		}
		setBusy(true);
		setError("");
		try {
			await authenticate(result.data.email, result.data.password, register);
		} catch {
			setError(
				register
					? "Не удалось создать аккаунт. Проверьте email и подключение."
					: "Проверьте email, пароль и подключение к серверу.",
			);
		} finally {
			setBusy(false);
		}
	}

	return (
		<main className={styles.auth}>
			<form className={styles.form} onSubmit={submit} noValidate>
				<div className={styles.brand}>Presentation Maker</div>
				<h1>{register ? "Регистрация" : "Вход"}</h1>
				<label>
					Email
					<input
						name="email"
						type="email"
						autoComplete="email"
						placeholder="name@example.com"
					/>
				</label>
				<label>
					Пароль
					<input
						name="password"
						type="password"
						autoComplete={register ? "new-password" : "current-password"}
						placeholder="Минимум 6 символов"
					/>
				</label>
				{error && <div role="alert">{error}</div>}
				<button className={styles.primary} disabled={busy} type="submit">
					{busy ? "Подождите…" : register ? "Создать аккаунт" : "Войти"}
				</button>
				<Link to={register ? "/login" : "/register"}>
					{register ? "Уже есть аккаунт? Войти" : "Зарегистрироваться"}
				</Link>
			</form>
		</main>
	);
}

export { AuthPage };
