document.addEventListener('DOMContentLoaded', () => {
    // Referências existentes
    const quizContainer = document.getElementById('quiz-container');
    const startScreen = document.getElementById('start-screen');
    const startButton = document.getElementById('start-button');
    const questionText = document.getElementById('question-text');
    const optionsContainer = document.getElementById('options-container');
    const difficultyLabel = document.getElementById('difficulty-label');
    const feedbackMessage = document.getElementById('feedback-message');
    const nextButton = document.getElementById('next-button');
    const progressBar = document.getElementById('progress-bar');
    const currentLevelSpan = document.getElementById('current-level');
    const neededAnswersSpan = document.getElementById('needed-answers');
    const rewardDisplay = document.getElementById('reward-display');

    // NOVAS REFERÊNCIAS
    const triumphScreen = document.getElementById('triumph-screen');
    const initialsForm = document.getElementById('initials-form');
    const userInitialsInput = document.getElementById('user-initials');
    const resultsScreen = document.getElementById('results-screen');
    const finalMessage = document.getElementById('final-message');
    const displayInitials = document.getElementById('display-initials');
    const restartButton = document.getElementById('restart-button');
    const confettiContainer = document.getElementById('confetti-container');

    let allQuestions = [];
    let availableQuestions = [];
    let currentQuestion = null;
    
    // MUDANÇA: Usaremos APENAS UMA meta de 9 acertos
    let questionsAnswered = 0;
    const TOTAL_QUESTIONS_TO_TRIUMPH = 9;

    function showStartScreen() {
        startScreen.classList.remove('hidden');
        quizContainer.classList.add('hidden');
        triumphScreen.classList.add('hidden');
        resultsScreen.classList.add('hidden');
        confettiContainer.classList.add('hidden');
        confettiContainer.innerHTML = '';
    }

    function showQuiz() {
        startScreen.classList.add('hidden');
        quizContainer.classList.remove('hidden');
    }

    function showTriumphScreen() {
        quizContainer.classList.add('hidden');
        triumphScreen.classList.remove('hidden');
        initialsForm.classList.remove('hidden');
        resultsScreen.classList.add('hidden');
        
        // Limita a 3 caracteres maiúsculos
        userInitialsInput.value = '';
        userInitialsInput.addEventListener('input', () => {
             userInitialsInput.value = userInitialsInput.value.toUpperCase().slice(0, 3);
        });
    }

    function startGame() {
        showQuiz();
        startNewGame();
    }

    async function loadQuestions() {
        try {
            const response = await fetch('questions.json');
            allQuestions = await response.json();
            showStartScreen();
        } catch (error) {
            questionText.textContent = "Erro ao carregar as perguntas.";
            showQuiz();
        }
    }

    function startNewGame() {
        availableQuestions = [...allQuestions];
        questionsAnswered = 0;
        updateProgressDisplay();
        loadNextQuestion();
    }

    function loadNextQuestion() {
        // Lógica de recomeço caso acabem as perguntas (Mantida por segurança)
        if (availableQuestions.length === 0) {
            questionText.textContent = "Parabéns! Você respondeu todas as perguntas.";
            optionsContainer.innerHTML = '';
            nextButton.classList.add('hidden');
            setTimeout(showStartScreen, 3000);
            return;
        }

        const randomIndex = Math.floor(Math.random() * availableQuestions.length);
        currentQuestion = availableQuestions.splice(randomIndex, 1)[0]; 
        
        optionsContainer.innerHTML = '';
        feedbackMessage.classList.add('hidden');
        nextButton.classList.add('hidden');
        rewardDisplay.classList.add('hidden');

        questionText.textContent = currentQuestion.question;
        // Simplificando o display de nível para o total de acertos
        difficultyLabel.textContent = `Matéria: ${currentQuestion.subject} | Dificuldade: ${currentQuestion.difficulty}`;

        currentQuestion.options.forEach(option => {
            const button = document.createElement('button');
            button.textContent = option;
            button.classList.add('option-button');
            button.addEventListener('click', () => checkAnswer(button, option));
            optionsContainer.appendChild(button);
        });
    }

    function checkAnswer(selectedButton, selectedOption) {
        Array.from(optionsContainer.children).forEach(button => {
            button.disabled = true;
        });

        const isCorrect = selectedOption === currentQuestion.answer;

        if (isCorrect) {
            selectedButton.classList.add('correct');
            feedbackMessage.textContent = "✅ Correto! Excelente trabalho!";
            feedbackMessage.classList.remove('incorrect', 'hidden');
            feedbackMessage.classList.add('correct');
            
            questionsAnswered++;
            rewardDisplay.innerHTML = `Recompensa: ${currentQuestion.reward}`;
            rewardDisplay.classList.remove('hidden');
            
            updateProgressDisplay();

            if (questionsAnswered >= TOTAL_QUESTIONS_TO_TRIUMPH) {
                // TRIUNFO!
                nextButton.classList.add('hidden');
                setTimeout(showTriumphScreen, 1500);
            } else {
                nextButton.classList.remove('hidden');
            }

        } else {
            // ERRO: Zera o progresso e retorna ao início
            selectedButton.classList.add('incorrect');
            
            Array.from(optionsContainer.children).forEach(button => {
                if (button.textContent === currentQuestion.answer) {
                    button.classList.add('correct');
                }
            });

            feedbackMessage.textContent = `❌ Errado! Seu progresso foi zerado! A resposta correta era: ${currentQuestion.answer}.`;
            feedbackMessage.classList.remove('correct', 'hidden');
            feedbackMessage.classList.add('incorrect');
            
            nextButton.classList.remove('hidden');
            nextButton.textContent = "RECOMEÇAR QUEST";

            // Novo listener para o botão de RECOMEÇAR
            nextButton.addEventListener('click', () => {
                nextButton.textContent = "Próxima Quest! 🚀";
                showStartScreen();
            }, { once: true });
        }
    }

    function updateProgressDisplay() {
        const progressPercent = (questionsAnswered / TOTAL_QUESTIONS_TO_TRIUMPH) * 100;
        progressBar.style.width = `${progressPercent}%`;
        progressBar.textContent = `${questionsAnswered}/${TOTAL_QUESTIONS_TO_TRIUMPH}`;
        currentLevelSpan.textContent = "1"; // Mantendo o nível fixo
        neededAnswersSpan.textContent = TOTAL_QUESTIONS_TO_TRIUMPH - questionsAnswered;
        
        if (questionsAnswered >= TOTAL_QUESTIONS_TO_TRIUMPH) {
             progressBar.textContent = 'TRIUNFO!';
        }
    }

    function generateConfetti() {
        confettiContainer.classList.remove('hidden');
        for (let i = 0; i < 50; i++) { // Gera 50 confetes
            const confetti = document.createElement('div');
            confetti.classList.add('confetti');
            
            // Posição aleatória no topo
            confetti.style.left = `${Math.random() * 100}vw`; 
            
            // Atraso de animação e duração aleatória
            confetti.style.animationDelay = `${Math.random() * 2}s`;
            confetti.style.animationDuration = `${4 + Math.random() * 3}s`;

            confettiContainer.appendChild(confetti);
        }
    }
    
    // --- EVENT LISTENERS ---

    startButton.addEventListener('click', startGame);
    nextButton.addEventListener('click', loadNextQuestion); 
    restartButton.addEventListener('click', showStartScreen);

    // Lógica para submissão das iniciais
    initialsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const initials = userInitialsInput.value.trim().toUpperCase();

        if (initials.length === 3) {
            // Oculta o formulário, mostra os resultados e inicia a animação
            initialsForm.classList.add('hidden');
            resultsScreen.classList.remove('hidden');
            displayInitials.textContent = initials;
            finalMessage.textContent = `Parabéns, ${initials}!`;
            
            generateConfetti();
        } else {
            alert("Por favor, insira exatamente 3 letras.");
        }
    });

    loadQuestions();
});