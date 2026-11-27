/**
 * GAME CONTROLLER 3.0 - LIMPO, CLEAN E BASEADO NO CADERNO DA ANVISA
 * Sem divisão de turnos. Foco total em:
 * 1. Etapas da Técnica (Fricção Alcoólica e Água e Sabão)
 * 2. Os 5 Momentos da Anvisa / OMS
 */

class HospitalGameController {
  constructor() {
    this.audio = window.hospitalAudio;
    this.puzzles = new window.HospitalPuzzlesEngine(this.audio);

    this.currentTab = 'STEPS'; // STEPS, MOMENTS, CERTIFICATE
    this.stepsCompleted = { alcohol: false, soap: false };
    this.momentsScore = 0;

    this.dom = {};
  }

  init(domElements) {
    this.dom = domElements;
    this.bindEvents();
    
    // Iniciar na primeira aba (Etapas da Técnica)
    this.puzzles.initSteps(this.dom.stepsContainer, this.dom.stepsFeedback, 'alcohol');
    this.puzzles.initMomentsGuide(this.dom.momentsGuideContainer);
    this.puzzles.initMomentsQuiz(this.dom.quizScenarioBox, this.dom.quizOptionsBox, this.dom.quizFeedbackBox);

    // Callbacks
    this.puzzles.onStepCompleted = (method) => {
      this.stepsCompleted[method] = true;
      this.updateProgressBadge();
    };

    this.puzzles.onQuizCompleted = (score) => {
      this.momentsScore = score;
      this.updateProgressBadge();
    };
  }

  bindEvents() {
    // Alternar Abas Principais
    this.dom.tabStepsBtn.addEventListener('click', () => this.switchTab('STEPS'));
    this.dom.tabMomentsBtn.addEventListener('click', () => this.switchTab('MOMENTS'));
    this.dom.tabCertBtn.addEventListener('click', () => this.switchTab('CERTIFICATE'));

    // Alternar Método nas Etapas (Álcool vs Sabão)
    this.dom.btnMethodAlcohol.addEventListener('click', () => {
      this.dom.btnMethodAlcohol.classList.add('active');
      this.dom.btnMethodSoap.classList.remove('active');
      this.puzzles.initSteps(this.dom.stepsContainer, this.dom.stepsFeedback, 'alcohol');
      this.audio.playMonitorBeep(750, 0.05);
    });

    this.dom.btnMethodSoap.addEventListener('click', () => {
      this.dom.btnMethodSoap.classList.add('active');
      this.dom.btnMethodAlcohol.classList.remove('active');
      this.puzzles.initSteps(this.dom.stepsContainer, this.dom.stepsFeedback, 'soap');
      this.audio.playMonitorBeep(750, 0.05);
    });

    // Validar Etapas
    this.dom.btnVerifySteps.addEventListener('click', () => {
      this.puzzles.checkStepsOrder(this.dom.stepsFeedback);
    });

    // Alternar entre Guia dos 5 Momentos e Quiz
    if (this.dom.btnSubGuide && this.dom.btnSubQuiz) {
      this.dom.btnSubGuide.addEventListener('click', () => {
        this.dom.btnSubGuide.classList.add('active');
        this.dom.btnSubQuiz.classList.remove('active');
        this.dom.boxMomentsGuide.classList.remove('hidden');
        this.dom.boxMomentsQuiz.classList.add('hidden');
        this.audio.playMonitorBeep(800, 0.05);
      });

      this.dom.btnSubQuiz.addEventListener('click', () => {
        this.dom.btnSubQuiz.classList.add('active');
        this.dom.btnSubGuide.classList.remove('active');
        this.dom.boxMomentsQuiz.classList.remove('hidden');
        this.dom.boxMomentsGuide.classList.add('hidden');
        this.puzzles.initMomentsQuiz(this.dom.quizScenarioBox, this.dom.quizOptionsBox, this.dom.quizFeedbackBox);
        this.audio.playMonitorBeep(800, 0.05);
      });
    }

    // Reiniciar Simulação no Certificado
    if (this.dom.btnRestartAll) {
      this.dom.btnRestartAll.addEventListener('click', () => {
        this.stepsCompleted = { alcohol: false, soap: false };
        this.momentsScore = 0;
        this.switchTab('STEPS');
        this.puzzles.initSteps(this.dom.stepsContainer, this.dom.stepsFeedback, 'alcohol');
      });
    }
  }

  switchTab(tab) {
    this.currentTab = tab;
    this.audio.playMonitorBeep(850, 0.05);

    this.dom.tabStepsBtn.classList.remove('active');
    this.dom.tabMomentsBtn.classList.remove('active');
    this.dom.tabCertBtn.classList.remove('active');

    this.dom.sectionSteps.classList.add('hidden');
    this.dom.sectionMoments.classList.add('hidden');
    this.dom.sectionCertificate.classList.add('hidden');

    if (tab === 'STEPS') {
      this.dom.tabStepsBtn.classList.add('active');
      this.dom.sectionSteps.classList.remove('hidden');
    } else if (tab === 'MOMENTS') {
      this.dom.tabMomentsBtn.classList.add('active');
      this.dom.sectionMoments.classList.remove('hidden');
    } else if (tab === 'CERTIFICATE') {
      this.dom.tabCertBtn.classList.add('active');
      this.dom.sectionCertificate.classList.remove('hidden');
      this.renderCertificate();
    }
  }

  updateProgressBadge() {
    let completedCount = 0;
    if (this.stepsCompleted.alcohol) completedCount++;
    if (this.stepsCompleted.soap) completedCount++;
    if (this.momentsScore >= 4) completedCount++;

    if (this.dom.badgeProgressText) {
      this.dom.badgeProgressText.textContent = `${completedCount}/3 Concluídos`;
    }
  }

  renderCertificate() {
    const isStepsOk = this.stepsCompleted.alcohol || this.stepsCompleted.soap;
    const isMomentsOk = this.momentsScore >= 3;

    this.dom.certStepsStatus.textContent = isStepsOk ? '100% Validado' : 'Pendente';
    this.dom.certStepsStatus.style.color = isStepsOk ? '#10b981' : '#f59e0b';

    this.dom.certMomentsScore.textContent = `${this.momentsScore * 20}%`;
    this.dom.certMomentsScore.style.color = isMomentsOk ? '#10b981' : '#f59e0b';

    const isAllPassed = isStepsOk && isMomentsOk;
    this.dom.certSealTitle.textContent = isAllPassed 
      ? '🏅 Selo de Proficiência em Higiene das Mãos (Anvisa / OMS)' 
      : '📋 Em Andamento - Conclua as Etapas e Momentos';
    
    if (isAllPassed) {
      this.audio.playVictory();
    }
  }
}

window.HospitalGameController = HospitalGameController;
