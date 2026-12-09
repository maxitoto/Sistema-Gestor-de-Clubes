import CloseIcon from '@mui/icons-material/Close';
import { GenericButton } from '../generic/GenericButton';
import type { IActionButtonProps } from './IActionButtonProps';

export function CancelarButton({
	onClick,
	deshabilitado = false,
	texto = 'Cancelar',
}: Omit<IActionButtonProps, 'cargando'>) {
	return (
		<GenericButton
			variante="neutro"
			icono={<CloseIcon />}
			deshabilitado={deshabilitado}
			onClick={onClick}
		>
			{texto}
		</GenericButton>
	);
}
