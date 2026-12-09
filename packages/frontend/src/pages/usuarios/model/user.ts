import { z } from 'zod';
import { Constants } from '#shared/api';

export const createUserSchema = z.object({
	nombre: z.string().trim().min(1, 'Ingresá el nombre.').max(100, 'Máximo 100 caracteres.'),
	apellido: z.string().trim().min(1, 'Ingresá el apellido.').max(100, 'Máximo 100 caracteres.'),
	email: z.string().trim().lowercase().pipe(z.email('Ingresá un correo válido.')),
	rol: z.enum(Constants.public.Enums.rol_usuario),
});

export type CreateUserValues = z.output<typeof createUserSchema>;

export const editUserSchema = createUserSchema.omit({ email: true });
export type EditUserValues = z.output<typeof editUserSchema>;
