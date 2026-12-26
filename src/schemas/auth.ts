import { z } from "zod";

const AuthSchema = z.object({
	email: z.string().trim().email("Введите корректный email"),
	password: z.string().min(6, "Пароль должен содержать минимум 6 символов"),
});

export { AuthSchema };
