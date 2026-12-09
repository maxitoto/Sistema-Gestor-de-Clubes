import { Box, Paper, Typography } from '@mui/material';
import type { ReactNode } from 'react';

export interface GenericCardProps {
	titulo?: string;
	subtitulo?: string;
	accion?: ReactNode;
	children: ReactNode;
}

export function GenericCard({ titulo, subtitulo, accion, children }: GenericCardProps) {
	return (
		<Paper variant="outlined" sx={{ p: 3, width: '100%' }}>
			{(titulo || subtitulo || accion) && (
				<Box
					sx={{
						display: 'flex',
						alignItems: 'flex-start',
						justifyContent: 'space-between',
						gap: 2,
						mb: 2.5,
					}}
				>
					<Box>
						{titulo && (
							<Typography variant="h6" component="h2">
								{titulo}
							</Typography>
						)}
						{subtitulo && (
							<Typography variant="body2" color="text.secondary">
								{subtitulo}
							</Typography>
						)}
					</Box>
					{accion && <Box sx={{ flexShrink: 0 }}>{accion}</Box>}
				</Box>
			)}
			{children}
		</Paper>
	);
}
