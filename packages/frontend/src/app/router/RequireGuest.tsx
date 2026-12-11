// src/app/router/RequireGuest.tsx

import { Navigate, Outlet } from 'react-router-dom';
import { SessionStatus, useAuth } from '#entities/session';

export function RequireGuest() {
	const { session, profileStatus, isLoading, isSigningOut, perfil } = useAuth();

	if (isLoading || isSigningOut) {
		return <SessionStatus />;
	}
	if (session) {
		if (profileStatus !== 'ready') {
			return <SessionStatus />;
		}
		return <Navigate to={perfil?.rol === 'admin' ? '/dashboard' : '/socios'} replace />;
	}

	return <Outlet />;
}
