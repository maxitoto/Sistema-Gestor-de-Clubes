import { createHumanRequestClient } from '#shared/api';
import { esUuidCobranza } from '#shared/types/cobranza';
import {
	parseEstadoAnulacionPago,
	parseResultadoAnulacionPago,
	validarMotivoAnulacionPago,
} from '../model/anulacionPago';
export async function getEstadoAnulacionPago(id: string, actorId: string, signal?: AbortSignal) {
	if (!esUuidCobranza(id)) {
		throw new Error('La identificación del cobro no es válida.');
	}
	const client = await createHumanRequestClient(actorId, signal);
	const pagoQuery = client
		.from('pagos')
		.select('id,estado,fecha_pago,motivo_anulacion,anulado_por,anulado_at')
		.eq('id', id);
	const originalQuery = client
		.from('comprobantes')
		.select('estado_fiscal,cae')
		.eq('pago_id', id)
		.eq('tipo', 'factura');
	const fechaQuery = client.rpc('fecha_actual_club');
	const [pago, original, fecha] = await Promise.all([
		(signal ? pagoQuery.abortSignal(signal) : pagoQuery).maybeSingle(),
		(signal ? originalQuery.abortSignal(signal) : originalQuery).maybeSingle(),
		signal ? fechaQuery.abortSignal(signal) : fechaQuery,
	]);
	if (pago.error || original.error || fecha.error) {
		throw new Error('No se pudo consultar el permiso de anulación.');
	}
	if (!pago.data || !original.data) {
		return null;
	}
	return parseEstadoAnulacionPago(pago.data, original.data, fecha.data, id);
}
export async function anularPago(
	id: string,
	motivo: string,
	actorId: string,
	signal?: AbortSignal,
) {
	if (!esUuidCobranza(id)) {
		throw new Error('La identificación del cobro no es válida.');
	}
	const client = await createHumanRequestClient(actorId, signal);
	const query = client.rpc('anular_pago', {
		p_pago_id: id,
		p_motivo: validarMotivoAnulacionPago(motivo),
	});
	const { data, error, status } = await (signal ? query.abortSignal(signal) : query);
	if (error) {
		throw Object.assign(
			new Error(
				'No se pudo anular el cobro. Consultá su estado y revisá fecha, permisos y estado fiscal.',
			),
			{ status, code: error.code },
		);
	}
	return parseResultadoAnulacionPago(data);
}
