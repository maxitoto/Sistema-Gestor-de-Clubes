import { Box } from '@mui/material';

/** Indicador numerado tipográfico para encabezados secuenciales de formularios. */
export function StepBadge({ step }: { step: number }) {
	return (
		<Box
			aria-hidden="true"
			sx={{
				width: 24,
				height: 24,
				borderRadius: '50%',
				display: 'inline-flex',
				alignItems: 'center',
				justifyContent: 'center',
				flexShrink: 0,
				fontSize: '0.75rem',
				fontWeight: 700,
				bgcolor: (theme) =>
					theme.palette.mode === 'dark' ? 'rgba(147, 180, 255, 0.16)' : 'primary.light',
				color: 'primary.main',
				border: 1,
				borderColor: (theme) =>
					theme.palette.mode === 'dark' ? 'rgba(147, 180, 255, 0.35)' : '#BFDBFE',
			}}
		>
			{step}
		</Box>
	);
}
