import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './Providers';
import Navbar from '@/components/layout/Navbar';

export const metadata: Metadata = {
  title: 'Citas Odontológicas - DDS Francisco Santacruz',
  description: 'Sistema premium de agendamiento de citas odontológicas',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>
        <Providers>
          <div className="container">
            <Navbar />
            <main className="main-content">
              {children}
            </main>
            <footer style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-light)', borderTop: '1px solid rgba(0,0,0,0.05)', marginTop: '3rem' }}>
              &copy; {new Date().getFullYear()} Corporación DDS Francisco Santacruz. Todos los derechos reservados.
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
