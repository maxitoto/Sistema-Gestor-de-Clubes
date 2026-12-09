import { Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { DATE_PRESETS, type DateRange, getDatePresetRange } from '#shared/lib/datePresets';

export interface DateRangePresetsProps {
	desde: string;
	hasta: string;
	label?: string;
	disabled?: boolean;
	onSelect: (range: DateRange) => void;
}

export function DateRangePresets({
	desde,
	hasta,
	label,
	disabled = false,
	onSelect,
}: DateRangePresetsProps) {
	const activeKey =
		DATE_PRESETS.find((preset) => {
			const range = getDatePresetRange(preset.key);
			return desde === range.desde && hasta === range.hasta;
		})?.key ?? null;

	return (
		<Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
			{label && (
				<Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
					{label}:
				</Typography>
			)}
			<ToggleButtonGroup
				exclusive
				size="small"
				disabled={disabled}
				value={activeKey}
				aria-label={label ?? 'Períodos rápidos'}
				onChange={(_, key: (typeof DATE_PRESETS)[number]['key'] | null) => {
					if (key !== null) {
						onSelect(getDatePresetRange(key));
					}
				}}
			>
				{DATE_PRESETS.map((preset) => (
					<ToggleButton key={preset.key} value={preset.key}>
						{preset.label}
					</ToggleButton>
				))}
			</ToggleButtonGroup>
		</Stack>
	);
}
