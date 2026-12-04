export type LegalDocument = 'privacy' | 'terms';

export const legalSections = {
  privacy: [
    {
      title: '1. Quem somos',
      paragraphs: [
        'A Fitcount Contabilidade LTDA, CNPJ 26.690.384/0001-05, é responsável pelo tratamento dos dados pessoais recebidos por meio deste site. Para assuntos de privacidade, escreva para atendimento@fitcount.com.br.',
      ],
    },
    {
      title: '2. Dados coletados e como são usados',
      paragraphs: [
        'Quando você preenche os formulários de diagnóstico, contato, Clubbe ou atendimento com especialista, recebemos os dados informados, como nome, e-mail, telefone, cidade, estado e informações sobre sua empresa, segmento, cargo, necessidades e interesse nas soluções. Usamos esses dados para responder à solicitação, entender o contexto do negócio e dar continuidade ao atendimento solicitado.',
        'A Fitcount também utiliza sua base de leads para enviar materiais, e-books, artigos, notícias e novidades sobre a própria Fitcount. Quem se cadastra neste site recebe comunicações relacionadas à Fitcount, não campanhas de outras marcas do grupo. Os e-mails têm link de descadastro; você também pode solicitar a interrupção pelo endereço atendimento@fitcount.com.br.',
        'Ao navegar, dados técnicos necessários ao funcionamento e à segurança do site, como endereço IP, tipo de navegador e registros de acesso, podem ser tratados pela infraestrutura de hospedagem e por serviços de terceiros usados na página.',
      ],
    },
    {
      title: '3. Compartilhamento e serviços externos',
      paragraphs: [
        'Os dados enviados pelos formulários são registrados na base de leads da Fitcount na RD Station, plataforma utilizada para organizar contatos e comunicações. O site também consulta o serviço de cidades da RD Station para ajudar no preenchimento de localização.',
        'O site é hospedado na HostGator. Essas plataformas podem tratar os dados necessários à prestação de seus serviços. A base de leads é administrada pelo grupo empresarial ao qual a Fitcount pertence, com acesso de equipes autorizadas. Os contatos captados pela Fitcount são usados para comunicações da Fitcount e não são cedidos a empresas externas para campanhas próprias.',
        'Links para WhatsApp e redes sociais abrem serviços externos, sujeitos às políticas próprias dessas plataformas.',
      ],
    },
    {
      title: '4. Armazenamento e proteção',
      paragraphs: [
        'Conservamos os dados pelo período necessário para atender à solicitação, manter o relacionamento e cumprir obrigações legais ou regulatórias aplicáveis. A base de leads é revisada ao menos uma vez por ano para remover endereços incorretos e contatos inativos, conforme critérios internos. Pedidos de exclusão são avaliados conforme as hipóteses legais de conservação. Adotamos medidas técnicas e organizacionais proporcionais para proteger as informações, embora nenhum sistema seja livre de riscos.',
      ],
    },
    {
      title: '5. Seus direitos',
      paragraphs: [
        'Você pode solicitar confirmação e acesso aos seus dados, correção, informação sobre compartilhamento e, quando cabível, anonimização, bloqueio, eliminação, portabilidade ou oposição ao tratamento, conforme a Lei Geral de Proteção de Dados. Para parar de receber informativos, use o link de descadastro do e-mail. Para exercer outros direitos ou tirar dúvidas, escreva para atendimento@fitcount.com.br.',
      ],
    },
    {
      title: '6. Atualizações',
      paragraphs: [
        'Esta política pode ser atualizada para refletir mudanças no site ou nas práticas de tratamento. A versão vigente ficará disponível nesta página.',
      ],
    },
  ],
  terms: [
    {
      title: '1. Sobre o site',
      paragraphs: [
        'Este site apresenta a Fitcount Contabilidade LTDA, CNPJ 26.690.384/0001-05, seus serviços e canais de contato. Seu uso está sujeito a estes Termos de Uso e à legislação aplicável.',
      ],
    },
    {
      title: '2. Informações e solicitações',
      paragraphs: [
        'Os conteúdos do site têm caráter informativo e podem ser atualizados. Eles não substituem uma avaliação contábil, tributária ou jurídica individual. O envio de um formulário ou de uma mensagem não formaliza contratação nem garante uma proposta, prazo ou resultado específico. As condições de eventual serviço serão definidas em instrumento próprio.',
      ],
    },
    {
      title: '3. Uso adequado',
      paragraphs: [
        'Ao usar formulários e canais de atendimento, forneça informações verdadeiras e evite enviar dados de terceiros sem autorização. Não utilize o site para atividades ilícitas, tentativas de acesso indevido ou ações que prejudiquem seu funcionamento.',
      ],
    },
    {
      title: '4. Conteúdo e links externos',
      paragraphs: [
        'Textos, marcas, imagens e elementos visuais do site pertencem à Fitcount ou aos respectivos titulares e não podem ser reproduzidos para uso comercial sem autorização. Links para WhatsApp, redes sociais e outros serviços externos levam a plataformas com regras próprias.',
      ],
    },
    {
      title: '5. Disponibilidade e contato',
      paragraphs: [
        'Podemos atualizar ou interromper recursos do site para manutenção, segurança ou evolução do serviço. Para dúvidas sobre estes termos, entre em contato pelo e-mail atendimento@fitcount.com.br.',
      ],
    },
  ],
} as const;

