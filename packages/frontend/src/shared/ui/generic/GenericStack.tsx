import { Stack } from '@mui/material';
import type { ReactNode } from 'react';

export interface GenericStackProps {
	direccion?: 'vertical' | 'horizontal';
	espacio?: 'chico' | 'medio' | 'grande';
	alinear?: 'inicio' | 'centro' | 'fin' | 'estirar';
	distribuir?: 'inicio' | 'centro' | 'fin' | 'separado';
	envolver?: boolean;
	children: ReactNode;
}

const espacioMap = { chico: 1, medio: 2, grande: 3 } as const;
const alinearMap = {
	inicio: 'flex-start',
	centro: 'center',
	fin: 'flex-end',
	estirar: 'stretch',
} as const;
const distribuirMap = {
	inicio: 'flex-start',
	centro: 'center',
	fin: 'flex-end',
	separado: 'space-between',
} as const;

export function GenericStack({
	direccion = 'vertical',
	espacio = 'medio',
	alinear = 'estirar',
	distribuir = 'inicio',
	envolver = false,
	children,
}: GenericStackProps) {
	return (
		<Stack
			direction={direccion === 'horizontal' ? 'row' : 'column'}
			spacing={espacioMap[espacio]}
			useFlexGap={envolver}
			sx={{
				alignItems: alinearMap[alinear],
				justifyContent: distribuirMap[distribuir],
				flexWrap: envolver ? 'wrap' : 'nowrap',
			}}
		>
			{children}
		</Stack>
	);
}
