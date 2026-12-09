import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import { GenericButton } from '../generic/GenericButton';
import type { IActionButtonProps } from './IActionButtonProps';

export function EliminarButton({
	onClick,
	cargando = false,
	deshabilitado = false,
	texto = 'Eliminar',
}: IActionButtonProps) {
	return (
		<GenericButton
			variante="peligro"
			tamano="chico"
			icono={<DeleteOutlineIcon />}
			cargando={cargando}
			textoCargando="Eliminando…"
			deshabilitado={deshabilitado}
			onClick={onClick}
		>
			{texto}
		</GenericButton>
	);
}
