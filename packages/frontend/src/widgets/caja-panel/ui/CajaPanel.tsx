import FilterListOutlinedIcon from '@mui/icons-material/FilterListOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import {
	Alert,
	Box,
	Button,
	Chip,
	Collapse,
	InputAdornment,
	MenuItem,
	Paper,
	Stack,
	TextField,
	ToggleButton,
	ToggleButtonGroup,
	Tooltip,
	Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
	type CriteriosCaja,
	claveMovimientoCaja,
	criteriosCajaIniciales,
	fechaCajaValida,
	formatearImporteCaja,
	type MovimientoCaja,
	urlOrigenCaja,
	useCaja,
	usePeriodoCajaActual,
} from '#entities/movimiento-caja';
import { useAuth } from '#entities/session';
import { useDebounce } from '#shared/lib/useDebounce';
import {
	DataTable,
	type DataTableColumn,
	DateRangePresets,
	EmptyState,
	InfoTooltip,
	KpiCard,
} from '#shared/ui';

const TIPO_PILLS = [
	{ value: 'todos', label: 'Todos' },
	{ value: 'ingreso', label: 'Ingresos' },
	{ value: 'egreso', label: 'Egresos' },
] as const;

const datetime = new Intl.DateTimeFormat('es-AR', {
	dateStyle: 'short',
	timeStyle: 'short',
	timeZone: 'America/Argentina/Buenos_Aires',
});

function date(value: string) {
	return value.slice(0, 10).split('-').reverse().join('/');
}

function fechaMovimiento(row: MovimientoCaja) {
	return row.origen === 'gasto' && !row.esReverso && row.fechaNegocio
		? date(row.fechaNegocio)
		: datetime.format(new Date(row.fecha));
}

const cajaBaseColumns: readonly DataTableColumn<MovimientoCaja, CriteriosCaja['orden']>[] = [
	{
		id: 'fecha',
		header: 'Fecha efectiva',
		sortBy: 'fecha',
		cellSx: { whiteSpace: 'nowrap' },
		render: (row) => (
			<>
				<Typography variant="body2" sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 500 }}>
					{fechaMovimiento(row)}
				</Typography>
				<Typography variant="caption" color="text.secondary">
					{row.esReverso
						? 'Fecha de anulación'
						: row.origen === 'gasto'
							? 'Fecha del gasto'
							: 'Fecha del cobro'}
				</Typography>
			</>
		),
	},
	{
		id: 'tipo',
		header: 'Tipo',
		sortBy: 'tipo',
		render: (row) => (
			<Stack direction="row" spacing={0.5} useFlexGap sx={{ flexWrap: 'wrap' }}>
				<Chip
					size="small"
					color={row.tipo === 'ingreso' ? 'success' : 'default'}
					label={row.tipo === 'ingreso' ? 'Ingreso' : 'Egreso'}
				/>
				{row.esReverso && <Chip size="small" variant="outlined" label="Anulación" />}
			</Stack>
		),
	},
	{
		id: 'concepto',
		header: 'Concepto',
		sortBy: 'concepto',
		render: (row) => row.concepto,
	},
	{
		id: 'monto',
		header: 'Importe',
		sortBy: 'monto',
		align: 'right',
		getCellSx: (row) => ({
			px: 1.25,
			whiteSpace: 'nowrap',
			fontWeight: 600,
			fontVariantNumeric: 'tabular-nums',
			color: row.tipo === 'ingreso' ? 'success.main' : 'text.primary',
		}),
		render: (row) => `${row.tipo === 'ingreso' ? '+ ' : '- '}${formatearImporteCaja(row.monto)}`,
	},
	{
		id: 'metodo',
		header: 'Medio',
		sortBy: 'metodo',
		cellSx: { whiteSpace: 'nowrap' },
		render: (row) => (row.metodo === 'efectivo' ? 'Efectivo' : 'Transferencia'),
	},
	{
		id: 'referencia',
		header: 'Referencia',
		render: (row) => row.referencia || '—',
	},
	{
		id: 'autor',
		header: 'Registrado por',
		render: (row) => (
			<Tooltip
				title={row.cargadoEn ? `Carga original: ${datetime.format(new Date(row.cargadoEn))}` : ''}
			>
				<Typography variant="body2">{row.autor}</Typography>
			</Tooltip>
		),
	},
	{
		id: 'estado',
		header: 'Estado',
		sortBy: 'estado',
		cellSx: { whiteSpace: 'nowrap' },
		render: (row) => (
			<Chip
				size="small"
				variant="outlined"
				color={row.estado === 'anulado' ? 'default' : 'success'}
				label={
					row.estado === 'anulado' ? 'Anulado' : row.estado === 'activo' ? 'Vigente' : 'Confirmado'
				}
			/>
		),
	},
	{
		id: 'detalle',
		header: 'Detalle',
		align: 'right',
		cellSx: { whiteSpace: 'nowrap' },
		render: (row) => (
			<Button size="small" variant="outlined" component={Link} to={urlOrigenCaja(row)}>
				Ver {row.origen === 'cobro' ? 'cobro' : 'gasto'}
			</Button>
		),
	},
];

