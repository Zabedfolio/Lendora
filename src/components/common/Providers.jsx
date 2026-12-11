'use client';

import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '../../context/AuthContext';
import Navbar from './Navbar';
import Footer from './Footer';

export default function Providers({ children }) {
  return (
    <AuthProvider>
      <div className="min-h-screen overflow-x-hidden bg-[#FAFCF8] text-slate-900 flex flex-col antialiased selection:bg-[#7DCF00]/30 selection:text-slate-900">
        <Navbar />
        <main className="flex-1 flex flex-col">{children}</main>
        <Footer />
      </div>
      <Toaster position="bottom-right" />
    </AuthProvider>
  );
}
