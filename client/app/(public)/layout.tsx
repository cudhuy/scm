import { Spinner } from '@/components/global/loader/spinner';
import Footer from '@/components/user/layout/footer';
import Header from '@/components/user/layout/header/header';
import { ThemeProvider } from '@/providers/theme-provider';
import React, { Suspense } from 'react';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      storageKey="user-theme"
      attribute="class"
      defaultTheme="light"
      enableSystem
      disableTransitionOnChange
    >
      <Suspense
        fallback={
          <div className="flex justify-center items-center h-screen">
            <Spinner />
          </div>
        }
      >
        <Header />
        {children}
        <Footer />
      </Suspense>
    </ThemeProvider>
  );
}
