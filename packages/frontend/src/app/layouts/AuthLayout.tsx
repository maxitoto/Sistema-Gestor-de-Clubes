import { Outlet } from 'react-router-dom';
import { AppShell, CambiarTemaButton } from '#shared/ui';

export function AuthLayout() {
	return (
		<AppShell centered topRightAction={<CambiarTemaButton />}>
			<Outlet />
		</AppShell>
	);
}
