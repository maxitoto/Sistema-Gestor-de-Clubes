import ClearIcon from '@mui/icons-material/Clear';
import SearchIcon from '@mui/icons-material/Search';
import { IconButton, InputAdornment, TextField } from '@mui/material';

export interface GenericSearchInputProps {
	valor: string;
	alCambiar: (valor: string) => void;
	placeholder?: string;
}

export function GenericSearchInput({
	valor,
	alCambiar,
	placeholder = 'Buscar…',
}: GenericSearchInputProps) {
	return (
		<TextField
			size="small"
			value={valor}
			onChange={(e) => alCambiar(e.target.value)}
			placeholder={placeholder}
			sx={{ minWidth: 240, flexGrow: 1 }}
			slotProps={{
				input: {
					startAdornment: (
						<InputAdornment position="start">
							<SearchIcon fontSize="small" color="action" />
						</InputAdornment>
					),
					endAdornment: valor ? (
						<InputAdornment position="end">
							<IconButton size="small" aria-label="Limpiar búsqueda" onClick={() => alCambiar('')}>
								<ClearIcon fontSize="small" />
							</IconButton>
						</InputAdornment>
					) : null,
				},
			}}
		/>
	);
}
