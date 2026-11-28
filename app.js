/**
 * O PLANTÃO DA ASSEPSIA - CONTROLADOR COMPLETO & MODULAR
 * Baseado no Caderno de Higienização das Mãos em Serviços de Saúde (Anvisa / OMS)
 */

// ==========================================
// 1. SISTEMA NATIVO DE ÁUDIO (Web Audio API)
// ==========================================
class SoundFX {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  beep(freq, duration, type = 'sine', gainVal = 0.08) {
    if (this.isMuted) return;
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {}
  }

  click() { this.beep(900, 0.04, 'sine', 0.04); }
  fit() { this.beep(600, 0.06, 'triangle', 0.06); }
  success() {
    this.beep(523, 0.08, 'sine', 0.08);
    setTimeout(() => this.beep(659, 0.08, 'sine', 0.08), 80);
    setTimeout(() => this.beep(783, 0.14, 'sine', 0.09), 160);
  }
  error() {
    this.beep(220, 0.15, 'sawtooth', 0.08);
    setTimeout(() => this.beep(180, 0.2, 'sawtooth', 0.08), 120);
  }
  victory() {
    const notes = [523, 659, 783, 1046];
    notes.forEach((n, i) => setTimeout(() => this.beep(n, 0.2, 'triangle', 0.1), i * 110));
  }
}

// ==========================================
// 2. SISTEMA NATIVO DE CONFETES EM CANVAS
// ==========================================
class ConfettiSystem {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.particles = [];
    this.animId = null;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  burst(x, y, count = 60) {
    if (!this.ctx) return;
    const colors = ['#0284c7', '#38bdf8', '#10b981', '#34d399', '#f59e0b', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 7 + 3;
      this.particles.push({
        x: x || window.innerWidth / 2,
        y: y || window.innerHeight / 3,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        size: Math.random() * 7 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        vrot: (Math.random() - 0.5) * 10,
        alpha: 1,
        decay: Math.random() * 0.015 + 0.01
      });
    }
    if (!this.animId) this.loop();
  }

  loop() {
    if (this.particles.length === 0) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.animId = null;
      return;
    }
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22;
      p.rotation += p.vrot;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, p.alpha);
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate((p.rotation * Math.PI) / 180);
      this.ctx.fillStyle = p.color;
      this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      this.ctx.restore();
    }
    this.animId = requestAnimationFrame(() => this.loop());
  }
}

// ==========================================
// 3. BASE DE CONHECIMENTO CLÍNICO (ANVISA / OMS)
// ==========================================
const ANATOMICAL_STEPS = [
  { id: 'step_palms', title: 'Molhar e Ensaboar Palmas', shortDesc: 'Molhar as mãos, aplicar sabonete líquido e friccionar palmas', icon: '🧼' },
  { id: 'step_dorsum', title: 'Dorsos e Interdigitais', shortDesc: 'Palma sobre dorso oposto com dedos entrelaçados', icon: '🤚' },
  { id: 'step_hook', title: 'Articulações (Gancho)', shortDesc: 'Dorso dos dedos engatados contra a palma oposta', icon: '✊' },
  { id: 'step_thumbs_nails', title: 'Polegares e Unhas', shortDesc: 'Fricção rotativa dos polegares e polpas/unhas em concha', icon: '👍' },
  { id: 'step_wrists_dry', title: 'Punhos, Enxágue e Torneira', shortDesc: 'Lavar punhos, enxaguar, secar e fechar torneira com papel-toalha', icon: '🧻' }
];

const WHO_MOMENTS = [
  { id: 'm1', num: '1', title: 'Antes de Contato com o Paciente', desc: 'Ao aproximar-se do leito para toque direto ou exame', icon: '1️⃣' },
  { id: 'm2', num: '2', title: 'Antes de Procedimento Asséptico', desc: 'Antes de manipular cateteres, curativos, punções ou vias aéreas', icon: '2️⃣' },
  { id: 'm3', num: '3', title: 'Após Risco de Exposição a Fluidos', desc: 'Após manipular urina, sangue, drenos ou fezes (após retirar luvas)', icon: '3️⃣' },
  { id: 'm4', num: '4', title: 'Após Contato com o Paciente', desc: 'Ao término da assistência ou exame físico, ao se afastar do leito', icon: '4️⃣' },
  { id: 'm5', num: '5', title: 'Após Contato com Áreas Próximas', desc: 'Após tocar grades da cama, bomba de infusão ou mesa de cabeceira', icon: '5️⃣' }
];

