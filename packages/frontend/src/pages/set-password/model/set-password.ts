import { z } from 'zod';

const passwordRules = z
	.string()
	.min(8, 'Mínimo 8 caracteres.')
	.regex(/[a-z]/, 'Debe incluir al menos una minúscula.')
	.regex(/[A-Z]/, 'Debe incluir al menos una mayúscula.')
	.regex(/[0-9]/, 'Debe incluir al menos un número.');

export const setPasswordSchema = z
	.object({
		password: passwordRules,
		confirmPassword: z.string().min(1, 'Confirmá tu contraseña.'),
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: 'Las contraseñas no coinciden.',
		path: ['confirmPassword'],
	});

export type SetPasswordValues = z.output<typeof setPasswordSchema>;
