import { createContext, type RefObject } from 'react';
import type { RDStationDiagnosticoGhostRef } from '../components/modals/RDStationDiagnosticoGhost';

export type RDStatus = 'loading' | 'ready' | 'error';

export interface SolutionsModalContextType {
  isOpen: boolean;
  initialInterest: string;
  openModal: (interest?: string) => void;
  closeModal: () => void;
  ghostRef: RefObject<RDStationDiagnosticoGhostRef | null>;
  rdStatus: RDStatus;
  setRdStatus: (status: RDStatus) => void;
}

export const ContextoModalSolucoes = createContext<SolutionsModalContextType | null>(null);
