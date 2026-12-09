import { Navigate, Outlet } from 'react-router-dom';
import type { RolUsuario } from '#shared/api';
import { useAuth } from '#shared/auth';

interface Props {
	roles: readonly RolUsuario[];
}

export const RequireRole = ({ roles }: Props) => {
	const { perfil } = useAuth();

	if (!perfil || !roles.includes(perfil.rol)) {
		return <Navigate to="/public" replace />;
	}

	return <Outlet />;
};
