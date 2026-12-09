import { Box, type Breakpoint, Container } from '@mui/material';
import type { ReactNode } from 'react';

export interface AppShellProps {
	sidebar?: ReactNode;
	header?: ReactNode;
	topRightAction?: ReactNode;
	centered?: boolean;
	maxWidth?: Breakpoint | false;
	children: ReactNode;
}

export function AppShell({
	sidebar,
	header,
	topRightAction,
	centered = false,
	maxWidth = 'lg',
	children,
}: AppShellProps) {
	if (sidebar) {
		return (
			<Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
				<Box
					component="aside"
					sx={{
						width: 240,
						flexShrink: 0,
						bgcolor: 'background.paper',
						borderRight: 1,
						borderColor: 'divider',
						p: 2,
						display: 'flex',
						flexDirection: 'column',
					}}
				>
					{sidebar}
				</Box>

				<Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, minWidth: 0 }}>
					{header && (
						<Box
							component="header"
							sx={{
								bgcolor: 'background.paper',
								borderBottom: 1,
								borderColor: 'divider',
								px: 3,
								py: 1.5,
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'flex-end',
								gap: 1.5,
							}}
						>
							{header}
						</Box>
					)}

					<Container component="main" maxWidth={maxWidth} sx={{ flexGrow: 1, py: 3 }}>
						{children}
					</Container>
				</Box>
			</Box>
		);
	}

	return (
		<Box
			sx={{
				position: 'relative',
				display: 'flex',
				flexDirection: 'column',
				minHeight: '100vh',
				bgcolor: 'background.default',
			}}
		>
			{header}

			{topRightAction && (
				<Box sx={{ position: 'absolute', top: 16, right: 16, zIndex: 1 }}>{topRightAction}</Box>
			)}

			{centered ? (
				<Box
					component="main"
					sx={{
						flexGrow: 1,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						p: 2,
					}}
				>
					{children}
				</Box>
			) : (
				<Container component="main" maxWidth={maxWidth} sx={{ flexGrow: 1, py: 3 }}>
					{children}
				</Container>
			)}
		</Box>
	);
}
