export interface IActionButtonProps {
	onClick?: (() => void) | undefined;
	cargando?: boolean;
	deshabilitado?: boolean;
	texto?: string;
}
