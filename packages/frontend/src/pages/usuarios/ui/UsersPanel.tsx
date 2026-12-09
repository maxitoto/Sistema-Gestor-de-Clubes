import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import type { Tables } from '#shared/api';
import { useAuth } from '#shared/auth';
import { GenericAlert, GenericButton, GenericCard, GenericStack, NuevoButton } from '#shared/ui';
import { usersQueries } from '../api/users';
import { CreateUserDialog } from './components/dialogs/CreateUserDialog';
import { EditUserDialog } from './components/dialogs/EditUserDialog';
import { ResendInviteButton } from './components/ResendInviteButton';
import { ToggleUserStatusButton } from './components/ToggleUserStatusButton';
import { UsersFilters } from './components/UserFilters';
import { UsersList } from './components/UsersList';

type Usuario = Tables<'usuarios'>;

export function UsersPanel() {
	const { perfil } = useAuth();
	const { data: users = [], isPending, isError, refetch } = useQuery(usersQueries.list());

	const [dialogOpen, setDialogOpen] = useState(false);
	const [editingUser, setEditingUser] = useState<Usuario | null>(null);
	const [successMessage, setSuccessMessage] = useState<string | null>(null);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const [busqueda, setBusqueda] = useState('');
	const [filtroRol, setFiltroRol] = useState('');
	const [filtroEstado, setFiltroEstado] = useState('');

	const filteredUsers = useMemo(() => {
		const term = busqueda.trim().toLowerCase();
		return users.filter((u) => {
			const matchTexto =
				!term ||
				u.nombre.toLowerCase().includes(term) ||
				(u.apellido ?? '').toLowerCase().includes(term) ||
				u.email.toLowerCase().includes(term);
			const matchRol = !filtroRol || u.rol === filtroRol;
			const matchEstado = !filtroEstado || u.estado === filtroEstado;
			return matchTexto && matchRol && matchEstado;
		});
	}, [users, busqueda, filtroRol, filtroEstado]);

	return (
		<GenericCard
			titulo="Usuarios"
			subtitulo="Administrá las cuentas y permisos del sistema"
			accion={<NuevoButton texto="Nuevo usuario" onClick={() => setDialogOpen(true)} />}
		>
			<GenericStack espacio="medio">
				{successMessage && (
					<GenericAlert tipo="exito" alCerrar={() => setSuccessMessage(null)}>
						{successMessage}
					</GenericAlert>
				)}

				{errorMessage && (
					<GenericAlert tipo="error" alCerrar={() => setErrorMessage(null)}>
						{errorMessage}
					</GenericAlert>
				)}

				{isError ? (
					<GenericAlert
						tipo="error"
						accion={
							<GenericButton tamano="chico" variante="neutro" onClick={() => void refetch()}>
								Reintentar
							</GenericButton>
						}
					>
						No pudimos cargar los usuarios.
					</GenericAlert>
				) : (
					<>
						<UsersFilters
							busqueda={busqueda}
							onBusquedaChange={setBusqueda}
							filtroRol={filtroRol}
							onFiltroRolChange={setFiltroRol}
							filtroEstado={filtroEstado}
							onFiltroEstadoChange={setFiltroEstado}
						/>

						<UsersList
							usuarios={filteredUsers}
							loading={isPending}
							busqueda={busqueda}
							renderActions={(u) => (
								<GenericStack direccion="horizontal" distribuir="fin" espacio="chico">
									{!u.auth_user_id && u.estado === 'activo' && (
										<ResendInviteButton
											email={u.email}
											onSent={(email) => {
												setErrorMessage(null);
												setSuccessMessage(`Se reenvió el enlace de acceso a ${email}.`);
											}}
											onError={(msg) => setErrorMessage(msg)}
										/>
									)}
									<GenericButton
										deshabilitado={u.id === perfil?.id}
										onClick={() => setEditingUser(u)}
										tamano="chico"
										variante="secundario"
									>
										Editar
									</GenericButton>
									<ToggleUserStatusButton usuario={u} disabled={u.id === perfil?.id} />
								</GenericStack>
							)}
						/>
					</>
				)}
			</GenericStack>

			<CreateUserDialog
				open={dialogOpen}
				onClose={() => setDialogOpen(false)}
				onCreated={(email) =>
					setSuccessMessage(`Usuario ${email} creado. Se envió el enlace de acceso por correo.`)
				}
			/>

			<EditUserDialog
				usuario={editingUser}
				onClose={() => setEditingUser(null)}
				onUpdated={() => setSuccessMessage('Usuario actualizado correctamente.')}
			/>
		</GenericCard>
	);
}
