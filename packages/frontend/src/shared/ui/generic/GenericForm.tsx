import { Alert, Box, MenuItem, TextField } from '@mui/material';
import { type SubmitEvent, useState } from 'react';
import type { z } from 'zod';
import { GenericButton } from './GenericButton';
import { GenericPasswordInput } from './GenericPasswordInput';

export interface SelectOption {
	value: string;
	label: string;
}

export interface FieldConfig<TKey extends string> {
	name: TKey;
	label: string;
	type?: 'text' | 'email' | 'password' | 'select';
	options?: readonly SelectOption[];
	autoComplete?: string;
	disabled?: boolean;
}

interface GenericFormProps<TSchema extends z.ZodObject<z.ZodRawShape>> {
	schema: TSchema;
	fields: readonly FieldConfig<Extract<keyof z.input<TSchema>, string>>[];
	initialValues: Record<Extract<keyof z.input<TSchema>, string>, string>;
	onSubmit: (data: z.output<TSchema>) => Promise<void> | void;
	submitLabel: string;
	loadingLabel?: string;
	serverError?: string | null;
}

export function GenericForm<TSchema extends z.ZodObject<z.ZodRawShape>>({
	schema,
	fields,
	initialValues,
	onSubmit,
	submitLabel,
	loadingLabel = 'Procesando…',
	serverError = null,
}: GenericFormProps<TSchema>) {
	type FieldName = Extract<keyof z.input<TSchema>, string>;

	const [values, setValues] = useState<Record<FieldName, string>>(initialValues);
	const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldName, string>>>({});
	const [submitting, setSubmitting] = useState(false);

	const handleChange = (name: FieldName, value: string) => {
		setValues((prev) => ({ ...prev, [name]: value }));
		if (fieldErrors[name]) {
			setFieldErrors((prev) => {
				const next = { ...prev };
				delete next[name];
				return next;
			});
		}
	};

	const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
		e.preventDefault();
		const parsed = schema.safeParse(values);

		if (!parsed.success) {
			const nextErrors: Partial<Record<FieldName, string>> = {};
			for (const issue of parsed.error.issues) {
				const key = issue.path[0] as FieldName | undefined;
				if (key && !nextErrors[key]) {
					nextErrors[key] = issue.message;
				}
			}
			setFieldErrors(nextErrors);
			return;
		}

		setFieldErrors({});
		setSubmitting(true);
		try {
			await onSubmit(parsed.data);
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<Box
			component="form"
			noValidate
			onSubmit={handleSubmit}
			sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
		>
			{serverError && <Alert severity="error">{serverError}</Alert>}

			{fields.map((field) => {
				if (field.type === 'password') {
					return (
						<GenericPasswordInput
							key={field.name}
							fullWidth
							name={field.name}
							label={field.label}
							autoComplete={field.autoComplete}
							value={values[field.name]}
							onChange={(e) => handleChange(field.name, e.target.value)}
							error={Boolean(fieldErrors[field.name])}
							helperText={fieldErrors[field.name] ?? ''}
							disabled={submitting || field.disabled}
						/>
					);
				}
				const isSelect = field.type === 'select';
				return (
					<TextField
						key={field.name}
						fullWidth
						select={isSelect}
						type={isSelect ? undefined : (field.type ?? 'text')}
						name={field.name}
						label={field.label}
						autoComplete={field.autoComplete}
						value={values[field.name]}
						onChange={(e) => handleChange(field.name, e.target.value)}
						error={Boolean(fieldErrors[field.name])}
						helperText={fieldErrors[field.name] ?? ''}
						disabled={submitting || field.disabled}
					>
						{isSelect &&
							field.options?.map((opt) => (
								<MenuItem key={opt.value} value={opt.value}>
									{opt.label}
								</MenuItem>
							))}
					</TextField>
				);
			})}

			<GenericButton
				tipo="submit"
				variante="primario"
				tamano="grande"
				anchoCompleto
				cargando={submitting}
				textoCargando={loadingLabel}
			>
				{submitLabel}
			</GenericButton>
		</Box>
	);
}
