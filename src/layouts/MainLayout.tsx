import { lazy, Suspense, useLayoutEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import MenuPrincipal from '../components/layout/MenuPrincipal';
import Rodape from '../components/layout/Rodape';
import BotaoFlutuante from '../components/layout/BotaoFlutuante';
import { useModalEspecialista } from '../hooks/useModalEspecialista';
import { useModalSolucoes } from '../hooks/useModalSolucoes';
import { useModalRxSolucoes } from '../hooks/useModalRxSolucoes';

const DiagnosticoGhost = lazy(async () => ({ default: (await import('../components/modals/RDStationDiagnosticoGhost')).RDStationDiagnosticoGhost }));
const ClubbeGhost = lazy(async () => ({ default: (await import('../components/modals/RDStationClubbeGhost')).RDStationClubbeGhost }));
const ModalSolucoes = lazy(() => import('../components/modals/ModalSolucoes'));
const ModalFalarEspecialista = lazy(() => import('../components/modals/ModalFalarEspecialista'));
const ModalRxSolucoes = lazy(() => import('../components/modals/ModalRxSolucoes'));

const ScrollToTop = () => {
  const { pathname, hash, key } = useLocation();
  useLayoutEffect(() => {
    window.history.scrollRestoration = 'manual';
    const element = hash && document.getElementById(hash.slice(1));
    if (element) {
      const top = element.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [pathname, hash, key]);

  return null;
};

// Mantém a instância depois do primeiro uso para preservar saída animada e estado do RD.
function useStarted(active: boolean) {
  const [started, setStarted] = useState(active);
  if (active && !started) setStarted(true);
  return active || started;
}

const MainLayout = () => {
  const { pathname } = useLocation();
  const { isOpen, ghostRef, setRdStatus } = useModalSolucoes();
  const { isOpen: clubbeOpen, clubbeGhostRef, setRdStatus: setClubbeRdStatus } = useModalRxSolucoes();
  const specialist = useStarted(useModalEspecialista().isOpen);
  const diagnostic = useStarted(isOpen);
  const diagnosticIntegration = useStarted(isOpen || pathname.replace(/\/$/, '') === '/contato');
  const clubbe = useStarted(clubbeOpen);

  return (
    <>
      <ScrollToTop />
      <MenuPrincipal />
      
      <main className="bg-white min-h-screen font-sans relative">
        <Outlet />
      </main>

      <BotaoFlutuante />
      <Rodape />

      {/* Instâncias únicas globais dos formulários ocultos RD Station */}
      <Suspense fallback={null}>
        {diagnosticIntegration && <DiagnosticoGhost ref={ghostRef} onStatusChange={setRdStatus} />}
        {clubbe && <ClubbeGhost ref={clubbeGhostRef} onStatusChange={setClubbeRdStatus} />}
      </Suspense>
      
      {/* Modals globais com lazy loading */}
      <Suspense fallback={null}>
        {diagnostic && <ModalSolucoes />}
        {clubbe && <ModalRxSolucoes />}
        {specialist && <ModalFalarEspecialista />}
      </Suspense>
    </>
  );
};

export default MainLayout;