const SHIFT_CHAPTERS = [
  {
    id: 'ch0',
    time: '07:00h',
    type: 'puzzle',
    speaker: 'Enfª. Clara (Supervisora)',
    location: 'Entrada da Enfermaria 4B',
    dialogue: 'Bom dia, Lucas! Bem-vindo ao plantão. Lembre-se da regra de ouro da Anvisa: ao chegar ao hospital para assumir o turno, a PRIMEIRA higienização das mãos DEVE ser obrigatoriamente realizada com ÁGUA E SABONETE LÍQUIDO (40 a 60s) para remover a microbiota transitória e resíduos da rua antes de entrar na enfermaria!',
    context: 'Início do plantão hospitalar (07:00h). A Anvisa determina que a primeira higienização do turno exige lavagem das mãos com água e sabonete líquido por 40 a 60 segundos.'
  },
  {
    id: 'ch1',
    time: '08:30h',
    type: 'decision',
    speaker: 'Sr. Geraldo (Leito 01)',
    location: 'Leito 01 • Clínica Médica',
    dialogue: 'Bom dia, Lucas... Sinto que minha pressão subiu um pouquinho hoje cedo, o peito está meio acelerado.',
    context: 'Você precisa se aproximar do Sr. Geraldo para palpar o pulso radial, aferir a pressão arterial e auscultar o coração. Suas mãos estão sem sujidade visível.',
    correctMoment: 'm1',
    correctMethod: 'alcohol',
    momentExplanation: 'Momento 1: Antes de contato com o paciente. Evita a transmissão de microrganismos das mãos do profissional para o paciente.',
    methodExplanation: 'Fricção Alcoólica (20 a 30s): Como não há sujidade visível nas mãos, o álcool é o padrão de rotina mais rápido e eficaz da Anvisa.'
  },
  {
    id: 'ch2',
    time: '13:00h',
    type: 'decision',
    speaker: 'Carlos (Leito 02)',
    location: 'Leito 02 • Cirurgia Geral',
    dialogue: 'Lucas, a bolsa do dreno da minha cirurgia encheu bastante e começou a verter um líquido serosanguinolento na lateral da cama!',
    context: 'Você esvaziou e mensurou a bolsa coletora de secreção do dreno e retirou as luvas de procedimento. Ao retirar as luvas, você nota gotículas de secreção aderidas na pele dos dedos.',
    correctMoment: 'm3',
    correctMethod: 'soap',
    momentExplanation: 'Momento 3: Após risco de exposição a fluidos corporais. A higienização é mandatória logo após retirar as luvas.',
    methodExplanation: 'Lavagem com Água e Sabonete Líquido (OBRIGATÓRIA): Há matéria orgânica/secreção visível na pele. A Anvisa determina que o álcool NUNCA substitui o sabão quando há sujidade biológica aderida!'
  },
  {
    id: 'ch3',
    time: '16:30h',
    type: 'decision',
    speaker: 'Enfª. Clara (Supervisora)',
    location: 'Leito 03 • Isolamento de Contato',
    dialogue: 'Atenção, Lucas. A Dna. Zilda é caso confirmado de infecção por Clostridioides difficile. Você acabou de auxiliar na troca de fralda, comadre e roupa de cama.',
    context: 'O Clostridioides difficile forma esporos com uma carapaça protetora bacteriana altamente resistente. O que a Anvisa determina sobre a técnica obrigatória de higienização neste isolamento?',
    correctMoment: 'm3',
    correctMethod: 'soap',
    momentExplanation: 'Momento 3: Após exposição a dejetos e fluidos biológicos no leito.',
    methodExplanation: 'Lavagem com Água e Sabonete Líquido (MANDATÓRIA): O álcool em gel NÃO inativa esporos de C. difficile! Apenas a remoção mecânica com água e sabão por 40 a 60s elimina os esporos da pele.'
  },
  {
    id: 'ch4',
    time: '19:00h',
    type: 'epilogue',
    speaker: 'Dra. Helena (CCIH)',
    location: 'Posto de Enfermagem',
    dialogue: 'Parabéns, Lucas! Concluímos a auditoria de biossegurança do seu plantão. Você atendeu os 3 casos do turno com pleno rigor técnico da Anvisa e OMS. Vamos emitir o relatório de qualidade e o Certificado de Proficiência.',
    context: 'Encerramento oficial do plantão de 12 horas. Auditoria da Comissão de Controle de Infecção Hospitalar (CCIH).'
  }
];

