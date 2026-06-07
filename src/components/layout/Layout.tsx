import { Outlet } from 'react-router-dom';
import { Toaster } from 'sonner';
import Header from './Header';
import Footer from './Footer';
import WhatsAppWidget from '@/components/WhatsAppWidget';

export default function Layout() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <main className="flex-1 pt-[88px] lg:pt-[96px]">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppWidget />
      <Toaster position="top-right" richColors />
    </div>
  );
}
