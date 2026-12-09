import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutlined';
import { Chip, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import type { RolUsuario } from '#shared/api';
import { useAuth } from '#shared/auth';
import { AppShell, CambiarTemaButton, GenericStack, NavButton } from '#shared/ui';
import { LogoutButton } from './LogoutButton';

interface NavItem {
	label: string;
	to: string;
	icono: ReactNode;
	roles?: readonly RolUsuario[];
}

const NAV_ITEMS: readonly NavItem[] = [
	{ label: 'Inicio', to: '/public', icono: <HomeOutlinedIcon fontSize="small" /> },
	{
		label: 'Usuarios',
		to: '/usuarios',
		icono: <PeopleOutlineIcon fontSize="small" />,
		roles: ['admin'],
	},
];

export function MainLayout() {
	const { perfil } = useAuth();
	const { pathname } = useLocation();
	const navigate = useNavigate();

	const visibleItems = NAV_ITEMS.filter(
		(item) => !item.roles || (perfil && item.roles.includes(perfil.rol)),
	);

	const sidebar = (
		<GenericStack espacio="grande">
			<Typography variant="h6" component="span">
				Club Los Andes
			</Typography>

			<GenericStack espacio="chico">
				{visibleItems.map((item) => (
					<NavButton
						key={item.to}
						icono={item.icono}
						activo={pathname === item.to}
						onClick={() => navigate(item.to)}
					>
						{item.label}
					</NavButton>
				))}
			</GenericStack>
		</GenericStack>
	);

	const header = (
		<GenericStack direccion="horizontal" espacio="medio" alinear="centro">
			{perfil && (
				<GenericStack direccion="horizontal" espacio="chico" alinear="centro">
					<Typography variant="body2" color="text.secondary">
						{perfil.nombre} {perfil.apellido}
					</Typography>
					<Chip size="small" label={perfil.rol} color="info" />
				</GenericStack>
			)}
			<CambiarTemaButton />
			<LogoutButton />
		</GenericStack>
	);

	return (
		<AppShell sidebar={sidebar} header={header}>
			<Outlet />
		</AppShell>
	);
}
