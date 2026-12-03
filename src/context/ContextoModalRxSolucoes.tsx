import { useState, useCallback, useRef, type ReactNode } from 'react';
import { ContextoModalRxSolucoes } from './contexto-modal-rx-solucoes';
import type { RDStatus } from './contexto-modal-solucoes';
import type { RDStationClubbeGhostRef } from '../components/modals/RDStationClubbeGhost';

export function ModalRxSolucoesProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [rdStatus, setRdStatus] = useState<RDStatus>('loading');
  const clubbeGhostRef = useRef<RDStationClubbeGhostRef | null>(null);

  const openModal = useCallback(() => {
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <ContextoModalRxSolucoes.Provider
      value={{ isOpen, openModal, closeModal, clubbeGhostRef, rdStatus, setRdStatus }}
    >
      {children}
    </ContextoModalRxSolucoes.Provider>
  );
}
