import { type CSSObject, createTheme, type ThemeOptions } from '@mui/material/styles';

type AlertToneKey = 'info' | 'success' | 'warning' | 'error';

interface AlertToneStyle {
	bg: string;
	color: string;
	border: string;
	icon: string;
}

interface ToggleToneStyle {
	bg: string;
	color: string;
	border: string;
	hoverBg: string;
	selectedBg: string;
	selectedColor: string;
	selectedHoverBg: string;
}

function createToggleButtonOverrides(tones: ToggleToneStyle) {
	return {
		MuiToggleButtonGroup: {
			styleOverrides: {
				root: {
					borderRadius: 7,
					'@media (max-width: 599.95px)': {
						flexWrap: 'wrap',
						gap: 6,
						'& .MuiToggleButtonGroup-grouped': {
							marginLeft: '0 !important',
							borderLeft: `1px solid ${tones.border} !important`,
							borderRadius: '7px !important',
						},
						'& .MuiToggleButtonGroup-grouped.Mui-selected': {
							borderColor: `${tones.selectedBg} !important`,
						},
					},
				},
			},
		},
		MuiToggleButton: {
			styleOverrides: {
				root: {
					textTransform: 'none' as const,
					fontWeight: 600,
					fontSize: '0.8125rem',
					lineHeight: 1.3,
					minHeight: 32,
					padding: '5px 12px',
					whiteSpace: 'nowrap' as const,
					color: tones.color,
					backgroundColor: tones.bg,
					borderColor: tones.border,
					'&:hover': {
						backgroundColor: tones.hoverBg,
					},
					'&.Mui-selected': {
						backgroundColor: tones.selectedBg,
						color: tones.selectedColor,
						borderColor: tones.selectedBg,
						'&:hover': {
							backgroundColor: tones.selectedHoverBg,
						},
					},
				},
			},
		},
	};
}

function createAlertStyleOverrides(tones: Record<AlertToneKey, AlertToneStyle>) {
	return {
		root: {
			borderRadius: 8,
			alignItems: 'center',
			'& .MuiAlert-action': {
				paddingTop: 0,
				alignItems: 'center',
				flexShrink: 0,
				'& .MuiButton-root': { whiteSpace: 'nowrap' },
			},
		},
		standard: ({
			ownerState,
		}: {
			ownerState: { color?: string | undefined; severity?: string | undefined };
		}): CSSObject => {
			const toneKey = ownerState.color ?? ownerState.severity ?? 'success';
			const tone = tones[toneKey as AlertToneKey];
			if (!tone) {
				return {};
			}
			return {
				backgroundColor: tone.bg,
				color: tone.color,
				border: `1px solid ${tone.border}`,
				'& .MuiAlert-icon': { color: tone.icon },
			};
		},
	};
}

const sharedOptions: ThemeOptions = {
	shape: { borderRadius: 8 },
	typography: {
		fontFamily: '"Inter", "Segoe UI", Roboto, sans-serif',
		fontSize: 14,
		h1: { fontSize: '1.75rem', fontWeight: 700, letterSpacing: '-0.02em' },
		h4: { fontSize: '1.625rem', fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.25 },
		h5: { fontSize: '1.3125rem', fontWeight: 700, letterSpacing: '-0.015em' },
		h6: { fontSize: '1.0625rem', fontWeight: 700 },
		subtitle1: { fontWeight: 600 },
		button: { textTransform: 'none', fontWeight: 600 },
	},
	components: {
		MuiCssBaseline: {
			styleOverrides: {
				'@media (prefers-reduced-motion: reduce)': {
					'*, *::before, *::after': {
						animationDuration: '0.01ms !important',
						animationIterationCount: '1 !important',
						transitionDuration: '0.01ms !important',
						scrollBehavior: 'auto !important',
					},
				},
			},
		},
		MuiPaper: {
			defaultProps: { elevation: 0 },
			styleOverrides: {
				root: { backgroundImage: 'none' },
				outlined: { borderRadius: 10 },
			},
		},
		MuiButton: {
			defaultProps: { disableElevation: true },
			styleOverrides: {
				root: { borderRadius: 7, minHeight: 36, paddingInline: 14 },
				sizeSmall: {
					minHeight: 32,
					paddingInline: 10,
					fontSize: '0.8125rem',
					'@media (max-width: 599.95px)': {
						minHeight: 36,
					},
				},
			},
		},
		MuiTextField: { defaultProps: { variant: 'outlined', size: 'small' } },
		MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 7 } } },
		MuiTab: {
			styleOverrides: {
				root: { textTransform: 'none', fontWeight: 600, minHeight: 44 },
			},
		},
		MuiDialog: {
			defaultProps: { fullWidth: true },
			styleOverrides: { paper: { borderRadius: 12 } },
		},
		MuiDialogTitle: {
			styleOverrides: { root: { fontSize: '1.2rem', fontWeight: 700, padding: '20px 24px' } },
		},
		MuiDialogActions: {
			styleOverrides: { root: { padding: '14px 24px', gap: 8 } },
		},
		MuiTablePagination: {
			defaultProps: {
				getItemAriaLabel: (type) =>
					({
						first: 'Primera página',
						previous: 'Página anterior',
						next: 'Página siguiente',
						last: 'Última página',
					})[type],
			},
			styleOverrides: {
				toolbar: {
					'@media (max-width: 599.95px)': {
						flexWrap: 'wrap',
						justifyContent: 'space-between',
						paddingInline: 8,
						paddingBlock: 6,
						minHeight: 44,
						rowGap: 4,
					},
				},
				spacer: {
					'@media (max-width: 599.95px)': {
						display: 'none',
					},
				},
				selectLabel: {
					'@media (max-width: 599.95px)': {
						fontSize: '0.78rem',
					},
				},
				displayedRows: {
					'@media (max-width: 599.95px)': {
						marginLeft: 'auto',
						fontSize: '0.78rem',
					},
				},
				actions: {
					'@media (max-width: 599.95px)': {
						marginLeft: 4,
						'& .MuiIconButton-root': {
							minWidth: 36,
							minHeight: 36,
						},
					},
				},
			},
		},
		MuiChip: {
			styleOverrides: {
				root: { fontWeight: 600, borderRadius: 6, whiteSpace: 'nowrap' },
			},
		},
	},
};

