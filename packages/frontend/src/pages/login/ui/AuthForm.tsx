import { useState } from 'react';
import { supabase } from '#shared/api';
import { type FieldConfig, GenericForm } from '#shared/ui';
import { type LoginValues, loginSchema } from '../model/login';

const loginFields: readonly FieldConfig<keyof LoginValues>[] = [
	{
		name: 'email',
		label: 'Correo electrónico',
		type: 'email',
		autoComplete: 'email',
	},
	{
		name: 'password',
		label: 'Contraseña',
		type: 'password',
		autoComplete: 'current-password',
	},
];

export function AuthForm() {
	const [serverError, setServerError] = useState<string | null>(null);

	const handleSubmit = async (values: LoginValues) => {
		setServerError(null);
		const { error } = await supabase.auth.signInWithPassword(values);
		if (error) {
			setServerError('Correo o contraseña incorrectos.');
		}
	};

	return (
		<GenericForm
			schema={loginSchema}
			fields={loginFields}
			initialValues={{ email: '', password: '' }}
			onSubmit={handleSubmit}
			submitLabel="Iniciar sesión"
			loadingLabel="Ingresando…"
			serverError={serverError}
		/>
	);
}
