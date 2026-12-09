// src/shared/auth/AuthContext.tsx
import type { Session, User } from '@supabase/supabase-js';
import { createContext } from 'react';
import type { Tables } from '#shared/api';

export type PerfilUsuario = Tables<'usuarios'>;

export interface AuthContextType {
	session: Session | null;
	user: User | null;
	perfil: PerfilUsuario | null;
	isLoading: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
