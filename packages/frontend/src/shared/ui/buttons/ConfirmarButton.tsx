import CheckIcon from '@mui/icons-material/Check';
import { GenericButton } from '../generic/GenericButton';
import type { IActionButtonProps } from './IActionButtonProps';

export function ConfirmarButton({
	onClick,
	cargando = false,
	deshabilitado = false,
	texto = 'Confirmar',
}: IActionButtonProps) {
	return (
		<GenericButton
			variante="primario"
			icono={<CheckIcon />}
			cargando={cargando}
			textoCargando="Confirmando…"
			deshabilitado={deshabilitado}
			onClick={onClick}
		>
			{texto}
		</GenericButton>
	);
}