const cajaColumns: readonly DataTableColumn<MovimientoCaja, CriteriosCaja['orden']>[] =
	cajaBaseColumns.map((col) => ({
		...col,
		headerSx: { px: 1.25 },
		cellSx: col.cellSx ? { px: 1.25, whiteSpace: 'nowrap' } : { px: 1.25 },
	}));

export function CajaPanel({
	periodo,
	periodoInicial,
	onRestablecerPeriodo,
	embedded = false,
}: {
	periodo?: { desde: string; hasta: string };
	periodoInicial?: { desde: string; hasta: string };
	onRestablecerPeriodo?: () => void;
	embedded?: boolean;
} = {}) {
	const { cacheScope, profileStatus } = useAuth();
	return (
		<CajaContent
			key={cacheScope}
			scope={cacheScope}
			enabled={profileStatus === 'ready'}
			periodoFijo={periodo}
			periodoInicial={periodoInicial}
			onRestablecerPeriodo={onRestablecerPeriodo}
			embedded={embedded}
		/>
	);
}

function CajaContent({
	scope,
	enabled,
	periodoFijo,
	periodoInicial,
	onRestablecerPeriodo,
	embedded,
}: {
	scope: string;
	enabled: boolean;
	periodoFijo?: { desde: string; hasta: string } | undefined;
	periodoInicial?: { desde: string; hasta: string } | undefined;
	onRestablecerPeriodo?: (() => void) | undefined;
	embedded: boolean;
}) {
	const periodo = usePeriodoCajaActual({ cacheScope: scope, enabled: enabled && !periodoFijo });
	const [criteria, setCriteria] = useState<CriteriosCaja>({
		...criteriosCajaIniciales,
		...(periodoFijo ?? periodoInicial),
	});
	const [initialized, setInitialized] = useState(Boolean(periodoFijo || periodoInicial));
	const [search, setSearch] = useState('');
	const [filtersOpen, setFiltersOpen] = useState(() =>
		Boolean(periodoInicial?.desde || periodoInicial?.hasta),
	);
	const debouncedSearch = useDebounce(search, 300);
	const desdeFijo = periodoFijo?.desde,
		hastaFijo = periodoFijo?.hasta,
		desdeInicial = periodoInicial?.desde,
		hastaInicial = periodoInicial?.hasta;

	useEffect(() => {
		if (desdeFijo !== undefined && hastaFijo !== undefined) {
			setCriteria((x) => ({ ...x, desde: desdeFijo, hasta: hastaFijo, pagina: 0 }));
			setInitialized(true);
		}
	}, [desdeFijo, hastaFijo]);

	useEffect(() => {
		if (!periodoFijo && (desdeInicial !== undefined || hastaInicial !== undefined)) {
			setCriteria((x) => ({
				...x,
				desde: desdeInicial ?? '',
				hasta: hastaInicial ?? '',
				pagina: 0,
			}));
			setInitialized(true);
		}
	}, [periodoFijo, desdeInicial, hastaInicial]);

	useEffect(() => {
		if (periodo.data && !initialized) {
			setCriteria((old) => ({ ...old, ...periodo.data }));
			setInitialized(true);
		}
	}, [periodo.data, initialized]);

	useEffect(() => {
		setCriteria((old) =>
			old.texto === debouncedSearch ? old : { ...old, texto: debouncedSearch, pagina: 0 },
		);
	}, [debouncedSearch]);

	const invalidDate =
		(criteria.desde !== '' && !fechaCajaValida(criteria.desde)) ||
		(criteria.hasta !== '' && !fechaCajaValida(criteria.hasta)) ||
		(criteria.desde !== '' && criteria.hasta !== '' && criteria.desde > criteria.hasta);

	const query = useCaja(criteria, {
		cacheScope: scope,
		enabled: enabled && initialized && !invalidDate,
	});

	useEffect(() => {
		if (query.data) {
			const last = Math.max(0, Math.ceil(query.data.total / criteria.limite) - 1);
			if (criteria.pagina > last) {
				setCriteria((old) => ({ ...old, pagina: last }));
			}
		}
	}, [query.data, criteria.limite, criteria.pagina]);

	const change = <K extends keyof CriteriosCaja>(key: K, value: CriteriosCaja[K]) =>
		setCriteria((old) => ({ ...old, [key]: value, pagina: 0 }));

	const sort = (order: CriteriosCaja['orden']) =>
		setCriteria((old) => ({
			...old,
			orden: order,
			direccion: old.orden === order && old.direccion === 'asc' ? 'desc' : 'asc',
			pagina: 0,
		}));

	const resetFilters = () => {
		setSearch('');
		if (periodoFijo) {
			setCriteria({ ...criteriosCajaIniciales, ...periodoFijo });
			return;
		}
		setCriteria({ ...criteriosCajaIniciales, ...periodo.data });
		onRestablecerPeriodo?.();
	};

	if (!periodoFijo && !initialized && periodo.isError) {
		return (
			<Alert
				severity="error"
				action={
					<Button size="small" color="inherit" onClick={() => void periodo.refetch()}>
						Reintentar
					</Button>
				}
			>
				No pudimos consultar el período del club.
			</Alert>
		);
	}

	const netoNum = query.data?.totales ? Number(query.data.totales.neto) : 0;
	const dateModified = Boolean(
		!periodoFijo &&
			(periodo.data
				? criteria.desde !== periodo.data.desde || criteria.hasta !== periodo.data.hasta
				: Boolean(periodoInicial?.desde || periodoInicial?.hasta)),
	);
	const extraFiltersCount =
		(criteria.origen !== 'todos' ? 1 : 0) +
		(criteria.metodo !== 'todos' ? 1 : 0) +
		(criteria.reversos !== 'todos' ? 1 : 0) +
		(criteria.estado !== 'todos' ? 1 : 0) +
		(dateModified ? 1 : 0);
	const hasAnyFilter =
		Boolean(search.trim()) ||
		criteria.tipo !== 'todos' ||
		extraFiltersCount > 0 ||
		Boolean(
			periodoFijo && (criteria.desde !== periodoFijo.desde || criteria.hasta !== periodoFijo.hasta),
		);

	const mainSection = (
		<Stack spacing={2.25}>
			{!embedded && (
				<Box>
					<Typography component="h2" variant="h6">
						Libro de movimientos
					</Typography>
					<Typography variant="body2" color="text.secondary">
						Ingresos, egresos y anulaciones con sus fechas efectivas.
					</Typography>
				</Box>
			)}

			<Stack
				direction={{ xs: 'column', md: 'row' }}
				spacing={1.5}
				sx={{ alignItems: { md: 'center' }, justifyContent: 'space-between' }}
			>
				<TextField
					size="small"
					label="Buscar concepto o referencia"
					placeholder="Ej. cuota, electricidad, transferencia…"
					value={search}
					onChange={(e) => setSearch(e.target.value)}
					disabled={!initialized}
					sx={{ flex: 1, minWidth: 220 }}
					slotProps={{
						htmlInput: { maxLength: 255 },
						input: {
							startAdornment: (
								<InputAdornment position="start">
									<SearchOutlinedIcon fontSize="small" color="action" />
								</InputAdornment>
							),
						},
					}}
				/>

				<Stack
					direction="row"
					spacing={0.75}
					useFlexGap
					sx={{ flexWrap: 'wrap', alignItems: 'center' }}
				>
					<ToggleButtonGroup
						exclusive
						size="small"
						disabled={!initialized}
						value={criteria.tipo}
						aria-label="Filtrar movimientos por tipo"
						onChange={(_, next: (typeof TIPO_PILLS)[number]['value'] | null) => {
							if (next !== null) {
								change('tipo', next);
							}
						}}
					>
						{TIPO_PILLS.map((pill) => (
							<ToggleButton key={pill.value} value={pill.value}>
								{pill.label}
							</ToggleButton>
						))}
					</ToggleButtonGroup>

					<Button
						size="small"
						variant={filtersOpen || extraFiltersCount > 0 ? 'outlined' : 'text'}
						startIcon={<FilterListOutlinedIcon />}
						aria-expanded={filtersOpen}
						onClick={() => setFiltersOpen((open) => !open)}
					>
						{extraFiltersCount > 0 ? `Más filtros (${extraFiltersCount})` : 'Más filtros'}
					</Button>

					{hasAnyFilter && (
						<Button size="small" color="inherit" onClick={resetFilters} disabled={!initialized}>
							Limpiar filtros
						</Button>
					)}
				</Stack>
			</Stack>

			<Collapse in={filtersOpen}>
				<Box
					sx={{
						p: 2,
						borderRadius: 1.5,
						bgcolor: 'action.hover',
						border: 1,
						borderColor: 'divider',
					}}
				>
					<Stack spacing={2}>
						<Stack
							direction={{ xs: 'column', lg: 'row' }}
							spacing={1.5}
							sx={{ alignItems: { lg: 'center' }, justifyContent: 'space-between' }}
						>
							{!periodoFijo && (
								<DateRangePresets
									label="Fecha efectiva"
									desde={criteria.desde}
									hasta={criteria.hasta}
									disabled={!initialized}
									onSelect={({ desde, hasta }) =>
										setCriteria((old) => ({ ...old, desde, hasta, pagina: 0 }))
									}
								/>
							)}
							<Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
								<TextField
									size="small"
									type="date"
									label="Desde"
									value={criteria.desde}
									onChange={(e) => change('desde', e.target.value)}
									disabled={!initialized || !!periodoFijo}
									slotProps={{ inputLabel: { shrink: true } }}
								/>
								<TextField
									size="small"
									type="date"
									label="Hasta"
									value={criteria.hasta}
									onChange={(e) => change('hasta', e.target.value)}
									disabled={!initialized || !!periodoFijo}
									slotProps={{ inputLabel: { shrink: true } }}
								/>
							</Stack>
						</Stack>

						<Box
							sx={{
								display: 'grid',
								gridTemplateColumns: {
									xs: '1fr',
									sm: 'repeat(2, minmax(0, 1fr))',
									lg: 'repeat(4, minmax(0, 1fr))',
								},
								gap: 1.5,
							}}
						>
							<TextField
								size="small"
								select
								label="Origen"
								value={criteria.origen}
								onChange={(e) => change('origen', e.target.value as CriteriosCaja['origen'])}
								disabled={!initialized}
							>
								<MenuItem value="todos">Todos</MenuItem>
								<MenuItem value="cobro">Cobro</MenuItem>
								<MenuItem value="gasto">Gasto</MenuItem>
							</TextField>
							<TextField
								size="small"
								select
								label="Medio de pago"
								value={criteria.metodo}
								onChange={(e) => change('metodo', e.target.value as CriteriosCaja['metodo'])}
								disabled={!initialized}
							>
								<MenuItem value="todos">Todos</MenuItem>
								<MenuItem value="efectivo">Efectivo</MenuItem>
								<MenuItem value="transferencia">Transferencia</MenuItem>
							</TextField>
							<TextField
								size="small"
								select
								label="Asientos"
								value={criteria.reversos}
								onChange={(e) => change('reversos', e.target.value as CriteriosCaja['reversos'])}
								disabled={!initialized}
							>
								<MenuItem value="todos">Originales y anulaciones</MenuItem>
								<MenuItem value="originales">Solo originales</MenuItem>
								<MenuItem value="reversos">Solo anulaciones</MenuItem>
							</TextField>
							<TextField
								size="small"
								select
								label="Estado de origen"
								value={criteria.estado}
								onChange={(e) => change('estado', e.target.value as CriteriosCaja['estado'])}
								disabled={!initialized}
							>
								<MenuItem value="todos">Todos</MenuItem>
								<MenuItem value="vigente">Vigente</MenuItem>
								<MenuItem value="anulado">Anulado</MenuItem>
							</TextField>
						</Box>
					</Stack>
				</Box>
			</Collapse>

			{invalidDate ? (
				<Alert severity="warning">
					Revisá el rango de fechas: la fecha inicial no puede ser posterior a la final.
				</Alert>
			) : query.isError ? (
				<Alert
					severity="error"
					action={
						<Button size="small" color="inherit" onClick={() => void query.refetch()}>
							Reintentar
						</Button>
					}
				>
					No pudimos consultar los movimientos. Volvé a intentarlo.
				</Alert>
			) : (
				<DataTable
					ariaLabel="Libro mayor de movimientos"
					minWidth={940}
					columns={cajaColumns}
					rows={query.data?.filas ?? []}
					getRowKey={claveMovimientoCaja}
					loading={!initialized || query.isPending}
					loadingLabel="Cargando movimientos…"
					fetching={query.isFetching && initialized && !query.isPending}
					sort={{
						field: criteria.orden,
						direction: criteria.direccion,
						onSort: sort,
					}}
					pagination={{
						total: query.data?.total ?? 0,
						page: criteria.pagina,
						rowsPerPage: criteria.limite,
						onPageChange: (pagina) => setCriteria((old) => ({ ...old, pagina })),
						onRowsPerPageChange: (limite) => change('limite', limite as CriteriosCaja['limite']),
					}}
					emptyState={
						<EmptyState
							title="No encontramos movimientos para estos filtros"
							description="Probá ampliando el rango de fechas o restableciendo los filtros activos."
							action={
								<Button variant="outlined" size="small" onClick={resetFilters}>
									Limpiar filtros
								</Button>
							}
						/>
					}
				/>
			)}
		</Stack>
	);

	return (
		<Stack spacing={2.5}>
			{!invalidDate && query.data?.totales && (
				<Box
					sx={{
						display: 'grid',
						gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' },
						gap: 2,
					}}
				>
					<KpiCard
						label="Resultado neto (consulta actual)"
						value={formatearImporteCaja(query.data.totales.neto)}
						caption="Incluye anulaciones y todas las páginas del filtro activo."
						tone={netoNum > 0 ? 'success' : netoNum < 0 ? 'error' : 'primary'}
						trailing={
							<InfoTooltip
								label="Cálculo del resultado neto"
								title="Suma los ingresos y resta los egresos que coinciden con estos filtros, incluidas las anulaciones según su fecha efectiva."
							/>
						}
					/>
					<KpiCard
						label="Ingresos"
						value={formatearImporteCaja(query.data.totales.ingresos)}
						caption="Cobros y anulaciones de gastos en este filtro."
						tone="success"
					/>
					<KpiCard
						label="Egresos"
						value={formatearImporteCaja(query.data.totales.egresos)}
						caption="Gastos y anulaciones de cobros en este filtro."
						tone="neutral"
					/>
				</Box>
			)}

			{embedded ? (
				mainSection
			) : (
				<Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
					{mainSection}
				</Paper>
			)}
		</Stack>
	);
}
