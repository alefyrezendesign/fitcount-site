import { lazy, Suspense } from 'react';
import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';

// Lazy loading das páginas para code-splitting
const Home = lazy(() => import('./pages/Home'));
const Contato = lazy(() => import('./pages/Contato'));
const LegalPage = lazy(() => import('./pages/LegalPage'));

// Modal Providers
import { SolutionsModalProvider } from './context/ContextoModalSolucoes';
import { ModalEspecialistaProvider } from './context/ContextoModalEspecialista';
import { ModalRxSolucoesProvider } from './context/ContextoModalRxSolucoes';

// Tela de carregamento global super leve
const GlobalLoader = () => (
  <div className="flex h-screen w-full items-center justify-center bg-white">
    <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
  </div>
);

const App = () => {
  return (
    <ModalEspecialistaProvider>
      <SolutionsModalProvider>
        <ModalRxSolucoesProvider>
          <MotionConfig reducedMotion="user">
            <LazyMotion features={domAnimation} strict>
              <BrowserRouter>
                <Suspense fallback={<GlobalLoader />}>
                  <Routes>
                    <Route path="/" element={<MainLayout />}>
                      <Route index element={<Home />} />
                      <Route path="contato" element={<Contato />} />
                      <Route path="politica-de-privacidade" element={<LegalPage document="privacy" />} />
                      <Route path="termos-de-uso" element={<LegalPage document="terms" />} />
                    </Route>
                  </Routes>
                </Suspense>
              </BrowserRouter>
            </LazyMotion>
          </MotionConfig>
        </ModalRxSolucoesProvider>
      </SolutionsModalProvider>
    </ModalEspecialistaProvider>
  );
};

export default App;
