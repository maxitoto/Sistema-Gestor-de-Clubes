import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import { IconButton, Tooltip } from '@mui/material';
import { useContext } from 'react';
import { ThemeModeContext } from '#shared/config';

export function CambiarTemaButton() {
	const { toggleColorMode, mode } = useContext(ThemeModeContext);
	const label = mode === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';

	return (
		<Tooltip title={label}>
			<IconButton color="inherit" onClick={toggleColorMode} aria-label={label}>
				{mode === 'dark' ? (
					<Brightness7Icon fontSize="small" />
				) : (
					<Brightness4Icon fontSize="small" />
				)}
			</IconButton>
		</Tooltip>
	);
}
