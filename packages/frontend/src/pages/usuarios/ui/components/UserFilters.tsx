import { Constants } from '#shared/api';
import { GenericSearchInput, GenericSelectFilter, GenericStack } from '#shared/ui';

const ROLE_OPTIONS = Constants.public.Enums.rol_usuario.map((r) => ({
	value: r,
	label: r === 'admin' ? 'Administrador' : 'Responsable',
}));

const STATUS_OPTIONS = Constants.public.Enums.estado_basico.map((e) => ({
	value: e,
	label: e === 'activo' ? 'Activo' : 'Inactivo',
}));

export interface UsersFiltersProps {
	busqueda: string;
	onBusquedaChange: (valor: string) => void;
	filtroRol: string;
	onFiltroRolChange: (valor: string) => void;
	filtroEstado: string;
	onFiltroEstadoChange: (valor: string) => void;
}

export function UsersFilters({
	busqueda,
	onBusquedaChange,
	filtroRol,
	onFiltroRolChange,
	filtroEstado,
	onFiltroEstadoChange,
}: UsersFiltersProps) {
	return (
		<GenericStack direccion="horizontal" espacio="medio" alinear="centro" envolver>
			<GenericSearchInput
				valor={busqueda}
				alCambiar={onBusquedaChange}
				placeholder="Buscar por nombre, apellido o correo…"
			/>
			<GenericSelectFilter
				etiqueta="Rol"
				valor={filtroRol}
				alCambiar={onFiltroRolChange}
				opciones={ROLE_OPTIONS}
			/>
			<GenericSelectFilter
				etiqueta="Estado"
				valor={filtroEstado}
				alCambiar={onFiltroEstadoChange}
				opciones={STATUS_OPTIONS}
			/>
		</GenericStack>
	);
}