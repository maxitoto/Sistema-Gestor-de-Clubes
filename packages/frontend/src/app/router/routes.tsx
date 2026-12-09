import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AuthLayout } from '#app/layouts/AuthLayout';
import { MainLayout } from '#app/layouts/MainLayout';
import { AdminPageDemo, PublicPageDemo } from '#pages/demo';
import { LoginPage } from '#pages/login';
import { SetPasswordPage } from '#pages/set-password';
import { UsuariosPage } from '#pages/usuarios';
import { RequireAuth } from './RequireAuth';
import { RequireGuest } from './RequireGuest';
import { RequireRole } from './RequireRole';

export const routerConfig = createBrowserRouter([
	{
		element: <AuthLayout />,
		children: [{ path: '/establecer-contrasena', element: <SetPasswordPage /> }],
	},
	{
		element: <RequireGuest />,
		children: [
			{
				element: <AuthLayout />,
				children: [{ path: '/login', element: <LoginPage /> }],
			},
		],
	},
	{
		element: <RequireAuth />,
		children: [
			{
				element: <MainLayout />,
				children: [
					{ path: '/', element: <Navigate to="/public" replace /> },
					{ path: '/public', element: <PublicPageDemo /> },
					{
						element: <RequireRole roles={['admin']} />,
						children: [
							{ path: '/usuarios', element: <UsuariosPage /> },
							{ path: '/publicPlusAdmin', element: <AdminPageDemo /> },
						],
					},
				],
			},
		],
	},
	{ path: '*', element: <Navigate to="/public" replace /> },
]);