export const lightTheme = createTheme({
	...sharedOptions,
	palette: {
		mode: 'light',
		primary: { main: '#2563EB', light: '#EFF6FF', dark: '#1D4ED8', contrastText: '#FFFFFF' },
		secondary: { main: '#475569', contrastText: '#FFFFFF' },
		background: { default: '#F8FAFC', paper: '#FFFFFF' },
		text: { primary: '#0F172A', secondary: '#64748B' },
		divider: '#E2E8F0',
		error: { main: '#DC2626', light: '#FEF2F2', dark: '#991B1B' },
		warning: { main: '#B45309', light: '#FFFBEB', dark: '#92400E' },
		success: { main: '#15803D', light: '#ECFDF5', dark: '#065F46' },
		info: { main: '#0284C7', light: '#F0F9FF', dark: '#075985' },
	},
	components: {
		...sharedOptions.components,
		MuiTableCell: {
			styleOverrides: {
				head: {
					backgroundColor: '#F8FAFC',
					color: '#475569',
					fontWeight: 700,
					fontSize: '0.75rem',
					letterSpacing: '0.02em',
					whiteSpace: 'nowrap',
				},
				root: { borderColor: '#E2E8F0' },
				sizeSmall: { padding: '10px 14px' },
				sizeMedium: { padding: '14px 16px' },
				alignRight: { fontVariantNumeric: 'tabular-nums' },
			},
		},
		MuiTableRow: {
			styleOverrides: {
				root: {
					'tbody &:hover': { backgroundColor: '#F8FAFC' },
				},
			},
		},
		MuiChip: {
			styleOverrides: {
				root: { fontWeight: 600, borderRadius: 6, whiteSpace: 'nowrap' },
				filled: ({ ownerState }) => {
					if (ownerState.color === 'success') {
						return {
							backgroundColor: '#ECFDF5',
							color: '#065F46',
							border: '1px solid #A7F3D0',
						};
					}
					if (ownerState.color === 'warning') {
						return {
							backgroundColor: '#FFFBEB',
							color: '#92400E',
							border: '1px solid #FDE68A',
						};
					}
					if (ownerState.color === 'error') {
						return {
							backgroundColor: '#FEF2F2',
							color: '#991B1B',
							border: '1px solid #FECACA',
						};
					}
					if (ownerState.color === 'info') {
						return {
							backgroundColor: '#EFF6FF',
							color: '#1E40AF',
							border: '1px solid #BFDBFE',
						};
					}
					if (ownerState.color === 'default') {
						return {
							backgroundColor: '#F1F5F9',
							color: '#334155',
							border: '1px solid #E2E8F0',
						};
					}
					return {};
				},
			},
		},
		MuiAlert: {
			styleOverrides: createAlertStyleOverrides({
				info: { bg: '#F0F9FF', color: '#075985', border: '#BAE6FD', icon: '#0284C7' },
				success: { bg: '#ECFDF5', color: '#065F46', border: '#A7F3D0', icon: '#15803D' },
				warning: { bg: '#FFFBEB', color: '#92400E', border: '#FDE68A', icon: '#B45309' },
				error: { bg: '#FEF2F2', color: '#991B1B', border: '#FECACA', icon: '#DC2626' },
			}),
		},
		MuiTooltip: {
			styleOverrides: {
				tooltip: {
					backgroundColor: '#0F172A',
					color: '#F8FAFC',
					fontSize: '0.78rem',
					lineHeight: 1.45,
					padding: '8px 12px',
					borderRadius: 6,
				},
				arrow: { color: '#0F172A' },
			},
		},
		...createToggleButtonOverrides({
			bg: '#FFFFFF',
			color: '#334155',
			border: '#E2E8F0',
			hoverBg: '#F8FAFC',
			selectedBg: '#2563EB',
			selectedColor: '#FFFFFF',
			selectedHoverBg: '#1D4ED8',
		}),
	},
});

