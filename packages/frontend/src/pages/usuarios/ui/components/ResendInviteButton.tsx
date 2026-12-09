import { useMutation } from '@tanstack/react-query';
import { GenericButton } from '#shared/ui';
import { sendUserInvite } from '../../api/users';

interface ResendInviteButtonProps {
	email: string;
	onSent: (email: string) => void;
	onError: (message: string) => void;
}

export function ResendInviteButton({ email, onSent, onError }: ResendInviteButtonProps) {
	const mutation = useMutation({
		mutationFn: () => sendUserInvite(email),
		onSuccess: () => onSent(email),
		onError: () => onError('No se pudo reenviar el enlace. Intentá de nuevo en unos momentos.'),
	});

	return (
		<GenericButton
			tamano="chico"
			variante="neutro"
			cargando={mutation.isPending}
			textoCargando="Enviando…"
			onClick={() => mutation.mutate()}
		>
			Reenviar enlace
		</GenericButton>
	);
}