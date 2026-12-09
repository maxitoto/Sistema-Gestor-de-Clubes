import { Paper, Typography } from '@mui/material';
import { SetPasswordForm } from './SetPasswordForm';

export function SetPasswordPage() {
	return (
		<Paper variant="outlined" sx={{ p: 4, width: '100%', maxWidth: 400 }}>
			<Typography variant="h5" component="h1" align="center" sx={{ fontWeight: 700, mb: 0.5 }}>
				Establecer contraseña
			</Typography>
			<Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 3 }}>
				Elegí una contraseña para acceder al sistema
			</Typography>
					
			<SetPasswordForm />
		</Paper>
	);
}
