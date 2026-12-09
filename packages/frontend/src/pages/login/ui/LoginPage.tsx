import { Box, Paper, Typography } from '@mui/material';
import { AuthForm } from './AuthForm';

export function LoginPage() {
	return (
		<Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
			<Paper elevation={3} sx={{ p: 4, width: '100%', maxWidth: 400 }}>
				<Typography variant="h5" component="h1" align="center" sx={{ fontWeight: 700, mb: 0.5 }}>
					Club Los Andes
				</Typography>
				<Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 3 }}>
					Ingresá con tu cuenta
				</Typography>

				<AuthForm />
			</Paper>
		</Box>
	);
}
