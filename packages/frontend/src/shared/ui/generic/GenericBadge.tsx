import { Chip } from '@mui/material';

export type ColorBadge = 'exito' | 'info' | 'peligro' | 'advertencia' | 'neutro';

export interface GenericBadgeProps {
	color?: ColorBadge;
	texto: string;
}

const colorMap = {
	exito: 'success',
	info: 'info',
	peligro: 'error',
	advertencia: 'warning',
	neutro: 'default',
} as const;

export function GenericBadge({ color = 'neutro', texto }: GenericBadgeProps) {
	return <Chip size="small" color={colorMap[color]} label={texto} />;
}
