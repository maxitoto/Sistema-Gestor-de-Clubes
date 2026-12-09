import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { IconButton, InputAdornment, TextField, type TextFieldProps } from '@mui/material';
import { useState } from 'react';

export type GenericPasswordInputProps = Omit<TextFieldProps, 'type'>;

export function GenericPasswordInput({ slotProps, ...props }: GenericPasswordInputProps) {
	const [visible, setVisible] = useState(false);

	return (
		<TextField
			{...props}
			type={visible ? 'text' : 'password'}
			slotProps={{
				...slotProps,
				input: {
					...(typeof slotProps?.input === 'object' ? slotProps.input : {}),
					endAdornment: (
						<InputAdornment position="end">
							<IconButton
								size="small"
								aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
								onClick={() => setVisible((prev) => !prev)}
								edge="end"
							>
								{visible ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
							</IconButton>
						</InputAdornment>
					),
				},
			}}
		/>
	);
}