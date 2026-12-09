import type { Session, User } from '@supabase/supabase-js';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { type ReactNode, useEffect, useState } from 'react';
import { supabase } from '#shared/api';
import { AuthContext } from '#shared/auth';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
	const queryClient = useQueryClient();
	const [session, setSession] = useState<Session | null>(null);
	const [user, setUser] = useState<User | null>(null);
	const [isAuthReady, setIsAuthReady] = useState(false);

	useEffect(() => {
		const {
			data: { subscription },
		} = supabase.auth.onAuthStateChange((_event, nextSession) => {
			setSession(nextSession);
			setUser(nextSession?.user ?? null);
			setIsAuthReady(true);

			if (!nextSession) {
				queryClient.clear();
			}
		});

		return () => {
			subscription.unsubscribe();
		};
	}, [queryClient]);

	const profileQuery = useQuery({
		queryKey: ['my-profile', user?.id],
		enabled: Boolean(user?.id),
		queryFn: async () => {
			if (!user?.id) {
				return null;
			}
			const { data, error } = await supabase
				.from('usuarios')
				.select('*')
				.eq('auth_user_id', user.id)
				.maybeSingle();

			if (error) {
				throw error;
			}
			return data;
		},
	});

	// Si hay sesión en Auth pero RLS no devuelve perfil (usuario inactivo/dado de baja), cerramos sesión
	useEffect(() => {
		if (isAuthReady && user && profileQuery.isSuccess && profileQuery.data === null) {
			void supabase.auth.signOut();
		}
	}, [isAuthReady, user, profileQuery.isSuccess, profileQuery.data]);

	const isLoading = !isAuthReady || (Boolean(user) && profileQuery.isPending);

	return (
		<AuthContext.Provider
			value={{
				session,
				user,
				perfil: profileQuery.data ?? null,
				isLoading,
			}}
		>
			{children}
		</AuthContext.Provider>
	);
};
