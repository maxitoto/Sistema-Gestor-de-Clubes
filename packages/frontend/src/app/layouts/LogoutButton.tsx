import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '#shared/api';
import { CerrarSesionButton } from '#shared/ui';

export function LogoutButton() {
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const [loading, setLoading] = useState(false);

	const handleLogout = async () => {
		setLoading(true);
		try {
			await supabase.auth.signOut();
			queryClient.clear();
			navigate('/login', { replace: true });
		} finally {
			setLoading(false);
		}
	};

	return <CerrarSesionButton onClick={handleLogout} cargando={loading} />;
}
