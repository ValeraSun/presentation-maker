import { pb } from "@/lib/pocketbase.js";
import { AuthSchema } from "@/schemas/auth.js";

function currentUser() {
	const record = pb.authStore.record;
	if (!pb.authStore.isValid || !record) return null;
	return { id: record.id, email: String(record.email) };
}

async function authenticate(
	email: string,
	password: string,
	register: boolean,
) {
	const credentials = AuthSchema.parse({ email, password });
	const users = pb.collection("users");
	if (register) {
		await users.create({ ...credentials, passwordConfirm: password });
	}
	await users.authWithPassword(credentials.email, password);
}

function logout() {
	pb.authStore.clear();
}

export { authenticate, currentUser, logout };
