// src/pages/login/ui/LoginPage.tsx

import { Alert, Box, Stack } from '@mui/material';
import { useAuth } from '#entities/session';
import { LoginForm } from '#features/login-by-email';

export function LoginPage() {
	const { message } = useAuth();
	return (
		<Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
			<Stack spacing={2} sx={{ width: '100%', maxWidth: 460 }}>
				{message && <Alert severity="info">{message}</Alert>}
				<LoginForm />
			</Stack>
		</Box>
	);
}
