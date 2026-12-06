import {
	Box,
	CircularProgress,
	LinearProgress,
	Stack,
	type SxProps,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TablePagination,
	TableRow,
	TableSortLabel,
	type Theme,
	Typography,
} from '@mui/material';
import type { ReactNode } from 'react';

export interface DataTableColumn<T, SortField extends string = string> {
	id: string;
	header: ReactNode;
	sortBy?: SortField;
	align?: 'left' | 'right' | 'center';
	headerSx?: SxProps<Theme>;
	cellSx?: SxProps<Theme>;
	getCellSx?: (row: T) => SxProps<Theme>;
	stopPropagation?: boolean;
	render: (row: T) => ReactNode;
}

export interface DataTableSort<SortField extends string> {
	field: SortField;
	direction: 'asc' | 'desc';
	onSort: (field: SortField) => void;
}

export interface DataTablePagination {
	total: number;
	page: number; // Base 0 (estándar de MUI TablePagination)
	rowsPerPage: number;
	rowsPerPageOptions?: readonly number[];
	onPageChange: (page: number) => void;
	onRowsPerPageChange: (rowsPerPage: number) => void;
	labelRowsPerPage?: string;
}

export interface DataTableProps<T, SortField extends string = string> {
	ariaLabel: string;
	columns: readonly DataTableColumn<T, SortField>[];
	rows: readonly T[];
	getRowKey: (row: T) => string;
	loading?: boolean;
	loadingLabel?: string;
	fetching?: boolean;
	emptyState?: ReactNode;
	sort?: DataTableSort<SortField>;
	pagination?: DataTablePagination;
	onRowClick?: (row: T) => void;
	isRowSelected?: (row: T) => boolean;
	minWidth?: number;
	getRowSx?: (row: T) => SxProps<Theme>;
}

/** Tabla paginada y ordenable reutilizable con estados de carga y vacío integrados. */
export function DataTable<T, SortField extends string = string>({
	ariaLabel,
	columns,
	rows,
	getRowKey,
	loading = false,
	loadingLabel = 'Cargando datos…',
	fetching = false,
	emptyState,
	sort,
	pagination,
	onRowClick,
	isRowSelected,
	minWidth,
	getRowSx,
}: DataTableProps<T, SortField>) {
	const safePage = pagination
		? Math.min(
				pagination.page,
				Math.max(0, Math.ceil(pagination.total / pagination.rowsPerPage) - 1),
			)
		: 0;

	return (
		<>
			<Box sx={{ position: 'relative' }}>
				{fetching && (
					<LinearProgress
						aria-label={`Actualizando ${ariaLabel.toLowerCase()}`}
						sx={{
							position: 'absolute',
							top: 0,
							left: 0,
							right: 0,
							zIndex: 1,
							borderRadius: '6px 6px 0 0',
						}}
					/>
				)}
				<TableContainer sx={{ border: 1, borderColor: 'divider', borderRadius: 1.5 }}>
					<Table size="small" aria-label={ariaLabel} sx={minWidth ? { minWidth } : undefined}>
						<TableHead>
							<TableRow>
								{columns.map((col) => (
									<TableCell key={col.id} align={col.align} sx={col.headerSx}>
										{col.sortBy && sort ? (
											<TableSortLabel
												active={sort.field === col.sortBy}
												direction={sort.field === col.sortBy ? sort.direction : 'asc'}
												onClick={() => sort.onSort(col.sortBy as SortField)}
											>
												{col.header}
											</TableSortLabel>
										) : (
											col.header
										)}
									</TableCell>
								))}
							</TableRow>
						</TableHead>
						<TableBody>
							{loading ? (
								<TableRow>
									<TableCell colSpan={columns.length} sx={{ py: 5 }}>
										<Stack
											direction="row"
											spacing={1.5}
											role="status"
											sx={{ justifyContent: 'center', alignItems: 'center' }}
										>
											<CircularProgress size={20} />
											<Typography variant="body2" color="text.secondary">
												{loadingLabel}
											</Typography>
										</Stack>
									</TableCell>
								</TableRow>
							) : rows.length === 0 ? (
								<TableRow>
									<TableCell colSpan={columns.length} sx={{ borderBottom: 0 }}>
										{emptyState}
									</TableCell>
								</TableRow>
							) : (
								rows.map((row) => (
									<TableRow
										key={getRowKey(row)}
										hover={Boolean(onRowClick)}
										selected={isRowSelected?.(row) ?? false}
										onClick={onRowClick ? () => onRowClick(row) : undefined}
										sx={{
											...(onRowClick ? { cursor: 'pointer' } : {}),
											...(getRowSx ? getRowSx(row) : {}),
										}}
									>
										{columns.map((col) => (
											<TableCell
												key={col.id}
												align={col.align}
												sx={col.getCellSx ? col.getCellSx(row) : col.cellSx}
												onClick={col.stopPropagation ? (e) => e.stopPropagation() : undefined}
											>
												{col.render(row)}
											</TableCell>
										))}
									</TableRow>
								))
							)}
						</TableBody>
					</Table>
				</TableContainer>
			</Box>
			{pagination && (
				<TablePagination
					component="div"
					count={pagination.total}
					page={safePage}
					rowsPerPage={pagination.rowsPerPage}
					rowsPerPageOptions={pagination.rowsPerPageOptions ?? [20, 50, 100]}
					onPageChange={(_, nextPage) => pagination.onPageChange(nextPage)}
					onRowsPerPageChange={(e) => pagination.onRowsPerPageChange(Number(e.target.value))}
					labelRowsPerPage={pagination.labelRowsPerPage ?? 'Filas por página'}
					labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
				/>
			)}
		</>
	);
}
