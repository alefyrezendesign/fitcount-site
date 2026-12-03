import { DiagnosticoFormFlow } from '../modals/DiagnosticoFormFlow';
import { useModalSolucoes } from '../../hooks/useModalSolucoes';

export default function ContatoForm() {
  const { isOpen } = useModalSolucoes();
  return <DiagnosticoFormFlow theme="dark" active={!isOpen} />;
}
