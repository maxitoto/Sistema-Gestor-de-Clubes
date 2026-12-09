import { Button, type ButtonProps } from '@mui/material';
import type { ReactNode } from 'react';

export type VarianteBoton = 'primario' | 'secundario' | 'peligro' | 'neutro';
export type TamanoBoton = 'chico' | 'medio' | 'grande';

export interface GenericButtonProps {
	variante?: VarianteBoton;
	tamano?: TamanoBoton;
	cargando?: boolean;
	textoCargando?: string;
	anchoCompleto?: boolean;
	deshabilitado?: boolean;
	icono?: ReactNode;
	tipo?: 'button' | 'submit' | 'reset';
	onClick?: (() => void) | undefined;
	children: ReactNode;
}

const varianteMap: Record<VarianteBoton, Pick<ButtonProps, 'color' | 'variant'>> = {
	primario: { color: 'primary', variant: 'contained' },
	secundario: { color: 'primary', variant: 'outlined' },
	peligro: { color: 'error', variant: 'outlined' },
	neutro: { color: 'inherit', variant: 'text' },
};

const tamanoMap: Record<TamanoBoton, ButtonProps['size']> = {
	chico: 'small',
	medio: 'medium',
	grande: 'large',
};

export function GenericButton({
	variante = 'primario',
	tamano = 'medio',
	cargando = false,
	textoCargando,
	anchoCompleto = false,
	deshabilitado = false,
	icono,
	tipo = 'button',
	onClick,
	children,
}: GenericButtonProps) {
	const { color, variant } = varianteMap[variante];

	return (
		<Button
			type={tipo}
			color={color}
			variant={variant}
			size={tamanoMap[tamano]}
			fullWidth={anchoCompleto}
			disabled={deshabilitado}
			loading={cargando}
			loadingPosition="start"
			startIcon={icono}
			onClick={onClick}
		>
			{cargando && textoCargando ? textoCargando : children}
		</Button>
	);
}