// ==========================================
// 4. CONTROLADOR PRINCIPAL DO JOGO
// ==========================================
class HospitalPlantaoGame {
  constructor() {
    this.sound = new SoundFX();
    this.confetti = new ConfettiSystem(document.getElementById('confettiCanvas'));

    // Estado do Plantão
    this.currentChapterIndex = 0;
    this.safetyScore = 100;
    this.firstTrySuccesses = 0;
    this.mistakesCount = 0;
    this.currentCaseAttempts = 0;
    this.puzzleSolved = false;

    // Estado do Quebra-Cabeça (Capítulo 0)
    this.puzzleSlots = [null, null, null, null, null];
    this.puzzleBench = [];

    // Estado da Decisão Clínica
    this.selectedMoment = null;
    this.selectedMethod = null;

    // Cache de Elementos DOM
    this.dom = {
      clockDisplay: document.getElementById('clockDisplay'),
      safetyDisplay: document.getElementById('safetyDisplay'),
      btnAudioToggle: document.getElementById('btnAudioToggle'),
      btnOpenGuide: document.getElementById('btnOpenGuide'),
      timelineSteps: document.getElementById('timelineSteps'),

      charAvatar: document.getElementById('charAvatar'),
      speakerTag: document.getElementById('speakerTag'),
      locationTag: document.getElementById('locationTag'),
      dialogueText: document.getElementById('dialogueText'),
      contextText: document.getElementById('contextText'),

      deckPuzzle: document.getElementById('deckPuzzle'),
      deckDecision: document.getElementById('deckDecision'),
      deckEpilogue: document.getElementById('deckEpilogue'),

      puzzleBoard: document.getElementById('puzzleBoard'),
      puzzleBench: document.getElementById('puzzleBench'),
      puzzleFeedback: document.getElementById('puzzleFeedback'),
      btnValidatePuzzle: document.getElementById('btnValidatePuzzle'),
      btnResetPuzzle: document.getElementById('btnResetPuzzle'),
      btnSkipPuzzle: document.getElementById('btnSkipPuzzle'),

      caseTitle: document.getElementById('caseTitle'),
      cardStep1: document.getElementById('cardStep1'),
      cardStep2: document.getElementById('cardStep2'),
      badgeStep1: document.getElementById('badgeStep1'),
      badgeStep2: document.getElementById('badgeStep2'),
      momentsGrid: document.getElementById('momentsGrid'),
      btnMethodAlcohol: document.getElementById('btnMethodAlcohol'),
      btnMethodSoap: document.getElementById('btnMethodSoap'),
      decisionFeedback: document.getElementById('decisionFeedback'),
      btnConfirmDecision: document.getElementById('btnConfirmDecision'),
      btnNextCase: document.getElementById('btnNextCase'),

      statFirstTry: document.getElementById('statFirstTry'),
      statSafety: document.getElementById('statSafety'),
      statIras: document.getElementById('statIras'),
      ccihReportText: document.getElementById('ccihReportText'),
      btnOpenCertModal: document.getElementById('btnOpenCertModal'),
      btnRestartGame: document.getElementById('btnRestartGame'),

      modalCert: document.getElementById('modalCert'),
      btnCloseCertModal: document.getElementById('btnCloseCertModal'),
      btnCloseCert: document.getElementById('btnCloseCert'),
      btnPrintCert: document.getElementById('btnPrintCert'),
      certBadgeSteps: document.getElementById('certBadgeSteps'),
      certBadgeSafety: document.getElementById('certBadgeSafety'),

      modalGuide: document.getElementById('modalGuide'),
      btnCloseGuideModal: document.getElementById('btnCloseGuideModal')
    };

    this.init();
  }

