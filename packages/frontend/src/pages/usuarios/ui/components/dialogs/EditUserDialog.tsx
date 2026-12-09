import { Dialog, DialogContent, DialogTitle } from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Constants, type Tables } from '#shared/api';
import { type FieldConfig, GenericForm } from '#shared/ui';
import { editUser, usersQueries } from '../../../api/users';
import { type EditUserValues, editUserSchema } from '../../../model/user';

type Usuario = Tables<'usuarios'>;

const ROLE_OPTIONS = Constants.public.Enums.rol_usuario.map((rol) => ({
	value: rol,
	label: rol === 'admin' ? 'Administrador' : 'Responsable',
}));

const FIELDS: readonly FieldConfig<keyof EditUserValues>[] = [
	{ name: 'nombre', label: 'Nombre' },
	{ name: 'apellido', label: 'Apellido (opcional)' },
	{ name: 'rol', label: 'Rol', type: 'select', options: ROLE_OPTIONS },
];

interface EditUserDialogProps {
	usuario: Usuario | null;
	onClose: () => void;
	onUpdated: () => void;
}

export function EditUserDialog({ usuario, onClose, onUpdated }: EditUserDialogProps) {
	const queryClient = useQueryClient();
	const [serverError, setServerError] = useState<string | null>(null);

	if (!usuario) {
		return null;
	}

	const handleSubmit = async (values: EditUserValues) => {
		setServerError(null);

		try {
			const updated = await editUser(usuario.id, values, usuario.updated_at);
			void queryClient.invalidateQueries({ queryKey: usersQueries.all() });

			if (!updated) {
				setServerError(
					'Otro administrador modificó este usuario. Cerrá y volvé a abrir para ver los cambios.',
				);
				return;
			}

			onUpdated();
			onClose();
		} catch {
			setServerError('No se pudo actualizar el usuario.');
		}
	};

	return (
		<Dialog open onClose={onClose} maxWidth="xs">
			<DialogTitle>Editar usuario</DialogTitle>
			<DialogContent sx={{ pt: '8px !important' }}>
				<GenericForm
					key={usuario.id}
					schema={editUserSchema}
					fields={FIELDS}
					initialValues={{
						nombre: usuario.nombre,
						apellido: usuario.apellido ?? '',
						rol: usuario.rol,
					}}
					onSubmit={handleSubmit}
					submitLabel="Guardar cambios"
					loadingLabel="Guardando…"
					serverError={serverError}
				/>
			</DialogContent>
		</Dialog>
	);
}