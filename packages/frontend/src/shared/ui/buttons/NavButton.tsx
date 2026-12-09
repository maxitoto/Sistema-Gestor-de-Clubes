import { Button } from '@mui/material';
import type { ReactNode } from 'react';

export interface NavButtonProps {
	icono?: ReactNode;
	activo?: boolean;
	onClick: () => void;
	children: ReactNode;
}

export function NavButton({ icono, activo = false, onClick, children }: NavButtonProps) {
	return (
		<Button
			fullWidth
			variant="text"
			color={activo ? 'primary' : 'inherit'}
			startIcon={icono}
			onClick={onClick}
			sx={{
				justifyContent: 'flex-start',
				px: 1.5,
				py: 1,
				fontWeight: activo ? 700 : 500,
				bgcolor: activo ? 'primary.light' : 'transparent',
				border: 1,
				borderColor: activo ? 'primary.main' : 'transparent',
				'&:hover': {
					bgcolor: activo ? 'primary.light' : 'action.hover',
				},
			}}
		>
			{children}
		</Button>
	);
}
