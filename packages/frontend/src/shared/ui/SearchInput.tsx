import ClearIcon from '@mui/icons-material/Clear';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import { IconButton, InputAdornment, TextField, type TextFieldProps } from '@mui/material';

export type SearchInputProps = Omit<TextFieldProps, 'value' | 'onChange' | 'type'> & {
	value: string;
	onValueChange: (value: string) => void;
	clearLabel?: string;
};

export function SearchInput({
	value,
	onValueChange,
	clearLabel = 'Limpiar búsqueda',
	size = 'small',
	disabled,
	slotProps,
	...props
}: SearchInputProps) {
	const inputSlot =
		typeof slotProps?.input === 'object' && slotProps.input !== null ? slotProps.input : undefined;

	return (
		<TextField
			{...props}
			size={size}
			value={value}
			onChange={(event) => onValueChange(event.target.value)}
			{...(disabled !== undefined ? { disabled } : {})}
			slotProps={{
				...slotProps,
				input: {
					...inputSlot,
					startAdornment: (
						<InputAdornment position="start">
							<SearchOutlinedIcon fontSize="small" color="action" />
						</InputAdornment>
					),
					endAdornment: value ? (
						<InputAdornment position="end">
							<IconButton
								size="small"
								aria-label={clearLabel}
								onClick={() => onValueChange('')}
								disabled={Boolean(disabled)}
								edge="end"
							>
								<ClearIcon fontSize="small" />
							</IconButton>
						</InputAdornment>
					) : null,
				},
			}}
		/>
	);
}
