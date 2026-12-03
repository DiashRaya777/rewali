import '@fontsource-variable/plus-jakarta-sans';
import './globals.css';
import { ToastProvider } from '@/components/Toast';

export const metadata = {
  title: 'ReWali — Belanja Mudah & Cepat | UIN Walisongo Semarang',
  description: 'Sistem informasi jual beli barang bekas, donasi, dan daur ulang untuk civitas akademika UIN Walisongo Semarang.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
