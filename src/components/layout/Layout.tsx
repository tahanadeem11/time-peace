import { ReactNode } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import { SEO } from '@/components/SEO';

interface LayoutProps {
  children: ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  return (
    <>
      <SEO />
      <div className="min-h-screen bg-obsidian flex flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    </>
  );
};
