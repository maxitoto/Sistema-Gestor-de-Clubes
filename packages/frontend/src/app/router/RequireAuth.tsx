import { Box, CircularProgress } from '@mui/material';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '#shared/auth';

export const RequireAuth = () => {
	const { session, perfil, isLoading } = useAuth();

	if (isLoading) {
		return (
			<Box
				sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}
			>
				<CircularProgress />
			</Box>
		);
	}

	if (!session || !perfil) {
		return <Navigate to="/login" replace />;
	}

	return <Outlet />;
};
