/**
 * PUZZLES ENGINE 3.2 - 5 ETAPAS ANATÔMICAS ESSENCIAIS & OS 5 MOMENTOS
 * Drag and Drop ultra fluído nos 5 passos da Anvisa.
 */

class HospitalPuzzlesEngine {
  constructor(audioEngine) {
    this.audio = audioEngine;
    
    // Trilha 1: 5 Etapas
    this.currentMethod = 'alcohol'; // 'alcohol' ou 'soap'
    this.currentStepsOrder = [];
    this.draggedIndex = null;
    
    // Trilha 2: 5 Momentos Quiz
    this.quizIndex = 0;
    this.quizScore = 0;

    this.onStepCompleted = null;
    this.onQuizCompleted = null;
  }

  // ================= TRILHA 1: 5 ETAPAS COM DRAG AND DROP ================= //

  initSteps(containerEl, feedbackEl, method = 'alcohol') {
    this.currentMethod = method;
    const data = window.STEPS_DATA[method];
    // Inicia embaralhado
    this.currentStepsOrder = [...data.steps].sort(() => 0.5 - Math.random());
    this.renderSteps(containerEl, feedbackEl);
  }

  renderSteps(containerEl, feedbackEl) {
    containerEl.innerHTML = '';
    const data = window.STEPS_DATA[this.currentMethod];

    feedbackEl.innerHTML = `🖐️ <strong>Arraste os 5 passos</strong> para ordenar a sequência da Anvisa (${data.duration}):`;
    feedbackEl.className = 'feedback-box show';
    feedbackEl.style.background = '#f8fafc';
    feedbackEl.style.borderColor = '#e2e8f0';
    feedbackEl.style.color = '#334155';

    this.currentStepsOrder.forEach((step, index) => {
      const card = document.createElement('div');
      card.className = 'step-row-card';
      card.draggable = true;
      card.dataset.index = index;

      card.innerHTML = `
        <div class="drag-handle" title="Segure e arraste para reordenar">⠿</div>
        <div class="step-badge">${index + 1}</div>
        <div class="step-content">
          <h4>${step.icon} ${step.title}</h4>
          <p>${step.desc}</p>
        </div>
        <div class="step-actions">
          <button class="btn-step-move btn-up" ${index === 0 ? 'disabled' : ''} title="Mover para cima">⬆️</button>
          <button class="btn-step-move btn-down" ${index === this.currentStepsOrder.length - 1 ? 'disabled' : ''} title="Mover para baixo">⬇️</button>
        </div>
      `;

      // Setas Manuais
      card.querySelector('.btn-up').addEventListener('click', (e) => {
        e.stopPropagation();
        if (index > 0) {
          this.swapSteps(index, index - 1);
          this.renderSteps(containerEl, feedbackEl);
        }
      });

      card.querySelector('.btn-down').addEventListener('click', (e) => {
        e.stopPropagation();
        if (index < this.currentStepsOrder.length - 1) {
          this.swapSteps(index, index + 1);
          this.renderSteps(containerEl, feedbackEl);
        }
      });

      // Drag and Drop Nativo
      card.addEventListener('dragstart', (e) => {
        this.draggedIndex = index;
        card.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', index);
      });

      card.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        if (this.draggedIndex !== null && this.draggedIndex !== index) {
          card.classList.add('drag-over');
        }
      });

      card.addEventListener('dragleave', () => {
        card.classList.remove('drag-over');
      });

      card.addEventListener('drop', (e) => {
        e.preventDefault();
        card.classList.remove('drag-over');
        if (this.draggedIndex !== null && this.draggedIndex !== index) {
          const item = this.currentStepsOrder.splice(this.draggedIndex, 1)[0];
          this.currentStepsOrder.splice(index, 0, item);
          this.audio.playPuzzleSnap();
          this.draggedIndex = null;
          this.renderSteps(containerEl, feedbackEl);
        }
      });

      card.addEventListener('dragend', () => {
        card.classList.remove('dragging');
        document.querySelectorAll('.step-row-card').forEach(c => c.classList.remove('drag-over'));
        this.draggedIndex = null;
      });

      // Touch para Celular / Tablet
      let touchStartY = 0;
      card.addEventListener('touchstart', (e) => {
        touchStartY = e.touches[0].clientY;
        this.draggedIndex = index;
      }, { passive: true });

      card.addEventListener('touchend', (e) => {
        const touchEndY = e.changedTouches[0].clientY;
        const diffY = touchEndY - touchStartY;
        if (diffY < -35 && index > 0) {
          this.swapSteps(index, index - 1);
          this.renderSteps(containerEl, feedbackEl);
        } else if (diffY > 35 && index < this.currentStepsOrder.length - 1) {
          this.swapSteps(index, index + 1);
          this.renderSteps(containerEl, feedbackEl);
        }
        this.draggedIndex = null;
      }, { passive: true });

      containerEl.appendChild(card);
    });
  }

  swapSteps(i, j) {
    const temp = this.currentStepsOrder[i];
    this.currentStepsOrder[i] = this.currentStepsOrder[j];
    this.currentStepsOrder[j] = temp;
    this.audio.playPuzzleSnap();
  }

  checkStepsOrder(feedbackEl) {
    const data = window.STEPS_DATA[this.currentMethod];
    const target = data.correctOrder;
    const current = this.currentStepsOrder.map(s => s.id);
    let isCorrect = true;

    for (let i = 0; i < target.length; i++) {
      if (target[i] !== current[i]) {
        isCorrect = false;
        break;
      }
    }

    if (isCorrect) {
      this.audio.playSuccess();
      feedbackEl.innerHTML = `🎉 PERFEITO! 5 Passos validados com sucesso conforme o Caderno da Anvisa! (1. Palmas ➡️ 2. Dorsos/Espaços ➡️ 3. Gancho ➡️ 4. Polegares/Unhas ➡️ 5. Punhos/Secagem).`;
      feedbackEl.className = 'feedback-box show success';
      if (this.onStepCompleted) this.onStepCompleted(this.currentMethod, 100);
      return true;
    } else {
      this.audio.playErrorBuzzer();
      feedbackEl.innerHTML = `❌ Sequência incorreta! A ordem anatômica da Anvisa é: 1º Palmas ➡️ 2º Dorsos e espaços ➡️ 3º Dorso dos dedos (gancho) ➡️ 4º Polegares e unhas ➡️ 5º Punhos e secagem.`;
      feedbackEl.className = 'feedback-box show error';
      return false;
    }
  }

  // ================= TRILHA 2: OS 5 MOMENTOS ================= //

  initMomentsGuide(containerEl) {
    containerEl.innerHTML = '';
    window.FIVE_MOMENTS_DATA.forEach(m => {
      const card = document.createElement('div');
      card.className = 'moment-card';
      card.innerHTML = `
        <div class="moment-title-bar">
          <h4>${m.icon} ${m.momentTitle}</h4>
          <span class="moment-number-pill">Momento ${m.number}</span>
        </div>
        <p class="moment-desc"><strong>Objetivo:</strong> ${m.objective}</p>
        <p class="moment-desc"><strong>Quando higienizar:</strong> ${m.when}</p>
        <div style="background:var(--bg-subtle); padding:10px 14px; border-radius:8px; font-size:0.85rem; color:#334155;">
          <strong>Exemplos Clínicos:</strong>
          <ul style="margin-left:20px; margin-top:4px;">
            ${m.clinicalExamples.map(ex => `<li>${ex}</li>`).join('')}
          </ul>
        </div>
        <small style="color:var(--primary); font-weight:700;">🌐 Conceito da Anvisa: ${m.zoneConcept}</small>
      `;
      containerEl.appendChild(card);
    });
  }

  initMomentsQuiz(scenarioBoxEl, optionsBoxEl, feedbackBoxEl) {
    this.quizIndex = 0;
    this.quizScore = 0;
    this.renderQuizScenario(scenarioBoxEl, optionsBoxEl, feedbackBoxEl);
  }

  renderQuizScenario(scenarioBoxEl, optionsBoxEl, feedbackBoxEl) {
    const list = window.MOMENTS_QUIZ_SCENARIOS;
    if (this.quizIndex >= list.length) {
      scenarioBoxEl.innerHTML = `
        <div style="text-align:center; padding:20px;">
          <h3 style="color:#0369a1; font-size:1.3rem;">🎉 Simulação dos 5 Momentos Concluída!</h3>
          <p style="font-size:1rem; margin-top:6px; color:#334155;">Você acertou <strong>${this.quizScore} de ${list.length}</strong> situações clínicas da Anvisa.</p>
        </div>
      `;
      optionsBoxEl.innerHTML = '';
      feedbackBoxEl.className = 'feedback-box show success';
      feedbackBoxEl.innerHTML = 'Parabéns! Sua identificação dos 5 Momentos protege o paciente na transição de zonas de cuidado!';
      if (this.onQuizCompleted) this.onQuizCompleted(this.quizScore);
      return;
    }

    const item = list[this.quizIndex];
    scenarioBoxEl.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <span style="font-size:0.8rem; font-weight:800; color:var(--primary); text-transform:uppercase;">Cenário ${this.quizIndex + 1} de ${list.length}</span>
        <span style="font-size:0.85rem; font-weight:bold; color:var(--text-muted);">Pontos: ${this.quizScore * 20}%</span>
      </div>
      <h3 style="font-size:1.15rem; color:#0f172a; margin-bottom:12px;">"${item.scenario}"</h3>
      <p style="font-size:0.92rem; color:#475569; font-weight:600;">Segundo a Anvisa / OMS, qual dos 5 Momentos se aplica obrigatoriamente aqui?</p>
    `;

    feedbackBoxEl.className = 'feedback-box';
    feedbackBoxEl.innerHTML = '';

    optionsBoxEl.innerHTML = '';
    window.FIVE_MOMENTS_DATA.forEach(m => {
      const btn = document.createElement('button');
      btn.className = 'case-opt-btn';
      btn.style.padding = '10px 16px';
      btn.innerHTML = `<strong>${m.number})</strong> ${m.momentTitle}`;
      btn.addEventListener('click', () => {
        this.evaluateQuizAnswer(m.id, item, feedbackBoxEl, scenarioBoxEl, optionsBoxEl);
      });
      optionsBoxEl.appendChild(btn);
    });
  }

  evaluateQuizAnswer(selectedId, currentScenario, feedbackBoxEl, scenarioBoxEl, optionsBoxEl) {
    const isCorrect = (selectedId === currentScenario.correctMomentId);
    if (isCorrect) {
      this.audio.playSuccess();
      this.quizScore++;
      feedbackBoxEl.className = 'feedback-box show success';
      feedbackBoxEl.innerHTML = `✅ CORRETO! ${currentScenario.explanation}`;
    } else {
      this.audio.playErrorBuzzer();
      feedbackBoxEl.className = 'feedback-box show error';
      feedbackBoxEl.innerHTML = `❌ ATENÇÃO! ${currentScenario.explanation}`;
    }

    setTimeout(() => {
      this.quizIndex++;
      this.renderQuizScenario(scenarioBoxEl, optionsBoxEl, feedbackBoxEl);
    }, 2400);
  }
}

window.HospitalPuzzlesEngine = HospitalPuzzlesEngine;
