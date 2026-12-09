import { MenuItem, TextField } from '@mui/material';
import type { SelectOption } from './GenericForm';

export interface GenericSelectFilterProps {
	etiqueta: string;
	valor: string;
	alCambiar: (valor: string) => void;
	opciones: readonly SelectOption[];
	textoTodos?: string;
}

export function GenericSelectFilter({
	etiqueta,
	valor,
	alCambiar,
	opciones,
	textoTodos = 'Todos',
}: GenericSelectFilterProps) {
	return (
		<TextField
			select
			size="small"
			label={etiqueta}
			value={valor}
			onChange={(e) => alCambiar(e.target.value)}
			sx={{ minWidth: 160 }}
		>
			<MenuItem value="">{textoTodos}</MenuItem>
			{opciones.map((opt) => (
				<MenuItem key={opt.value} value={opt.value}>
					{opt.label}
				</MenuItem>
			))}
		</TextField>
	);
}
