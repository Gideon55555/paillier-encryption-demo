"use client";

import * as React from "react";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { CssBaseline } from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "dark",
    background: {
      paper: "hsl(var(--card))",
    },
    divider: "hsl(var(--border))",
    success: {
      main: "#22c55e",
      dark: "#16a34a",
      light: "#4ade80",
      contrastText: "#ffffff",
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        containedSuccess: {
          color: "#ffffff",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: "hsl(var(--card))",
          backgroundImage: "none",
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: "hsl(var(--card))",
          backgroundImage: "none",
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundColor: "hsl(var(--card))",
          backgroundImage: "none",
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "hsl(var(--border))",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "hsl(var(--border))",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: theme.palette.success.main,
          },
        }),
      },
    },
    MuiSelect: {
      styleOverrides: {
        select: {
          backgroundColor: "transparent",
        },
      },
    },
  },
  typography: {
    fontFamily:
      '"Segoe UI Semibold", "Segoe UI", system-ui, -apple-system, "Segoe UI Variable", "Helvetica Neue", Arial, sans-serif',
    fontWeightRegular: 600,
    fontWeightMedium: 600,
    fontWeightBold: 600,
    button: {
      fontWeight: 600,
      textTransform: "none",
    },
  },
  shape: {
    borderRadius: 12,
  },
});

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AppRouterCacheProvider options={{ enableCssLayer: true }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
