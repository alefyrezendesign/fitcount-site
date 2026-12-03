import { useState, useCallback, useEffect, useRef, type ReactNode } from 'react';
import { ContextoModalSolucoes, type RDStatus } from './contexto-modal-solucoes';
import type { RDStationDiagnosticoGhostRef } from '../components/modals/RDStationDiagnosticoGhost';

export function SolutionsModalProvider({ children }: { children: ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);
    const [initialInterest, setInitialInterest] = useState('');
    const [rdStatus, setRdStatus] = useState<RDStatus>('loading');
    const ghostRef = useRef<RDStationDiagnosticoGhostRef | null>(null);

    const openModal = useCallback((interest?: string) => {
        setInitialInterest(interest || '');
        setIsOpen(true);
    }, []);

    const closeModal = useCallback(() => {
        setIsOpen(false);
        setInitialInterest('');
    }, []);

    useEffect(() => {
        const handleLegacyOpen = () => openModal();
        window.addEventListener('open-painel-diagnostico', handleLegacyOpen);
        return () => window.removeEventListener('open-painel-diagnostico', handleLegacyOpen);
    }, [openModal]);

    return (
        <ContextoModalSolucoes.Provider
            value={{ isOpen, initialInterest, openModal, closeModal, ghostRef, rdStatus, setRdStatus }}
        >
            {children}
        </ContextoModalSolucoes.Provider>
    );
}
