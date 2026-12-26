import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ImportJson } from "@/components/ImportJson.js";
import { SlidePreview } from "@/components/SlidePreview.js";
import { createPresentation } from "@/functions/presentation.js";
import { logout } from "@/services/auth.js";
import { useAppDispatch, useAppSelector } from "@/store/hooks.js";
import {
	createDocument,
	deleteDocument,
	fetchList,
} from "@/store/slices/serverSlice.js";
import styles from "./Pages.module.css";

function PresentationsPage() {
	const dispatch = useAppDispatch();
	const navigate = useNavigate();
	const user = useAppSelector((state) => state.auth.user);
	const { items, request, error } = useAppSelector((state) => state.server);

	useEffect(() => {
		dispatch(fetchList());
	}, [dispatch]);

	async function create() {
		const action = await dispatch(
			createDocument(createPresentation("Без названия")),
		);
		if (createDocument.fulfilled.match(action))
			navigate("/editor/" + action.payload);
	}

	return (
		<div className={styles.page}>
			<header className={styles.header}>
				<strong className={styles.brand}>Presentation Maker</strong>
				<span>{user?.email}</span>
				<button type="button" onClick={logout}>
					Выйти
				</button>
			</header>
			<main className={styles.library}>
				<div className={styles.row}>
					<h1>Мои презентации</h1>
					<ImportJson />
					<button
						className={styles.primary}
						disabled={!!request}
						type="button"
						onClick={create}
					>
						+ Создать презентацию
					</button>
				</div>
				{request && <p role="status">Загрузка…</p>}
				{error && (
					<p role="alert">
						{error}{" "}
						<button type="button" onClick={() => dispatch(fetchList())}>
							Повторить
						</button>
					</p>
				)}
				{!request && !error && !items.length && (
					<p className={styles.empty}>
						Создайте первую презентацию или импортируйте JSON-файл.
					</p>
				)}
				<div className={styles.grid}>
					{items.map((item) => (
						<article key={item.id} className={styles.card}>
							<Link to={"/editor/" + item.id}>
								<div className={styles.cover}>
									{item.slides[0] ? (
										<SlidePreview slide={item.slides[0]} />
									) : (
										"Нет слайдов"
									)}
								</div>
								<h2>{item.name}</h2>
							</Link>
							<div className={styles.meta}>
								<time>{new Date(item.updated).toLocaleDateString("ru")}</time>
								{item.count > 0 && (
									<Link to={"/view/" + item.id}>Просмотр</Link>
								)}
								<button
									type="button"
									disabled={!!request}
									onClick={() => {
										if (
											window.confirm("Удалить презентацию «" + item.name + "»?")
										)
											dispatch(deleteDocument(item.id));
									}}
								>
									Удалить
								</button>
							</div>
						</article>
					))}
				</div>
			</main>
		</div>
	);
}

export { PresentationsPage };
