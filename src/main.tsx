import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import './index.css';
import App from './App.tsx';
import { queryClient } from './queryClient';
import { AuthProvider } from './auth/AuthProvider';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <MantineProvider
        defaultColorScheme="light"
        theme={{
          colors: {
            brand: ['#f0f4ff', '#dce5ff', '#c5d7ff', '#acc7ff', '#93b7ff', '#7aa7ff', '#618fff', '#4a76e6', '#345dc1', '#264b9c'],
          },
          primaryColor: 'brand',
          fontFamily:
            'Inter, "Soehne", "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          defaultRadius: 'md',
        }}
      >
        <Notifications position="top-right" />
        <AuthProvider>
          <App />
        </AuthProvider>
      </MantineProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  </StrictMode>,
);
