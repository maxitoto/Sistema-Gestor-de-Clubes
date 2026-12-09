import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Constants, type Tables } from '#shared/api';
import { GenericButton } from '#shared/ui';
import { toggleUserStatus, usersQueries } from '../../api/users';

type Usuario = Tables<'usuarios'>;
const [ESTADO_ACTIVO, ESTADO_INACTIVO] = Constants.public.Enums.estado_basico;

interface ToggleUserStatusButtonProps {
	usuario: Pick<Usuario, 'id' | 'estado'>;
	disabled?: boolean;
}

export function ToggleUserStatusButton({ usuario, disabled = false }: ToggleUserStatusButtonProps) {
	const queryClient = useQueryClient();
	const esActivo = usuario.estado === ESTADO_ACTIVO;
	const siguienteEstado = esActivo ? ESTADO_INACTIVO : ESTADO_ACTIVO;

	const mutation = useMutation({
		mutationFn: () => toggleUserStatus(usuario.id, siguienteEstado),
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: usersQueries.all() });
		},
	});

	return (
		<GenericButton
			tamano="chico"
			variante={esActivo ? 'peligro' : 'secundario'}
			cargando={mutation.isPending}
			textoCargando="Actualizando…"
			deshabilitado={disabled}
			onClick={() => mutation.mutate()}
		>
			{esActivo ? 'Desactivar' : 'Reactivar'}
		</GenericButton>
	);
}