/**
 * BASE DE CONHECIMENTO OFICIAL - ANVISA / MINISTÉRIO DA SAÚDE
 * Fonte: "Série Segurança do Paciente e Qualidade em Serviços de Saúde:
 * Caderno de Higienização das Mãos em Serviços de Saúde" (Anvisa / OPAS / OMS)
 * 
 * Foco exclusivo e simplificado:
 * 1. Os 5 Passos Anatômicos da Higienização das Mãos (Capítulo 7)
 * 2. Os 5 Momentos da Higiene das Mãos (OMS / Anvisa)
 */

// ================= 1. AS 5 ETAPAS ANATÔMICAS DA TÉCNICA (CAPÍTULO 7) ================= //
const STEPS_DATA = {
  // Fricção com Preparação Alcoólica (20 a 30 segundos) - 5 Passos
  alcohol: {
    duration: '20 a 30 segundos',
    typeTitle: 'Fricção com Preparação Alcoólica (60% a 80%)',
    summary: 'Padrão de rotina da Anvisa quando as mãos não estiverem visivelmente sujas.',
    correctOrder: ['step_palms', 'step_dorsum', 'step_hook', 'step_thumbs_nails', 'step_wrists_dry'],
    steps: [
      {
        id: 'step_thumbs_nails',
        number: 4,
        title: '4. Polegares e Unhas (Áreas Críticas)',
        desc: 'Fricção rotativa dos polegares e polpas digitais/unhas em concha contra a palma oposta.',
        anatomicalReason: 'Área com maior carga bacteriana (subungueal) e mais negligenciada na rotina rápida.',
        icon: '👍'
      },
      {
        id: 'step_dorsum',
        number: 2,
        title: '2. Dorsos e Espaços Interdigitais',
        desc: 'Palma direita sobre o dorso esquerdo com dedos entrelaçados (e vice-versa).',
        anatomicalReason: 'Cobre toda a face dorsal e as dobras interdigitais.',
        icon: '🤚'
      },
      {
        id: 'step_wrists_dry',
        number: 5,
        title: '5. Punhos e Secagem Natural',
        desc: 'Fricção circular nos punhos até a completa evaporação da solução, sem abanar as mãos no ar.',
        anatomicalReason: 'O álcool precisa de 20 a 30s de contato úmido. Abanar no ar provoca recontaminação!',
        icon: '💪'
      },
      {
        id: 'step_palms',
        number: 1,
        title: '1. Aplicação e Palma com Palma',
        desc: 'Dispensar o produto na palma em concha e friccionar palmas entre si em movimentos circulares.',
        anatomicalReason: 'Distribui a solução alcoólica em volume suficiente para toda a mão.',
        icon: '🤲'
      },
      {
        id: 'step_hook',
        number: 3,
        title: '3. Dorso dos Dedos (Gancho / Engate)',
        desc: 'Dorso dos dedos de uma mão contra a palma da outra, segurando os dedos travados.',
        anatomicalReason: 'Limpa as articulações e falanges dos dedos.',
        icon: '✊'
      }
    ]
  },

  // Lavagem com Água e Sabonete Líquido (40 a 60 segundos) - 5 Passos
  soap: {
    duration: '40 a 60 segundos',
    typeTitle: 'Lavagem com Água e Sabonete Líquido',
    summary: 'Obrigatória com sujidade visível, sangue, fluidos corporais e esporos de C. difficile.',
    correctOrder: ['soap_wash_palms', 'soap_dorsum', 'soap_hook', 'soap_thumbs_nails', 'soap_rinse_dry'],
    steps: [
      {
        id: 'soap_thumbs_nails',
        number: 4,
        title: '4. Polegares e Unhas na Palma',
        desc: 'Esfregar os polegares em rotação e as unhas em concha contra a palma.',
        anatomicalReason: 'Remove a microbiota sob o leito ungueal.',
        icon: '👍'
      },
      {
        id: 'soap_wash_palms',
        number: 1,
        title: '1. Molhar, Sabonete e Palmas',
        desc: 'Molhar as mãos sem encostar na pia, aplicar sabonete líquido e ensaboar as palmas.',
        anatomicalReason: 'Cria a emulsão mecânica inicial sem contaminar as mãos na borda da pia.',
        icon: '🧼'
      },
      {
        id: 'soap_rinse_dry',
        number: 5,
        title: '5. Enxágue e Secagem com Fechamento da Torneira',
        desc: 'Enxaguar das pontas aos punhos, secar com papel toalha e fechar a torneira com o papel.',
        anatomicalReason: 'Fechar a torneira com a mão limpa recontamina a pele imediatamente.',
        icon: '🧻'
      },
      {
        id: 'soap_dorsum',
        number: 2,
        title: '2. Dorsos e Espaços Interdigitais',
        desc: 'Palma sobre o dorso com dedos entrelaçados em ambas as mãos.',
        anatomicalReason: 'Limpa as comissuras entre os dedos.',
        icon: '🤚'
      },
      {
        id: 'soap_hook',
        number: 3,
        title: '3. Dorso dos Dedos (Gancho)',
        desc: 'Dorso dos dedos contra a palma da mão oposta com dedos travados.',
        anatomicalReason: 'Limpa nós e falanges das mãos.',
        icon: '✊'
      }
    ]
  }
};

