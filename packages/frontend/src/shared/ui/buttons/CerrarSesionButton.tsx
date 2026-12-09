import LogoutIcon from '@mui/icons-material/Logout';
import { GenericButton } from '../generic/GenericButton';
import type { IActionButtonProps } from './IActionButtonProps';

export function CerrarSesionButton({
	onClick,
	cargando = false,
}: Pick<IActionButtonProps, 'onClick' | 'cargando'>) {
	return (
		<GenericButton
			variante="neutro"
			icono={<LogoutIcon />}
			cargando={cargando}
			textoCargando="Saliendo…"
			onClick={onClick}
		>
			Cerrar sesión
		</GenericButton>
	);
}