export const darkTheme = createTheme({
	...sharedOptions,
	palette: {
		mode: 'dark',
		primary: { main: '#93B4FF', light: '#1E293B', dark: '#BFDBFE', contrastText: '#0F172A' },
		secondary: { main: '#CBD5E1', contrastText: '#0F172A' },
		background: { default: '#0F172A', paper: '#182235' },
		text: { primary: '#F1F5F9', secondary: '#CBD5E1' },
		divider: '#334155',
		error: { main: '#FCA5A5', light: '#450A0A', dark: '#FEE2E2' },
		warning: { main: '#FCD34D', light: '#451A03', dark: '#FEF3C7' },
		success: { main: '#86EFAC', light: '#052E16', dark: '#DCFCE7' },
		info: { main: '#7DD3FC', light: '#082F49', dark: '#E0F2FE' },
	},
	components: {
		...sharedOptions.components,
		MuiTableCell: {
			styleOverrides: {
				head: {
					backgroundColor: '#1E293B',
					color: '#CBD5E1',
					fontWeight: 700,
					fontSize: '0.75rem',
					letterSpacing: '0.02em',
					whiteSpace: 'nowrap',
				},
				root: { borderColor: '#334155' },
				sizeSmall: { padding: '10px 14px' },
				sizeMedium: { padding: '14px 16px' },
				alignRight: { fontVariantNumeric: 'tabular-nums' },
			},
		},
		MuiTableRow: {
			styleOverrides: {
				root: {
					'tbody &:hover': { backgroundColor: 'rgba(148, 163, 184, 0.08)' },
				},
			},
		},
		MuiChip: {
			styleOverrides: {
				root: { fontWeight: 600, borderRadius: 6, whiteSpace: 'nowrap' },
				filled: ({ ownerState }) => {
					if (ownerState.color === 'success') {
						return {
							backgroundColor: 'rgba(22, 163, 74, 0.2)',
							color: '#86EFAC',
							border: '1px solid rgba(134, 239, 172, 0.35)',
						};
					}
					if (ownerState.color === 'warning') {
						return {
							backgroundColor: 'rgba(217, 119, 6, 0.22)',
							color: '#FCD34D',
							border: '1px solid rgba(252, 211, 77, 0.35)',
						};
					}
					if (ownerState.color === 'error') {
						return {
							backgroundColor: 'rgba(220, 38, 38, 0.22)',
							color: '#FCA5A5',
							border: '1px solid rgba(252, 165, 165, 0.35)',
						};
					}
					if (ownerState.color === 'info') {
						return {
							backgroundColor: 'rgba(37, 99, 235, 0.22)',
							color: '#93C5FD',
							border: '1px solid rgba(147, 197, 253, 0.35)',
						};
					}
					if (ownerState.color === 'default') {
						return {
							backgroundColor: 'rgba(148, 163, 184, 0.16)',
							color: '#E2E8F0',
							border: '1px solid rgba(148, 163, 184, 0.3)',
						};
					}
					return {};
				},
			},
		},
		MuiAlert: {
			styleOverrides: createAlertStyleOverrides({
				info: {
					bg: 'rgba(2, 132, 199, 0.16)',
					color: '#E0F2FE',
					border: 'rgba(125, 211, 252, 0.35)',
					icon: '#7DD3FC',
				},
				success: {
					bg: 'rgba(22, 163, 74, 0.18)',
					color: '#DCFCE7',
					border: 'rgba(134, 239, 172, 0.35)',
					icon: '#86EFAC',
				},
				warning: {
					bg: 'rgba(217, 119, 6, 0.2)',
					color: '#FEF3C7',
					border: 'rgba(252, 211, 77, 0.35)',
					icon: '#FCD34D',
				},
				error: {
					bg: 'rgba(220, 38, 38, 0.2)',
					color: '#FEE2E2',
					border: 'rgba(252, 165, 165, 0.35)',
					icon: '#FCA5A5',
				},
			}),
		},
		MuiTooltip: {
			styleOverrides: {
				tooltip: {
					backgroundColor: '#E2E8F0',
					color: '#0F172A',
					fontSize: '0.78rem',
					lineHeight: 1.45,
					padding: '8px 12px',
					borderRadius: 6,
				},
				arrow: { color: '#E2E8F0' },
			},
		},
		...createToggleButtonOverrides({
			bg: '#182235',
			color: '#CBD5E1',
			border: '#334155',
			hoverBg: 'rgba(148, 163, 184, 0.12)',
			selectedBg: '#93B4FF',
			selectedColor: '#0F172A',
			selectedHoverBg: '#BFDBFE',
		}),
	},
});