// ================= 2. OS 5 MOMENTOS DA HIGIENE DAS MÃOS (ANVISA / OMS) ================= //
const FIVE_MOMENTS_DATA = [
  {
    id: 'm1',
    number: '1',
    momentTitle: 'Momento 1: Antes de Contato com o Paciente',
    objective: 'Proteger o paciente contra microrganismos prejudiciais presentes nas mãos do profissional.',
    when: 'Imediatamente antes de tocar no paciente ao se aproximar dele.',
    clinicalExamples: [
      'Apertar a mão do paciente para cumprimentá-lo',
      'Ajudar o paciente a se levantar ou se posicionar no leito',
      'Realizar exame clínico (ausculta, palpação abdominal, aferir pressão arterial)'
    ],
    zoneConcept: 'Transição da "Área de Assistência à Saúde" para a "Zona do Paciente".',
    icon: '1️⃣'
  },
  {
    id: 'm2',
    number: '2',
    momentTitle: 'Momento 2: Antes de Realizar Procedimento Limpo / Asséptico',
    objective: 'Proteger o paciente contra a inoculação de microrganismos em sítios estéreis ou feridas.',
    when: 'Imediatamente antes de manipular um dispositivo invasivo ou realizar procedimento asséptico.',
    clinicalExamples: [
      'Realizar punção venosa periférica ou arterial',
      'Manipular curativo de cateter venoso central ou ferida cirúrgica',
      'Administrar medicação intravenosa ou colírio ocular',
      'Aspirar secreções em tubo orotraqueal ou traqueostomia'
    ],
    zoneConcept: 'Proteção de sítios corporais críticos do paciente contra infecção hospitalar.',
    icon: '2️⃣'
  },
  {
    id: 'm3',
    number: '3',
    momentTitle: 'Momento 3: Após Risco de Exposição a Fluidos Corporais',
    objective: 'Proteger o profissional e o ambiente de saúde contra a colonização por patógenos do paciente.',
    when: 'Imediatamente após a exposição a fluidos corporais (e imediatamente após a retirada das luvas).',
    clinicalExamples: [
      'Coletar e manipular sangue, urina, fezes ou líquor',
      'Esvaziar bolsa coletora de diurese ou dreno cirúrgico',
      'Desconectar equipo de infusão de sangue ou hemodiálise',
      'Limpar vômito, urina ou secreções do leito'
    ],
    zoneConcept: 'Interrompe a saída de patógenos orgânicos de alta densidade.',
    icon: '3️⃣'
  },
  {
    id: 'm4',
    number: '4',
    momentTitle: 'Momento 4: Após Contato com o Paciente',
    objective: 'Proteger o profissional de saúde e a área de assistência hospitalar contra a microbiota do paciente.',
    when: 'Imediatamente após tocar no paciente, ao afastar-se dele.',
    clinicalExamples: [
      'Ao término do exame físico ou visita clínica',
      'Após ajudar o paciente a alimentar-se ou trocar de roupa',
      'Após aferição rotineira de sinais vitais'
    ],
    zoneConcept: 'Transição de saída da "Zona do Paciente" de volta à Área de Assistência.',
    icon: '4️⃣'
  },
  {
    id: 'm5',
    number: '5',
    momentTitle: 'Momento 5: Após Contato com Áreas Próximas ao Paciente',
    objective: 'Proteger o profissional e o ambiente contra microrganismos que colonizam superfícies inanimadas da Zona do Paciente.',
    when: 'Após tocar em qualquer objeto ou móvel próximo ao leito do paciente, MESMO SEM TER TOCADO NO PACIENTE.',
    clinicalExamples: [
      'Ajustar o gotejamento do soro ou silenciar alarme da bomba de infusão',
      'Abaixar ou subir a grade lateral da cama',
      'Tocar na mesa de cabeceira, controle do leito ou suporte de soro',
      'Trocar lençóis sem encostar no paciente'
    ],
    zoneConcept: 'As superfícies inanimadas ao redor da cama pertencem à Zona do Paciente e compartilham a mesma flora microbiana!',
    icon: '5️⃣'
  }
];

// Quiz de 5 Cenários dos Momentos
const MOMENTS_QUIZ_SCENARIOS = [
  {
    id: 'q1',
    scenario: 'Você entra no leito da UTI para aspirar a cânula traqueal do paciente entubado.',
    correctMomentId: 'm2',
    explanation: 'Momento 2: Antes de procedimento limpo/asséptico. A aspiração da via aérea é procedimento crítico e exige antissepsia prévia para evitar pneumonia associada à ventilação mecânica (PAV).'
  },
  {
    id: 'q2',
    scenario: 'Você entrou no quarto apenas para desligar o alarme do monitor cardíaco e não tocou no corpo do paciente.',
    correctMomentId: 'm5',
    explanation: 'Momento 5: Após contato com áreas próximas ao paciente. O monitor pertence à Zona do Paciente e é colonizado pelos mesmos microrganismos do paciente.'
  },
  {
    id: 'q3',
    scenario: 'Você acabou de esvaziar a bolsa coletora de urina de uma sonda vesical de demora e retirou as luvas.',
    correctMomentId: 'm3',
    explanation: 'Momento 3: Após risco de exposição a fluidos corporais. A higienização é mandatória logo após retirar as luvas para proteger o profissional e o ambiente.'
  },
  {
    id: 'q4',
    scenario: 'Você chega à beira do leito da enfermaria para cumprimentar o paciente e palpar seu pulso radial.',
    correctMomentId: 'm1',
    explanation: 'Momento 1: Antes do contato com o paciente. Evita a transmissão de microrganismos das mãos do profissional para o paciente.'
  },
  {
    id: 'q5',
    scenario: 'Você terminou de auscultar os pulmões do paciente e está se afastando do leito em direção ao posto.',
    correctMomentId: 'm4',
    explanation: 'Momento 4: Após contato com o paciente. Protege o profissional e impede que a microbiota daquele leito seja levada para o restante do hospital.'
  }
];

window.STEPS_DATA = STEPS_DATA;
window.FIVE_MOMENTS_DATA = FIVE_MOMENTS_DATA;
window.MOMENTS_QUIZ_SCENARIOS = MOMENTS_QUIZ_SCENARIOS;
