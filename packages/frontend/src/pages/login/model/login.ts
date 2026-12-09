import { z } from 'zod';

const emailField = z.string().trim().lowercase().pipe(z.email('Ingresá un correo válido.'));

export const loginSchema = z.object({
	email: z.string().trim().lowercase().pipe(z.email('Ingresá un correo válido.')),
	password: z.string().min(8, 'Ingresá tu contraseña.'),
});

export const recoverySchema = z.object({
	email: emailField,
});

export type LoginValues = z.output<typeof loginSchema>;
export type RecoveryValues = z.output<typeof recoverySchema>;
