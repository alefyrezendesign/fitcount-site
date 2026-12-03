import SecaoHero from '../components/home/SecaoHero';
import FraseImpactante from '../components/home/FraseImpactante';
import SecaoFotoFrase from '../components/home/SecaoFotoFrase';
import NumerosAutoridade from '../components/home/NumerosAutoridade';
import EvolucaoMercado from '../components/home/EvolucaoMercado';
import AnalisesRx from '../components/home/AnalisesRx';
import FaixaTransicao from '../components/home/FaixaTransicao';
import ParallaxImpacto from '../components/home/ParallaxImpacto';
import ResumoSolucoes from '../components/home/ResumoSolucoes';
import EcossistemaRx from '../components/home/EcossistemaRx';
import Depoimentos from '../components/home/Depoimentos';

const Home = () => {
  return (
    <>
      <SecaoHero />
      <FraseImpactante />
      <SecaoFotoFrase />
      <div id="autoridade">
        <NumerosAutoridade />
      </div>
      <div id="estrategia">
        <EvolucaoMercado />
      </div>

      <FaixaTransicao />

      {/* Audittar / Análise Profunda */}
      <div id="rx-analises">
        <AnalisesRx />
      </div>

      <div id="gestao">
        <ParallaxImpacto />
      </div>

      <div className="relative z-30 w-full">
        <div id="solucoes">
          <ResumoSolucoes />
        </div>
        <EcossistemaRx />
      </div>

      <div id="depoimentos">
        <Depoimentos />
      </div>
    </>
  );
};

export default Home;
