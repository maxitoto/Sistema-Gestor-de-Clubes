import AddIcon from '@mui/icons-material/Add';
import { GenericButton } from '../generic/GenericButton';
import type { IActionButtonProps } from './IActionButtonProps';

export function NuevoButton({
	onClick,
	deshabilitado = false,
	texto = 'Nuevo',
}: Omit<IActionButtonProps, 'cargando'>) {
	return (
		<GenericButton
			variante="primario"
			icono={<AddIcon />}
			deshabilitado={deshabilitado}
			onClick={onClick}
		>
			{texto}
		</GenericButton>
	);
}
