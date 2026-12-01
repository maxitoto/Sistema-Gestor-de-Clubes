import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '#shared/types/model';
import { supabase } from './supabaseClient';

let cached: {
	actorId: string;
	accessToken: string;
	client: SupabaseClient<Database>;
} | null = null;

/** Captura la identidad que autorizó la acción, sin reutilizar una sesión mutable al enviar. */
/** Update: Reutiliza un cliente con el JWT congelado del actor mientras el token no cambie. */
export async function createHumanRequestClient(actorId: string, signal?: AbortSignal) {
	signal?.throwIfAborted();
	const {
		data: { session },
		error,
	} = await supabase.auth.getSession();
	signal?.throwIfAborted();

	if (error || !session || !actorId || session.user.id !== actorId) {
		cached = null;
		throw Object.assign(new Error('La sesión cambió. Volvé a abrir la operación con tu cuenta.'), {
			status: 401,
		});
	}

	if (cached && cached.actorId === actorId && cached.accessToken === session.access_token) {
		return cached.client;
	}

	const url = process.env.PUBLIC_SUPABASE_URL;
	const key = process.env.PUBLIC_SUPABASE_ANON_KEY;
	if (!url || !key) {
		throw new Error('Falta la configuración pública del entorno.');
	}

	const client = createClient<Database>(url, key, {
		auth: {
			persistSession: false,
			autoRefreshToken: false,
			detectSessionInUrl: false,
			storageKey: 'club-human-request',
		},
		global: {
			headers: { Authorization: `Bearer ${session.access_token}` },
			fetch: ((input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) => {
				const signals = [AbortSignal.timeout(30_000)];
				if (init?.signal) {
					signals.push(init.signal);
				}
				return fetch(input, { ...init, signal: AbortSignal.any(signals) });
			}) as typeof fetch,
		},
	});

	cached = { actorId, accessToken: session.access_token, client };
	return client;
}
