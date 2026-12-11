import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { IconButton, InputAdornment, TextField, type TextFieldProps } from '@mui/material';
import { useState } from 'react';

export type PasswordInputProps = Omit<TextFieldProps, 'type'> & {
	showLabel?: string;
	hideLabel?: string;
};

export function PasswordInput({
	disabled,
	slotProps,
	showLabel = 'Mostrar contraseña',
	hideLabel = 'Ocultar contraseña',
	...props
}: PasswordInputProps) {
	const [visible, setVisible] = useState(false);
	const inputSlot =
		typeof slotProps?.input === 'object' && slotProps.input !== null ? slotProps.input : undefined;

	return (
		<TextField
			{...props}
			{...(disabled !== undefined ? { disabled } : {})}
			type={visible ? 'text' : 'password'}
			slotProps={{
				...slotProps,
				input: {
					...inputSlot,
					endAdornment: (
						<InputAdornment position="end">
							<IconButton
								aria-label={visible ? hideLabel : showLabel}
								onClick={() => setVisible((prev) => !prev)}
								disabled={Boolean(disabled)}
								edge="end"
							>
								{visible ? <VisibilityOffIcon /> : <VisibilityIcon />}
							</IconButton>
						</InputAdornment>
					),
				},
			}}
		/>
	);
}
