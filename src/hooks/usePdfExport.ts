import { useEffect, useRef, useState } from "react";
import type { Presentation } from "@/types/presentation.js";

function fitPdfImages(page: HTMLElement, clone: HTMLElement): void {
	const originals = page.querySelectorAll("img");
	for (const [index, image] of Array.from(
		clone.querySelectorAll("img"),
	).entries()) {
		const original = originals[index];
		if (!original?.naturalWidth || !original.naturalHeight) {
			continue;
		}
		const scale = Math.min(
			original.clientWidth / original.naturalWidth,
			original.clientHeight / original.naturalHeight,
		);
		const width = original.naturalWidth * scale;
		const height = original.naturalHeight * scale;
		image.style.width = `${width}px`;
		image.style.height = `${height}px`;
		image.style.marginInline = "auto";
		image.style.marginTop = `${(original.clientHeight - height) / 2}px`;
	}
}

async function savePdf(
	container: HTMLElement,
	name: string,
	signal: AbortSignal,
): Promise<void> {
	const pages = container.querySelectorAll<HTMLElement>("[data-pdf-page]");
	const firstPage = pages[0];
	if (!firstPage) {
		return;
	}

	const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
		import("html2canvas"),
		import("jspdf"),
	]);
	await document.fonts.ready;

	const format: [number, number] = [
		firstPage.offsetWidth,
		firstPage.offsetHeight,
	];
	const pdf = new jsPDF({
		orientation: "landscape",
		unit: "px",
		format,
		hotfixes: ["px_scaling"],
		compress: true,
	});

	for (const page of pages) {
		signal.throwIfAborted();
		await Promise.allSettled(
			Array.from(page.querySelectorAll("img"), (image) => image.decode()),
		);
		signal.throwIfAborted();
		const canvas = await html2canvas(page, {
			useCORS: true,
			logging: false,
			scale: 2,
			onclone: (_document, clone) => fitPdfImages(page, clone),
		});
		if (page !== firstPage) {
			pdf.addPage(format, "landscape");
		}
		pdf.addImage(canvas.toDataURL(), "PNG", 0, 0, ...format);
	}

	signal.throwIfAborted();
	pdf.save(`${name || "Презентация"}.pdf`);
}

function usePdfExport() {
	const [pdfPresentation, setPdfPresentation] = useState<Presentation | null>(
		null,
	);
	const pagesRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!pdfPresentation || !pagesRef.current) {
			return;
		}

		const controller = new AbortController();
		const { signal } = controller;
		void savePdf(pagesRef.current, pdfPresentation.name, signal)
			.catch(() => {
				if (!signal.aborted) {
					window.alert("Не удалось экспортировать презентацию в PDF.");
				}
			})
			.finally(() => {
				if (!signal.aborted) {
					setPdfPresentation(null);
				}
			});
		return () => controller.abort();
	}, [pdfPresentation]);

	return { pdfPresentation, pagesRef, startPdfExport: setPdfPresentation };
}

export { usePdfExport };
