# 🧼 O Plantão da Assepsia: A Jornada do Téc. Lucas
### Simulador Clínico & Storytelling em Enfermagem • Anvisa / Ministério da Saúde / OMS

> **Referência Oficial:**  
> *Série Segurança do Paciente e Qualidade em Serviços de Saúde: Caderno de Higienização das Mãos em Serviços de Saúde* (Anvisa / OPAS / OMS).

---

## 🚀 Como Executar

- Abra **[index.html](file:///c:/Users/samue/Downloads/jogo/index.html)** diretamente no seu navegador; ou
- Acesse **[http://localhost:8000](http://localhost:8000)** (servidor local ativo).
- Funciona 100% offline, em qualquer dispositivo (desktop, tablet ou celular), sem dependências externas.

---

## 📖 A Nova Abordagem (Storytelling em 1º Lugar)

O jogo coloca o jogador na rotina real de um **Técnico de Enfermagem (Lucas Silva)** em um plantão hospitalar de 12 horas (das 07:00h às 19:00h):

1. **Fase 1 • Abertura do Turno (07:00h):**
   - Diálogo com a Enfª. Clara (Supervisora).
   - **Quebra-Cabeça Anatômico da Técnica:** Encaixe das 5 etapas da fricção alcoólica (*Palmas ➡️ Dorsos e Interdigitais ➡️ Gancho/Articulações ➡️ Polegares e Unhas ➡️ Punhos e Secagem Natural*) para carregar 100% de assepsia inicial.
   - Opção de iniciar imediatamente a ronda clínica com o botão *⚡ Pular para a Ronda*.

2. **Fase 2 • Ronda Clínica dos Leitos (08:30h às 18:15h):**
   - Casos reais de enfermaria e semi-intensiva (Sr. Geraldo, Dna. Tereza, Carlos, Dna. Zilda e Alarme da Bomba de Infusão).
   - **Fluxo Guiado em 2 Passos:**
     - **Passo 1:** Seleção do Momento correto entre os **5 Momentos da OMS**.
     - **Passo 2:** Escolha da técnica mandatória da Anvisa (**🧴 Fricção Alcoólica** vs. **🚰 Água e Sabonete Líquido**).
   - **Feedback Didático Duplo:** Explica individualmente cada acerto e cada erro, destacando as regras de sujidade visível, fluidos corporais e esporos de *Clostridioides difficile*.

3. **Fase 3 • Encerramento & Parecer da CCIH (19:00h):**
   - Auditoria pela Dra. Helena (Comissão de Controle de Infecção Hospitalar).
   - Estatísticas reais baseadas no desempenho do jogador: casos de 1ª tentativa, índice de biossegurança e incidência de risco de IRAS.
   - **Certificado Oficial de Conformidade Técnica:** Visualização e impressão/salvamento em PDF.

---

## 🛠️ Arquitetura do Projeto (100% Limpa)

- `index.html`: Interface visual novel moderna, sem scripts ou abas concorrentes.
- `style.css`: Estilização compacta, responsiva e institucional.
- `app.js`: Código ES6+ único, contendo áudio Web Audio API nativo, confetes em canvas e lógica clínica da Anvisa/OMS.
- `images/`: Ilustrações exclusivas do protagonista e da enfermaria hospitalar.
