import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '#shared/api';
import { type FieldConfig, GenericForm } from '#shared/ui';
import { type SetPasswordValues, setPasswordSchema } from '../model/set-password';

const FIELDS: readonly FieldConfig<keyof SetPasswordValues>[] = [
	{ name: 'password', label: 'Nueva contraseña', type: 'password', autoComplete: 'new-password' },
	{
		name: 'confirmPassword',
		label: 'Confirmar contraseña',
		type: 'password',
		autoComplete: 'new-password',
	},
];

export function SetPasswordForm() {
	const navigate = useNavigate();
	const [serverError, setServerError] = useState<string | null>(null);

	const handleSubmit = async (values: SetPasswordValues) => {
		setServerError(null);
		const { error } = await supabase.auth.updateUser({ password: values.password });
		if (error) {
			setServerError('No se pudo guardar la contraseña. Solicitá un enlace nuevo.');
			return;
		}
		navigate('/public', { replace: true });
	};

	return (
		<GenericForm
			schema={setPasswordSchema}
			fields={FIELDS}
			initialValues={{ password: '', confirmPassword: '' }}
			onSubmit={handleSubmit}
			submitLabel="Guardar contraseña"
			loadingLabel="Guardando…"
			serverError={serverError}
		/>
	);
}
