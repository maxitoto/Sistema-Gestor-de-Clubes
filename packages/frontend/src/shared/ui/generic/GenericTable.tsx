import {
	CircularProgress,
	Paper,
	Stack,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TablePagination,
	TableRow,
	TableSortLabel,
	Typography,
} from '@mui/material';
import {
	type ColumnDef,
	flexRender,
	getCoreRowModel,
	getFilteredRowModel,
	getPaginationRowModel,
	getSortedRowModel,
	type PaginationState,
	type SortingState,
	useReactTable,
} from '@tanstack/react-table';
import { type ReactNode, useMemo, useState } from 'react';

export interface GenericTableColumn<T> {
	id: string;
	header: ReactNode;
	width?: string;
	align?: 'left' | 'right' | 'center';
	/** Valor plano usado para ordenar y filtrar por búsqueda en modo cliente */
	accessor?: (row: T) => string | number;
	sortable?: boolean;
	render: (row: T) => ReactNode;
}

export interface GenericTableProps<T> {
	ariaLabel: string;
	columns: readonly GenericTableColumn<T>[];
	rows: readonly T[];
	getRowKey: (row: T) => string;
	loading?: boolean;
	emptyMessage?: string;
	/** Búsqueda global en modo cliente (reemplaza el useMemo de texto) */
	globalFilter?: string;
	/** Activa paginación. Si se pasa `totalRows`, opera en modo servidor */
	paginado?: boolean;
	pageSize?: number;
	/** Solo para modo servidor (TanStack Query con .range()) */
	totalRows?: number;
	page?: number;
	onPageChange?: (nextPage: number, nextPageSize: number) => void;
}

export function GenericTable<T>({
	ariaLabel,
	columns,
	rows,
	getRowKey,
	loading = false,
	emptyMessage = 'No hay registros para mostrar.',
	globalFilter = '',
	paginado = false,
	pageSize = 10,
	totalRows,
	page,
	onPageChange,
}: GenericTableProps<T>) {
	const isManualPagination = totalRows !== undefined && onPageChange !== undefined;

	const [sorting, setSorting] = useState<SortingState>([]);
	const [internalPagination, setInternalPagination] = useState<PaginationState>({
		pageIndex: 0,
		pageSize,
	});

	const pagination: PaginationState = isManualPagination
		? { pageIndex: page ?? 0, pageSize }
		: internalPagination;

	const columnMap = useMemo(() => new Map(columns.map((c) => [c.id, c])), [columns]);

	const columnDefs = useMemo<ColumnDef<T>[]>(
		() =>
			columns.map((col) => ({
				id: col.id,
				...(col.accessor ? { accessorFn: col.accessor } : {}),
				enableSorting: Boolean(col.sortable && col.accessor),
				enableGlobalFilter: Boolean(col.accessor),
				header: () => col.header,
				cell: (info) => col.render(info.row.original),
			})),
		[columns],
	);

	const table = useReactTable({
		data: rows as T[],
		columns: columnDefs,
		getRowId: getRowKey,
		state: {
			sorting,
			globalFilter,
			...(paginado ? { pagination } : {}),
		},
		onSortingChange: setSorting,
		...(paginado && !isManualPagination ? { onPaginationChange: setInternalPagination } : {}),
		manualPagination: isManualPagination,
		...(isManualPagination ? { rowCount: totalRows } : {}),
		getCoreRowModel: getCoreRowModel(),
		getSortedRowModel: getSortedRowModel(),
		getFilteredRowModel: getFilteredRowModel(),
		...(paginado && !isManualPagination ? { getPaginationRowModel: getPaginationRowModel() } : {}),
	});

	const visibleRows = table.getRowModel().rows;
	const totalCount = isManualPagination ? totalRows : table.getFilteredRowModel().rows.length;

	const handlePageChange = (_event: unknown, nextPage: number) => {
		if (isManualPagination) {
			onPageChange(nextPage, pagination.pageSize);
		} else {
			table.setPageIndex(nextPage);
		}
	};

	const handleRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		const nextSize = Number.parseInt(event.target.value, 10);
		if (isManualPagination) {
			onPageChange(0, nextSize);
		} else {
			setInternalPagination({ pageIndex: 0, pageSize: nextSize });
		}
	};

	return (
		<TableContainer component={Paper} variant="outlined">
			<Table size="small" aria-label={ariaLabel} sx={{ tableLayout: 'fixed', width: '100%' }}>
				<TableHead>
					{table.getHeaderGroups().map((headerGroup) => (
						<TableRow key={headerGroup.id}>
							{headerGroup.headers.map((header) => {
								const col = columnMap.get(header.column.id);
								const canSort = header.column.getCanSort();
								const sortDir = header.column.getIsSorted();

								return (
									<TableCell
										key={header.id}
										align={col?.align}
										sx={col?.width ? { width: col.width } : undefined}
									>
										{canSort ? (
											<TableSortLabel
												active={Boolean(sortDir)}
												direction={sortDir === 'desc' ? 'desc' : 'asc'}
												onClick={header.column.getToggleSortingHandler()}
											>
												{flexRender(header.column.columnDef.header, header.getContext())}
											</TableSortLabel>
										) : (
											flexRender(header.column.columnDef.header, header.getContext())
										)}
									</TableCell>
								);
							})}
						</TableRow>
					))}
				</TableHead>

				<TableBody>
					{loading ? (
						<TableRow>
							<TableCell colSpan={columns.length} sx={{ py: 4 }}>
								<Stack
									direction="row"
									spacing={1.5}
									sx={{ justifyContent: 'center', alignItems: 'center' }}
								>
									<CircularProgress size={20} />
									<Typography variant="body2" color="text.secondary">
										Cargando…
									</Typography>
								</Stack>
							</TableCell>
						</TableRow>
					) : visibleRows.length === 0 ? (
						<TableRow>
							<TableCell colSpan={columns.length} sx={{ py: 4, textAlign: 'center' }}>
								<Typography variant="body2" color="text.secondary">
									{emptyMessage}
								</Typography>
							</TableCell>
						</TableRow>
					) : (
						visibleRows.map((row) => (
							<TableRow key={row.id}>
								{row.getVisibleCells().map((cell) => {
									const col = columnMap.get(cell.column.id);
									return (
										<TableCell
											key={cell.id}
											align={col?.align}
											sx={{
												overflow: 'hidden',
												textOverflow: 'ellipsis',
												whiteSpace: 'nowrap',
											}}
										>
											{flexRender(cell.column.columnDef.cell, cell.getContext())}
										</TableCell>
									);
								})}
							</TableRow>
						))
					)}
				</TableBody>
			</Table>

			{paginado && (
				<TablePagination
					component="div"
					count={totalCount}
					page={pagination.pageIndex}
					rowsPerPage={pagination.pageSize}
					rowsPerPageOptions={[10, 25, 50]}
					onPageChange={handlePageChange}
					onRowsPerPageChange={handleRowsPerPageChange}
					labelRowsPerPage="Filas por página:"
					labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
				/>
			)}
		</TableContainer>
	);
}