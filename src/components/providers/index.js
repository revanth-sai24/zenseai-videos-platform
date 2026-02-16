import React from "react";
import { ErrorBoundary } from "../error/ErrorBoundary";
import { ReduxProvider } from "./ReduxProvider";
import { ThemeProvider } from "./theme-provider";
import AuthProvider from "./AuthProvider";

const AppProviders = ({ children }) => {
  return (
    <ErrorBoundary>
      <ReduxProvider>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </ReduxProvider>
    </ErrorBoundary>
  );
};

export default AppProviders;
