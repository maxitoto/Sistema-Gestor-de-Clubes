import { expect, spyOn, test } from 'bun:test';
import { requestLogin } from '../src/shared/api/access.api';

test('el transporte de login aborta una respuesta HTTP real demorada', async () => {
	let entered: (() => void) | undefined;
	let release: (() => void) | undefined;
	const received = new Promise<void>((resolve) => {
		entered = resolve;
	});
	const gate = new Promise<void>((resolve) => {
		release = resolve;
	});
	const before = process.env.PUBLIC_SUPABASE_URL;
	const server = Bun.serve({
		hostname: '127.0.0.1',
		port: 0,
		async fetch(request) {
			expect(new URL(request.url).pathname).toBe('/functions/v1/acceso');
			entered?.();
			await gate;
			return Response.json({ session: { access_token: 'fixture', refresh_token: 'fixture' } });
		},
	});
	try {
		process.env.PUBLIC_SUPABASE_URL = server.url.origin;
		const controller = new AbortController();
		const request = requestLogin('fixture@v2.example.test', 'ABC12345', controller.signal);
		await received;
		controller.abort();
		await expect(request).rejects.toBeDefined();
	} finally {
		release?.();
		server.stop(true);
		if (before === undefined) {
			delete process.env.PUBLIC_SUPABASE_URL;
		} else {
			process.env.PUBLIC_SUPABASE_URL = before;
		}
	}
});

test('createHumanRequestClient reutiliza una única instancia en caché y la descarta al limpiar o rotar token', async () => {
	const beforeUrl = process.env.PUBLIC_SUPABASE_URL;
	const beforeKey = process.env.PUBLIC_SUPABASE_ANON_KEY;
	process.env.PUBLIC_SUPABASE_URL = 'http://127.0.0.1:54321';
	process.env.PUBLIC_SUPABASE_ANON_KEY = 'anon-key-test';

	const { clearHumanRequestClient, createHumanRequestClient, supabase } = await import(
		'../src/shared/api'
	);
	let currentToken = 'token-1';
	let currentUserId = '11111111-1111-4111-8111-111111111111';
	const sessionSpy = spyOn(supabase.auth, 'getSession').mockImplementation(async () => ({
		data: {
			session: {
				access_token: currentToken,
				user: { id: currentUserId },
			} as never,
		},
		error: null,
	}));

	try {
		clearHumanRequestClient();
		const first = await createHumanRequestClient(currentUserId);
		const second = await createHumanRequestClient(currentUserId);
		expect(second).toBe(first);

		clearHumanRequestClient();
		const afterClear = await createHumanRequestClient(currentUserId);
		expect(afterClear).not.toBe(first);

		currentToken = 'token-2';
		const afterRotation = await createHumanRequestClient(currentUserId);
		expect(afterRotation).not.toBe(afterClear);

		currentUserId = '22222222-2222-4222-8222-222222222222';
		await expect(
			createHumanRequestClient('11111111-1111-4111-8111-111111111111'),
		).rejects.toThrow();
	} finally {
		clearHumanRequestClient();
		sessionSpy.mockRestore();
		if (beforeUrl === undefined) {
			delete process.env.PUBLIC_SUPABASE_URL;
		} else {
			process.env.PUBLIC_SUPABASE_URL = beforeUrl;
		}
		if (beforeKey === undefined) {
			delete process.env.PUBLIC_SUPABASE_ANON_KEY;
		} else {
			process.env.PUBLIC_SUPABASE_ANON_KEY = beforeKey;
		}
	}
});

test('gastos, categorías y anulación abortan peticiones HTTP demoradas usando el cliente cacheado', async () => {
	const beforeUrl = process.env.PUBLIC_SUPABASE_URL;
	const beforeKey = process.env.PUBLIC_SUPABASE_ANON_KEY;
	const actorId = '11111111-1111-4111-8111-111111111111';
	const entityId = '33333333-3333-4333-8333-333333333333';

	let releaseAll: (() => void) | undefined;
	const gate = new Promise<void>((resolve) => {
		releaseAll = resolve;
	});
	let notifyEntered: (() => void) | undefined;

	const server = Bun.serve({
		hostname: '127.0.0.1',
		port: 0,
		async fetch() {
			notifyEntered?.();
			await gate;
			return Response.json({});
		},
	});

	process.env.PUBLIC_SUPABASE_URL = server.url.origin;
	process.env.PUBLIC_SUPABASE_ANON_KEY = 'anon-key-test';

	const { clearHumanRequestClient, supabase } = await import('../src/shared/api');
	const { crearCategoriaGasto } = await import(
		'../src/entities/categoria-gasto/api/categoriasGasto.api'
	);
	const { anularGasto } = await import('../src/entities/gasto/api/gastos.api');
	const { anularPago } = await import('../src/entities/pago/api/anulacion.api');

	const sessionSpy = spyOn(supabase.auth, 'getSession').mockImplementation(async () => ({
		data: {
			session: {
				access_token: 'token-abort-test',
				user: { id: actorId },
			} as never,
		},
		error: null,
	}));

	const assertAborts = async (run: (signal: AbortSignal) => Promise<unknown>) => {
		const entered = new Promise<void>((resolve) => {
			notifyEntered = resolve;
		});
		const controller = new AbortController();
		const pending = run(controller.signal);
		await entered;
		controller.abort();
		await expect(pending).rejects.toBeDefined();
	};

	try {
		clearHumanRequestClient();
		await assertAborts((signal) =>
			crearCategoriaGasto({ nombre: 'Servicios', descripcion: null }, actorId, signal),
		);
		await assertAborts((signal) => anularGasto(entityId, 'Error de carga', actorId, signal));
		await assertAborts((signal) => anularPago(entityId, 'Cobro duplicado', actorId, signal));
	} finally {
		clearHumanRequestClient();
		releaseAll?.();
		server.stop(true);
		sessionSpy.mockRestore();
		if (beforeUrl === undefined) {
			delete process.env.PUBLIC_SUPABASE_URL;
		} else {
			process.env.PUBLIC_SUPABASE_URL = beforeUrl;
		}
		if (beforeKey === undefined) {
			delete process.env.PUBLIC_SUPABASE_ANON_KEY;
		} else {
			process.env.PUBLIC_SUPABASE_ANON_KEY = beforeKey;
		}
	}
});
