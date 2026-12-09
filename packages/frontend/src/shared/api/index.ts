import type { Enums } from './database';

export {
	Constants,
	type Database,
	type Enums,
	type Tables,
	type TablesInsert,
	type TablesUpdate,
} from './database';
export { supabase } from './supabaseClient';

export type RolUsuario = Enums<'rol_usuario'>;
