import { Dialog, DialogContent, DialogTitle } from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Constants } from '#shared/api';
import { type FieldConfig, GenericForm } from '#shared/ui';
import { createUser, sendUserInvite, usersQueries } from '../../../api/users';
import { type CreateUserValues, createUserSchema } from '../../../model/user';

const ROLE_OPTIONS = Constants.public.Enums.rol_usuario.map((rol) => ({
	value: rol,
	label: rol === 'admin' ? 'Administrador' : 'Responsable',
}));

const FIELDS: readonly FieldConfig<keyof CreateUserValues>[] = [
	{ name: 'nombre', label: 'Nombre' },
	{ name: 'apellido', label: 'Apellido' },
	{ name: 'email', label: 'Correo electrónico', type: 'email' },
	{ name: 'rol', label: 'Rol', type: 'select', options: ROLE_OPTIONS },
];

interface CreateUserDialogProps {
	open: boolean;
	onClose: () => void;
	onCreated: (email: string) => void;
}

export function CreateUserDialog({ open, onClose, onCreated }: CreateUserDialogProps) {
	const queryClient = useQueryClient();
	const [serverError, setServerError] = useState<string | null>(null);

	const handleSubmit = async (values: CreateUserValues) => {
		setServerError(null);

		try {
			await createUser(values);
		} catch (error) {
			const code = (error as { code?: string })?.code;
			setServerError(
				code === '23505'
					? 'Ya existe un usuario con ese correo.'
					: 'No se pudo registrar el usuario.',
			);
			return;
		}

		void queryClient.invalidateQueries({ queryKey: usersQueries.all() });

		try {
			await sendUserInvite(values.email);
		} catch {
			setServerError(
				'Usuario creado, pero no se pudo enviar el correo de acceso. Reintentá más tarde.',
			);
			return;
		}

		onCreated(values.email);
		onClose();
	};

	return (
		<Dialog open={open} onClose={onClose} maxWidth="xs">
			<DialogTitle>Nuevo usuario</DialogTitle>
			<DialogContent sx={{ pt: '8px !important' }}>
				<GenericForm
					schema={createUserSchema}
					fields={FIELDS}
					initialValues={{
						nombre: '',
						apellido: '',
						email: '',
						rol: 'responsable',
					}}
					onSubmit={handleSubmit}
					submitLabel="Crear y enviar enlace"
					loadingLabel="Creando…"
					serverError={serverError}
				/>
			</DialogContent>
		</Dialog>
	);
}