import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, rmdirSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const cwd = import.meta.dirname;
const binary = join(cwd, "pocketbase.exe");

if (!existsSync(binary)) {
	const url = "https://github.com/pocketbase/pocketbase/releases/download/v0.40.6/pocketbase_0.40.6_windows_amd64.zip";
	const response = await fetch(url);
	if (!response.ok) throw new Error("Не удалось скачать PocketBase");
	const bytes = Buffer.from(await response.arrayBuffer());
	const checksum = createHash("sha256").update(bytes).digest("hex");
	if (checksum !== "33a2a1d255cadded77346fc7f5de37dca21ba4bad0d9cae0235a50b3b703d6d9") {
		throw new Error("Не совпала контрольная сумма PocketBase");
	}
	const folder = mkdtempSync(join(tmpdir(), "presentation-maker-"));
	const archive = join(folder, "pocketbase.zip");
	try {
		writeFileSync(archive, bytes);
		execFileSync("tar.exe", ["-xf", archive, "pocketbase.exe"], { cwd });
	} finally {
		if (existsSync(archive)) unlinkSync(archive);
		rmdirSync(folder);
	}
}

const result = spawnSync(binary, ["serve", "--http=127.0.0.1:8090", "--dev=false"], { cwd, stdio: "inherit" });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
