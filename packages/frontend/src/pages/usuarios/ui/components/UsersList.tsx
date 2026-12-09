import type { ReactNode } from 'react';
import type { Tables } from '#shared/api';
import { GenericBadge, GenericTable, type GenericTableColumn } from '#shared/ui';

type Usuario = Tables<'usuarios'>;

export interface UsersListProps {
	usuarios: readonly Usuario[];
	busqueda?: string;
	loading?: boolean;
	renderActions: (usuario: Usuario) => ReactNode;
}

export function UsersList({
	usuarios,
	busqueda = '',
	loading = false,
	renderActions,
}: UsersListProps) {
	const columns: readonly GenericTableColumn<Usuario>[] = [
		{
            id: 'nombre',
            header: 'Usuario',
            width: '36%',
            sortable: true,
            accessor: (u) => `${u.apellido ?? ''} ${u.nombre} ${u.email}`,
            render: (u) => (
                <div>
                    <strong>{u.apellido ? `${u.apellido}, ${u.nombre}` : u.nombre}</strong>
                    <div style={{ fontSize: '0.78rem', opacity: 0.7 }}>{u.email}</div>
                </div>
            ),
        },
		{
			id: 'rol',
			header: 'Rol',
			width: '16%',
			render: (u) => (
				<GenericBadge
					color={u.rol === 'admin' ? 'info' : 'neutro'}
					texto={u.rol === 'admin' ? 'Administrador' : 'Responsable'}
				/>
			),
		},
		{
			id: 'estado',
			header: 'Estado',
			width: '14%',
			render: (u) => (
				<GenericBadge
					color={u.estado === 'activo' ? 'exito' : 'neutro'}
					texto={u.estado === 'activo' ? 'Activo' : 'Inactivo'}
				/>
			),
		},
		{
			id: 'acciones',
			header: 'Acciones',
			width: '34%',
			align: 'right',
			render: renderActions,
		},
	];

	return (
		<GenericTable
            ariaLabel="Listado de usuarios"
            columns={columns}
            rows={usuarios}
            getRowKey={(u) => u.id}
            globalFilter={busqueda}
            paginado
            loading={loading}
            emptyMessage="Todavía no hay usuarios registrados."
        />
	);
}