  init() {
    this.renderTimeline();
    this.bindEvents();
    this.loadChapter(0);
  }

  // Renderiza a régua da linha do tempo no topo
  renderTimeline() {
    const container = this.dom.timelineSteps;
    container.innerHTML = '';
    SHIFT_CHAPTERS.forEach((ch, idx) => {
      const node = document.createElement('div');
      node.className = `timeline-node ${idx === 0 ? 'active' : ''}`;
      node.dataset.index = idx;
      node.innerHTML = `
        <div class="timeline-dot">${idx + 1}</div>
        <span class="timeline-time">${ch.time}</span>
      `;
      node.addEventListener('click', () => {
        // Permite voltar a capítulos já visitados
        if (idx <= this.currentChapterIndex) {
          this.loadChapter(idx);
          this.sound.click();
        }
      });
      container.appendChild(node);
    });
  }

  updateTimelineNodes() {
    const nodes = this.dom.timelineSteps.querySelectorAll('.timeline-node');
    nodes.forEach((node, idx) => {
      node.classList.remove('active', 'completed');
      if (idx === this.currentChapterIndex) {
        node.classList.add('active');
      } else if (idx < this.currentChapterIndex) {
        node.classList.add('completed');
      }
    });
  }

  bindEvents() {
    // Alternar Áudio
    this.dom.btnAudioToggle.addEventListener('click', () => {
      this.sound.isMuted = !this.sound.isMuted;
      this.dom.btnAudioToggle.textContent = this.sound.isMuted ? '🔇' : '🔊';
    });

    // Modais do Manual e Certificado
    this.dom.btnOpenGuide.addEventListener('click', () => {
      this.dom.modalGuide.classList.remove('hidden');
      this.sound.click();
    });
    this.dom.btnCloseGuideModal.addEventListener('click', () => {
      this.dom.modalGuide.classList.add('hidden');
    });

    this.dom.btnOpenCertModal.addEventListener('click', () => {
      this.openCertificate();
    });
    this.dom.btnCloseCertModal.addEventListener('click', () => {
      this.dom.modalCert.classList.add('hidden');
    });
    this.dom.btnCloseCert.addEventListener('click', () => {
      this.dom.modalCert.classList.add('hidden');
    });
    this.dom.btnPrintCert.addEventListener('click', () => {
      window.print();
    });

    // Abas do Manual Rápido
    const guideTabs = document.querySelectorAll('.guide-tab');
    guideTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        guideTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        document.querySelectorAll('.guide-content').forEach(c => c.classList.add('hidden'));
        document.getElementById(tab.dataset.target).classList.remove('hidden');
        this.sound.click();
      });
    });

    // Quebra-Cabeça da Abertura
    this.dom.btnValidatePuzzle.addEventListener('click', () => this.validatePuzzle());
    this.dom.btnResetPuzzle.addEventListener('click', () => {
      this.initPuzzle();
      this.sound.beep(600, 0.05);
    });
    this.dom.btnSkipPuzzle.addEventListener('click', () => {
      this.sound.click();
      this.loadChapter(1);
    });

    // Decisão Clínica
    this.dom.btnMethodAlcohol.addEventListener('click', () => this.selectMethod('alcohol'));
    this.dom.btnMethodSoap.addEventListener('click', () => this.selectMethod('soap'));
    this.dom.btnConfirmDecision.addEventListener('click', () => this.evaluateDecision());
    this.dom.btnNextCase.addEventListener('click', () => this.nextChapter());

    // Reiniciar Jogo
    this.dom.btnRestartGame.addEventListener('click', () => {
      this.currentChapterIndex = 0;
      this.safetyScore = 100;
      this.firstTrySuccesses = 0;
      this.mistakesCount = 0;
      this.puzzleSolved = false;
      this.loadChapter(0);
      this.sound.victory();
    });
  }

  // Carrega e exibe um capítulo específico da história
  loadChapter(index) {
    this.currentChapterIndex = index;
    const chapter = SHIFT_CHAPTERS[index];
    this.currentCaseAttempts = 0;

    // Atualiza cabeçalho
    this.dom.clockDisplay.textContent = chapter.time;
    this.dom.safetyDisplay.textContent = `${this.safetyScore}%`;
    this.dom.safetyDisplay.style.color = this.safetyScore >= 85 ? 'var(--success)' : (this.safetyScore >= 70 ? 'var(--warning)' : 'var(--danger)');
    this.updateTimelineNodes();

    // Atualiza falas e contexto
    this.dom.speakerTag.textContent = chapter.speaker;
    this.dom.locationTag.textContent = `📍 ${chapter.location}`;
    this.dom.dialogueText.textContent = `"${chapter.dialogue}"`;
    this.dom.contextText.textContent = chapter.context;

    // Esconde todos os decks de ação
    this.dom.deckPuzzle.classList.add('hidden');
    this.dom.deckDecision.classList.add('hidden');
    this.dom.deckEpilogue.classList.add('hidden');

    if (chapter.type === 'puzzle') {
      // Fase 1: Quebra-Cabeça da Abertura
      this.dom.deckPuzzle.classList.remove('hidden');
      this.initPuzzle();
    } else if (chapter.type === 'decision') {
      // Fase 2: Decisão Clínica Guiada
      this.dom.deckDecision.classList.remove('hidden');
      this.dom.caseTitle.textContent = `Conduta Clínica: ${chapter.location}`;
      this.initDecisionMode();
    } else if (chapter.type === 'epilogue') {
      // Fase 3: Fechamento do Plantão
      this.dom.deckEpilogue.classList.remove('hidden');
      this.renderEpilogue();
    }
  }

  // ==========================================
  // LÓGICA DO QUEBRA-CABEÇA (CAPÍTULO 0)
  // ==========================================
  initPuzzle() {
    this.puzzleSlots = [null, null, null, null, null];
    this.puzzleBench = [...ANATOMICAL_STEPS].sort(() => Math.random() - 0.5);
    this.dom.puzzleFeedback.className = 'feedback-msg';
    this.dom.puzzleFeedback.innerHTML = '';
    this.renderPuzzle();
  }

  renderPuzzle() {
    // Renderiza os 5 slots
    this.dom.puzzleBoard.innerHTML = '';
    const slotNames = ['1º Passo (Palmas)', '2º Passo (Dorsos)', '3º Passo (Gancho)', '4º Passo (Polegares/Unhas)', '5º Passo (Punhos)'];
    
    this.puzzleSlots.forEach((piece, idx) => {
      const slot = document.createElement('div');
      slot.className = `puzzle-slot ${piece ? 'filled' : ''}`;
      if (piece) {
        slot.innerHTML = `
          <div class="slot-hdr">
            <span>${idx + 1}º Passo</span>
            <button class="slot-btn-remove" title="Retirar">✕</button>
          </div>
          <div class="slot-body">
            <span class="slot-icon">${piece.icon}</span>
            <strong class="slot-title">${piece.title}</strong>
          </div>
        `;
        slot.querySelector('.slot-btn-remove').addEventListener('click', (e) => {
          e.stopPropagation();
          this.removePieceFromSlot(idx);
        });
      } else {
        slot.innerHTML = `
          <div class="slot-hdr"><span>${idx + 1}º Passo</span></div>
          <div class="slot-placeholder">${slotNames[idx].replace(/^\dº Passo /, '')}</div>
        `;
      }
      this.dom.puzzleBoard.appendChild(slot);
    });

    // Renderiza a bancada com as peças soltas
    this.dom.puzzleBench.innerHTML = '';
    this.puzzleBench.forEach(piece => {
      const el = document.createElement('div');
      el.className = 'bench-piece';
      el.innerHTML = `
        <span class="piece-icon">${piece.icon}</span>
        <div class="piece-name">
          <strong>${piece.title}</strong><br>
          <small style="color:var(--text-muted); font-size:0.75rem;">${piece.shortDesc}</small>
        </div>
      `;
      el.addEventListener('click', () => {
        const firstEmptySlot = this.puzzleSlots.findIndex(s => s === null);
        if (firstEmptySlot !== -1) {
          this.placePieceInSlot(piece, firstEmptySlot);
        }
      });
      this.dom.puzzleBench.appendChild(el);
    });
  }

  placePieceInSlot(piece, slotIdx) {
    this.puzzleSlots[slotIdx] = piece;
    this.puzzleBench = this.puzzleBench.filter(p => p.id !== piece.id);
    this.sound.fit();
    this.renderPuzzle();
  }

  removePieceFromSlot(slotIdx) {
    const piece = this.puzzleSlots[slotIdx];
    if (!piece) return;
    this.puzzleSlots[slotIdx] = null;
    this.puzzleBench.push(piece);
    this.sound.click();
    this.renderPuzzle();
  }

  validatePuzzle() {
    if (this.puzzleSlots.some(s => s === null)) {
      this.sound.error();
      this.showFeedback(this.dom.puzzleFeedback, 'error', '⚠️ Encaixe as 5 peças nos slots do quebra-cabeça antes de validar!');
      return;
    }

    const currentOrder = this.puzzleSlots.map(s => s.id);
    const correctOrder = ['step_palms', 'step_dorsum', 'step_hook', 'step_thumbs_nails', 'step_wrists_dry'];
    const isCorrect = currentOrder.every((id, idx) => id === correctOrder[idx]);

    if (isCorrect) {
      this.puzzleSolved = true;
      this.sound.success();
      this.confetti.burst();
      this.showFeedback(this.dom.puzzleFeedback, 'success', '✅ SEQUÊNCIA DE LAVAGEM COM ÁGUA E SABÃO PERFEITA! Palmas ensaboadas, Dorsos, Gancho, Polegares/Unhas e Punhos/Secagem com papel-toalha completados. Primeira higienização do plantão realizada rigorosamente segundo o protocolo da Anvisa. Barreira inicial de 100% ativa. Avançando para o Leito 01!');
      setTimeout(() => this.loadChapter(1), 1800);
    } else {
      this.sound.error();
      this.showFeedback(this.dom.puzzleFeedback, 'error', '❌ Ordem incorreta! Lembre-se da técnica da Anvisa de lavagem com água e sabão: 1º Palmas ensaboadas ➡️ 2º Dorsos e interdigitais ➡️ 3º Dedos em Gancho ➡️ 4º Polegares e Unhas ➡️ 5º Punhos, enxágue e fechar a torneira com o papel-toalha.');
    }
  }

  // ==========================================
  // LÓGICA DA DECISÃO CLÍNICA (CASOS 1 A 5)
  // ==========================================
  initDecisionMode() {
    this.selectedMoment = null;
    this.selectedMethod = null;

    // Reset de botões e cartões
    this.dom.cardStep1.className = 'step-card active';
    this.dom.badgeStep1.className = 'step-badge';
    this.dom.badgeStep1.textContent = 'Selecione uma opção';

    this.dom.cardStep2.className = 'step-card locked';
    this.dom.badgeStep2.className = 'step-badge';
    this.dom.badgeStep2.textContent = 'Aguardando Passo 1';

    this.dom.btnMethodAlcohol.classList.remove('selected');
    this.dom.btnMethodSoap.classList.remove('selected');

    this.dom.decisionFeedback.className = 'feedback-msg';
    this.dom.decisionFeedback.innerHTML = '';
    this.dom.btnConfirmDecision.classList.remove('hidden');
    this.dom.btnNextCase.classList.add('hidden');

    // Renderiza os botões dos 5 momentos
    this.dom.momentsGrid.innerHTML = '';
    WHO_MOMENTS.forEach(m => {
      const btn = document.createElement('button');
      btn.className = 'moment-card';
      btn.dataset.momentId = m.id;
      btn.innerHTML = `
        <span class="moment-icon">${m.icon}</span>
        <div class="moment-info">
          <strong>Momento ${m.num}:</strong>
          <small>${m.title}</small>
        </div>
      `;
      btn.addEventListener('click', () => this.selectMoment(m.id, btn));
      this.dom.momentsGrid.appendChild(btn);
    });
  }

  selectMoment(momentId, btnEl) {
    this.selectedMoment = momentId;
    this.sound.click();

    // Destaque visual do momento selecionado
    this.dom.momentsGrid.querySelectorAll('.moment-card').forEach(b => b.classList.remove('selected'));
    btnEl.classList.add('selected');

    const mObj = WHO_MOMENTS.find(m => m.id === momentId);
    this.dom.cardStep1.className = 'step-card completed';
    this.dom.badgeStep1.className = 'step-badge completed';
    this.dom.badgeStep1.textContent = `✓ Momento ${mObj.num} Selecionado`;

    // Desbloqueia o Passo 2 de forma guiada
    this.dom.cardStep2.className = 'step-card active';
    if (!this.selectedMethod) {
      this.dom.badgeStep2.className = 'step-badge';
      this.dom.badgeStep2.textContent = 'Selecione a técnica';
    }
  }

  selectMethod(method) {
    this.selectedMethod = method;
    this.sound.click();

    this.dom.btnMethodAlcohol.classList.toggle('selected', method === 'alcohol');
    this.dom.btnMethodSoap.classList.toggle('selected', method === 'soap');

    this.dom.cardStep2.className = 'step-card completed';
    this.dom.badgeStep2.className = 'step-badge completed';
    this.dom.badgeStep2.textContent = `✓ ${method === 'alcohol' ? 'Fricção Alcoólica' : 'Água e Sabonete'}`;
  }

  evaluateDecision() {
    const chapter = SHIFT_CHAPTERS[this.currentChapterIndex];
    if (!this.selectedMoment || !this.selectedMethod) {
      this.sound.error();
      this.showFeedback(this.dom.decisionFeedback, 'error', '⚠️ Selecione o <strong>Momento da OMS</strong> e a <strong>técnica de higienização</strong> antes de confirmar!');
      return;
    }

    this.currentCaseAttempts++;
    const isMomentOk = this.selectedMoment === chapter.correctMoment;
    const isMethodOk = this.selectedMethod === chapter.correctMethod;

    if (isMomentOk && isMethodOk) {
      // Acerto Total
      if (this.currentCaseAttempts === 1) this.firstTrySuccesses++;
      this.sound.success();
      this.confetti.burst();

      const html = `
        <strong style="display:block; font-size:1rem; margin-bottom:4px;">✅ CONDUTA DE ENFERMAGEM CORRETA!</strong>
        <div class="eval-breakdown">
          <div class="eval-pill">
            <strong style="color:var(--success);">✓ Momento Apropriado</strong>
            <span>${chapter.momentExplanation}</span>
          </div>
          <div class="eval-pill">
            <strong style="color:var(--success);">✓ Técnica Correta</strong>
            <span>${chapter.methodExplanation}</span>
          </div>
        </div>
      `;
      this.showFeedback(this.dom.decisionFeedback, 'success', html);

      this.dom.btnConfirmDecision.classList.add('hidden');
      this.dom.btnNextCase.classList.remove('hidden');
      this.dom.btnNextCase.textContent = this.currentChapterIndex === 3 
        ? '➡️ Concluir Plantão & Ir para Auditoria' 
        : '➡️ Próximo Leito';
    } else {
      // Erro Didático com Explicação Clara
      this.mistakesCount++;
      this.safetyScore = Math.max(60, this.safetyScore - 8);
      this.dom.safetyDisplay.textContent = `${this.safetyScore}%`;
      this.dom.safetyDisplay.style.color = this.safetyScore >= 85 ? 'var(--success)' : (this.safetyScore >= 70 ? 'var(--warning)' : 'var(--danger)');
      this.sound.error();

      const momentFeedback = isMomentOk 
        ? `<strong style="color:var(--success);">✓ Momento Correto</strong><span>Identificação precisa da oportunidade.</span>`
        : `<strong style="color:var(--danger);">❌ Momento Incorreto</strong><span>Observe o objetivo da ação: protege o paciente contra germes das mãos ou protege o ambiente contra saída de patógenos?</span>`;

      let methodFeedback = '';
      if (isMethodOk) {
        methodFeedback = `<strong style="color:var(--success);">✓ Técnica Correta</strong><span>Insumo adequado à presença ou ausência de sujidade.</span>`;
      } else {
        const detail = chapter.correctMethod === 'soap'
          ? 'Presença de matéria orgânica/secreção visível ou esporos de <em>Clostridioides difficile</em> exige OBRIGATORIAMENTE água e sabonete! O álcool não mata esporos.'
          : 'Sem sujidade visível nas mãos, a fricção alcoólica rápida (20 a 30s) é o padrão ouro preconizado pela Anvisa.';
        methodFeedback = `<strong style="color:var(--danger);">❌ Técnica Incorreta</strong><span>${detail}</span>`;
      }

      const html = `
        <strong style="display:block; font-size:0.95rem; margin-bottom:4px;">❌ RISCO DE QUEBRA DE ASSEPSIA</strong>
        <div class="eval-breakdown">
          <div class="eval-pill">${momentFeedback}</div>
          <div class="eval-pill">${methodFeedback}</div>
        </div>
        <small style="display:block; margin-top:6px; font-weight:600;">Revise suas seleções acima e tente novamente para proteger o leito.</small>
      `;
      this.showFeedback(this.dom.decisionFeedback, 'error', html);
    }
  }

  nextChapter() {
    this.sound.click();
    this.loadChapter(this.currentChapterIndex + 1);
  }

  // ==========================================
  // FASE 3: FECHAMENTO DO PLANTÃO & CERTIFICADO
  // ==========================================
  renderEpilogue() {
    this.sound.victory();
    this.confetti.burst(window.innerWidth / 2, window.innerHeight / 2.5, 120);

    const totalCases = 3;
    this.dom.statFirstTry.textContent = `${this.firstTrySuccesses}/${totalCases}`;
    this.dom.statSafety.textContent = `${this.safetyScore}%`;
    this.dom.statSafety.style.color = this.safetyScore >= 85 ? 'var(--success)' : (this.safetyScore >= 70 ? 'var(--warning)' : 'var(--danger)');

    const irasRisk = this.mistakesCount === 0 ? '0,0% 🛡️' : `${(this.mistakesCount * 1.5).toFixed(1)}%`;
    this.dom.statIras.textContent = irasRisk;
    this.dom.statIras.style.color = this.mistakesCount === 0 ? 'var(--success)' : 'var(--warning)';

    let note = '';
    if (this.safetyScore >= 90) {
      note = 'Desempenho de excelência! O técnico Lucas aplicou com rigor absoluto os 5 Momentos e diferenciou com perfeição o uso obrigatório de água e sabão no caso de Clostridioides difficile e nos fluidos corporais. Selo Ouro de Biossegurança concedido pela CCIH!';
    } else if (this.safetyScore >= 75) {
      note = 'Plantão concluído com segurança satisfatória. Pequenas hesitações foram sanadas durante o turno. Lembre-se sempre de que matéria orgânica e esporos bacterianos jamais podem ser higienizados apenas com álcool.';
    } else {
      note = 'Plantão finalizado com alertas de risco registrados pela auditoria. Recomenda-se consulta ao Manual da Anvisa para reforçar as diretrizes oficiais de controle infeccioso.';
    }
    this.dom.ccihReportText.textContent = note;
  }

  openCertificate() {
    this.dom.certBadgeSteps.textContent = this.puzzleSolved ? '100% Validado' : 'Validado em Ronda';
    this.dom.certBadgeSafety.textContent = `${this.safetyScore}%`;
    this.dom.modalCert.classList.remove('hidden');
    this.sound.victory();
    this.confetti.burst();
  }

  showFeedback(el, type, html) {
    el.className = `feedback-msg show ${type}`;
    el.innerHTML = html;
  }
}

// Inicialização automática quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
  window.hospitalGame = new HospitalPlantaoGame();
});
