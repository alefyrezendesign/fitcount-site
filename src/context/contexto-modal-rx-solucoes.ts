import { createContext, type RefObject } from 'react';
import type { RDStationClubbeGhostRef } from '../components/modals/RDStationClubbeGhost';
import type { RDStatus } from './contexto-modal-solucoes';

export interface ModalRxSolucoesContextType {
  isOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
  clubbeGhostRef: RefObject<RDStationClubbeGhostRef | null>;
  rdStatus: RDStatus;
  setRdStatus: (status: RDStatus) => void;
}

export const ContextoModalRxSolucoes = createContext<ModalRxSolucoesContextType | null>(null);
