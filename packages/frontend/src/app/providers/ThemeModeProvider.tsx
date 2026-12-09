// src/app/providers/ThemeModeProvider.tsx

import { CssBaseline, ThemeProvider } from '@mui/material';
import { type ReactNode, useEffect, useMemo, useState } from 'react';
import { darkTheme, lightTheme } from '#app/styles/theme';
import { ThemeModeContext } from '#shared/config';

export const ThemeModeProvider = ({ children }: { children: ReactNode }) => {
	const [mode, setMode] = useState<'light' | 'dark'>(() => {
		const savedMode = localStorage.getItem('themeMode');
		return savedMode === 'light' || savedMode === 'dark' ? savedMode : 'light';
	});

	useEffect(() => {
		localStorage.setItem('themeMode', mode);
	}, [mode]);

	const colorMode = useMemo(
		() => ({
			toggleColorMode: () => {
				setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
			},
			mode,
		}),
		[mode],
	);

	const theme = useMemo(() => (mode === 'light' ? lightTheme : darkTheme), [mode]);

	return (
		<ThemeModeContext.Provider value={colorMode}>
			<ThemeProvider theme={theme}>
				<CssBaseline />
				{children}
			</ThemeProvider>
		</ThemeModeContext.Provider>
	);
};
