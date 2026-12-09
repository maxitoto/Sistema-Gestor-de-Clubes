import { queryOptions } from '@tanstack/react-query';
import { type Enums, supabase, type TablesInsert, type TablesUpdate } from '#shared/api';

export async function getUsers() {
	const { data, error } = await supabase
		.from('usuarios')
		.select('*')
		.order('apellido', { ascending: true })
		.order('nombre', { ascending: true });

	if (error) {
		throw error;
	}
	return data;
}

export async function createUser(values: TablesInsert<'usuarios'>) {
	const { error } = await supabase.from('usuarios').insert(values);
	if (error) {
		throw error;
	}
}

export async function editUser(
	id: string,
	values: TablesUpdate<'usuarios'>,
	updatedAt: string,
): Promise<boolean> {
	const { data, error } = await supabase
		.from('usuarios')
		.update(values)
		.eq('id', id)
		.eq('updated_at', updatedAt)
		.select('id');

	if (error) {
		throw error;
	}
	return data.length > 0;
}

export async function toggleUserStatus(id: string, estado: Enums<'estado_basico'>) {
	const { error } = await supabase.from('usuarios').update({ estado }).eq('id', id);
	if (error) {
		throw error;
	}
}

export async function sendUserInvite(email: string) {
	const { error } = await supabase.auth.signInWithOtp({
		email,
		options: {
			shouldCreateUser: true,
			emailRedirectTo: `${window.location.origin}/establecer-contrasena`,
		},
	});
	if (error) {
		throw error;
	}
}

export const usersQueries = {
	all: () => ['usuarios'] as const,
	list: () =>
		queryOptions({
			queryKey: [...usersQueries.all(), 'list'],
			queryFn: getUsers,
		}),
};