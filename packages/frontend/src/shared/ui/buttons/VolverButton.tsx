import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { GenericButton } from '../generic/GenericButton';
import type { IActionButtonProps } from './IActionButtonProps';

export function VolverButton({
	onClick,
	deshabilitado = false,
	texto = 'Volver',
}: Omit<IActionButtonProps, 'cargando'>) {
	return (
		<GenericButton
			variante="secundario"
			icono={<ArrowBackIcon />}
			deshabilitado={deshabilitado}
			onClick={onClick}
		>
			{texto}
		</GenericButton>
	);
}
