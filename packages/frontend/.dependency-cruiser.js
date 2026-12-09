module.exports = {
	options: {
		tsConfig: { fileName: 'tsconfig.json' },
		doNotFollow: { path: 'node_modules' },
	},

	forbidden: [
		// ==========================================
		// FSD v2.1 — CAPAS PROHIBIDAS / DESACONSEJADAS
		// ==========================================
		{
			name: 'no-processes-layer',
			comment: 'La capa processes/ está deprecada en FSD v2.1.',
			severity: 'error',
			from: {},
			to: { path: '^src/processes(/|$)' },
		},
		{
			name: 'no-widgets-layer',
			comment:
				'La capa widgets/ está desaconsejada en FSD v2.1. Usa app/ (layouts), pages/ (bloques de una página), features/ (acciones reutilizadas) o shared/ui (UI pura).',
			severity: 'error',
			from: {},
			to: { path: '^src/widgets(/|$)' },
		},
		{
			name: 'no-technical-segments-in-shared',
			comment:
				'Regla 4-4 (desegmentación): no agrupar en shared/ por tipo técnico (types, utils, helpers, hooks, components) ni crear src/assets/.',
			severity: 'error',
			from: {},
			to: { path: '^src/(assets|shared/(types|utils|helpers|hooks|components))(/|$)' },
		},

		// ==========================================
		// FSD — JERARQUÍA VERTICAL
		// ==========================================
		{
			name: 'shared-no-depende-de-capas-superiores',
			comment: 'shared es la capa más baja. Solo puede importar de sí misma.',
			severity: 'error',
			from: { path: '^src/shared' },
			to: { path: '^src/(entities|features|pages|app)' },
		},
		{
			name: 'entities-solo-importa-de-shared',
			comment: 'entities solo puede importar de shared.',
			severity: 'error',
			from: { path: '^src/entities' },
			to: { path: '^src/(features|pages|app)' },
		},
		{
			name: 'features-solo-importa-de-entities-y-shared',
			comment: 'features solo puede importar de entities y shared.',
			severity: 'error',
			from: { path: '^src/features' },
			to: { path: '^src/(pages|app)' },
		},
		{
			name: 'pages-solo-importa-de-capas-inferiores',
			comment: 'pages no puede importar de app.',
			severity: 'error',
			from: { path: '^src/pages' },
			to: { path: '^src/app' },
		},

		// ==========================================
		// FSD — AISLAMIENTO ENTRE SLICES
		// ==========================================
		{
			name: 'slices-de-pages-no-se-importan-entre-si',
			comment: 'Dos slices distintas dentro de pages/ no pueden importarse entre sí.',
			severity: 'error',
			from: { path: '^src/pages/([^/]+)/' },
			to: { path: '^src/pages/(?!$1/)([^/]+)/' },
		},
		{
			name: 'slices-de-features-no-se-importan-entre-si',
			comment: 'Dos slices distintas dentro de features/ no pueden importarse entre sí.',
			severity: 'error',
			from: { path: '^src/features/([^/]+)/' },
			to: { path: '^src/features/(?!$1/)([^/]+)/' },
		},
		{
			name: 'slices-de-entities-no-se-importan-entre-si',
			comment:
				'Dos slices distintas dentro de entities/ no pueden importarse entre sí (salvo @x documentado como último recurso).',
			severity: 'error',
			from: { path: '^src/entities/([^/]+)/' },
			to: {
				path: '^src/entities/(?!$1/)([^/]+)/',
				pathNot: '^src/entities/[^/]+/@x/',
			},
		},

		// ==========================================
		// FSD — PUBLIC API (solo index.ts raíz de slice o segmento)
		// ==========================================
		{
			name: 'app-solo-importa-por-barrel-de-capas-inferiores',
			comment:
				'app solo importa de pages, features y entities a través del index.ts raíz de cada slice.',
			severity: 'error',
			from: { path: '^src/app/' },
			to: {
				path: '^src/(pages|features|entities)/([^/]+)/.+',
				pathNot: '^src/(pages|features|entities)/[^/]+/index\\.(ts|tsx|js|jsx)$',
			},
		},
		{
			name: 'pages-solo-importa-por-barrel-de-capas-inferiores',
			comment:
				'pages solo importa de features y entities a través del index.ts raíz de cada slice.',
			severity: 'error',
			from: { path: '^src/pages/' },
			to: {
				path: '^src/(features|entities)/([^/]+)/.+',
				pathNot: '^src/(features|entities)/[^/]+/index\\.(ts|tsx|js|jsx)$',
			},
		},
		{
			name: 'features-solo-importa-por-barrel-de-entities',
			comment: 'features solo importa de entities a través del index.ts raíz de cada slice.',
			severity: 'error',
			from: { path: '^src/features/' },
			to: {
				path: '^src/entities/([^/]+)/.+',
				pathNot: '^src/entities/[^/]+/index\\.(ts|tsx|js|jsx)$',
			},
		},
		{
			name: 'public-api-shared-segments',
			comment:
				'Las capas superiores deben importar de shared únicamente a través del index.ts de cada segmento (ej. #shared/ui, #shared/api, #shared/auth).',
			severity: 'error',
			from: { path: '^src/(app|pages|features|entities)/' },
			to: {
				path: '^src/shared/[^/]+/.+',
				pathNot: '^src/shared/[^/]+/index\\.(ts|tsx|js|jsx)$',
			},
		},

		// ==========================================
		// HIGIENE GENERAL
		// ==========================================
		{
			name: 'no-circular',
			comment: 'No se permiten dependencias circulares.',
			severity: 'error',
			from: {},
			to: { circular: true },
		},
	],
};
