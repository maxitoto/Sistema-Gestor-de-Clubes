import { Alert } from '@mui/material';
import type { ReactNode } from 'react';

export type TipoAlerta = 'exito' | 'error' | 'advertencia' | 'info';

export interface GenericAlertProps {
	tipo?: TipoAlerta;
	alCerrar?: () => void;
	accion?: ReactNode;
	children: ReactNode;
}

const tipoMap = {
	exito: 'success',
	error: 'error',
	advertencia: 'warning',
	info: 'info',
} as const;

export function GenericAlert({ tipo = 'info', alCerrar, accion, children }: GenericAlertProps) {
	return (
		<Alert
			severity={tipoMap[tipo]}
			{...(alCerrar ? { onClose: alCerrar } : {})}
			{...(accion ? { action: accion } : {})}
		>
			{children}
		</Alert>
	);
}
