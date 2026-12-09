import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import { Box, IconButton, Tooltip } from '@mui/material';
import { useContext } from 'react';
import { Outlet } from 'react-router-dom';
import { ThemeModeContext } from '#shared/config/styles';

export const AuthLayout = () => {
	const { toggleColorMode, mode } = useContext(ThemeModeContext);

	return (
		<Box
			sx={{
				position: 'relative',
				minHeight: '100vh',
				display: 'flex',
				flexDirection: 'column',
				bgcolor: 'background.default',
				backgroundImage:
					mode === 'dark'
						? 'radial-gradient(circle at 50% 0%, rgba(147, 180, 255, 0.08), transparent 60%)'
						: 'radial-gradient(circle at 50% 0%, rgba(37, 99, 235, 0.06), transparent 60%)',
			}}
		>
			<Box sx={{ position: 'absolute', top: 16, right: 16 }}>
				<Tooltip title={mode === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}>
					<IconButton
						color="inherit"
						onClick={toggleColorMode}
						aria-label={mode === 'dark' ? 'Modo claro' : 'Modo oscuro'}
					>
						{mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
					</IconButton>
				</Tooltip>
			</Box>

			<Box
				sx={{
					flexGrow: 1,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					px: 2,
					py: 8,
					'& .MuiPaper-root': {
						boxShadow:
							mode === 'dark'
								? '0 10px 30px rgba(2, 6, 23, 0.45)'
								: '0 10px 30px rgba(15, 23, 42, 0.06)',
					},
				}}
			>
				<Outlet />
			</Box>
		</Box>
	);
};
