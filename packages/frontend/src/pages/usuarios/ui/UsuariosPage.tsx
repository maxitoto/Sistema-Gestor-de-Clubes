import { GenericStack } from '#shared/ui';
import { UsersPanel } from './UsersPanel';

export function UsuariosPage() {
	return (
		<GenericStack direccion="horizontal" espacio="grande">
			<UsersPanel />
		</GenericStack>
	);
}
