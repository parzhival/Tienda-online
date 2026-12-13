import React from 'react';
import { PlatformProvider, usePlatform } from './context/PlatformContext';
import { HomeSelector } from './components/HomeSelector';
import { Navbar } from './components/Navbar';
import { Storefront } from './components/Storefront';
import { VirtualClassroom } from './components/VirtualClassroom';
import { CertificatesSection } from './components/CertificatesSection';
import { AdminPanel } from './components/admin/AdminPanel';
import { CartDrawer } from './components/CartDrawer';
import { ToastContainer } from './components/ToastContainer';

const PlatformWorkspace: React.FC = () => {
  const { viewMode, activeArea } = usePlatform();

  if (viewMode === 'home') {
    return (
      <>
        <HomeSelector />
        <ToastContainer />
      </>
    );
  }

  if (viewMode === 'admin') {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <AdminPanel />
        </main>
        <footer className="border-t border-slate-200 bg-white mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <p className="font-medium text-slate-700">
              AcademiaComercial · Panel de Administración
            </p>
            <p>Métricas Comerciales · Gestión de Cursos · Marketing y Automatización</p>
          </div>
        </footer>
        <ToastContainer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeArea === 'classroom' ? (
          <VirtualClassroom />
        ) : activeArea === 'certificates' ? (
          <CertificatesSection />
        ) : (
          <Storefront />
        )}
      </main>
      <footer className="border-t border-slate-200 bg-white mt-12 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p className="font-medium text-slate-700">
            AcademiaComercial · Plataforma de Formación Online
          </p>
          <p>Tienda Online · Aula Virtual · Certificados</p>
        </div>
      </footer>
      <CartDrawer />
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <PlatformProvider>
      <PlatformWorkspace />
    </PlatformProvider>
  );
}

export default App;
