/**
 * app.js
 * Main application logic, screen routing, and event delegation
 */

// ============================================================================
// Application State
// ============================================================================

let currentQuiz = null;
let currentChallenge = null;
let currentEditingQuestionIndex = null;

// ============================================================================
// Initialization
// ============================================================================

/**
 * Initialize the application
 */
function initApp() {
    console.log('Initializing TreasureQuiz application...');
    
    // Check for saved quiz in session/URL parameters
    const savedQuizId = getSessionQuizId();
    
    if (savedQuizId) {
        const loadedQuiz = loadQuiz(savedQuizId);
        if (loadedQuiz) {
            currentQuiz = loadedQuiz;
            showScreen('editor');
            updateQuizEditor();
            console.log('Loaded saved quiz:', loadedQuiz.name);
            return;
        }
    }
    
    // Show home screen
    showScreen('home');
}

/**
 * Get quiz ID from session storage (if exists)
 * @private
 * @returns {string|null}
 */
function getSessionQuizId() {
    try {
        // Try to get from sessionStorage first (for quick reload)
        const sessionId = sessionStorage.getItem('currentQuizId');
        if (sessionId) {
            return sessionId;
        }
    } catch (e) {
        // sessionStorage might not be available
    }
    return null;
}

/**
 * Set quiz ID in session storage
 * @private
 * @param {string|null} quizId
 */
function setSessionQuizId(quizId) {
    try {
        if (quizId) {
            sessionStorage.setItem('currentQuizId', quizId);
        } else {
            sessionStorage.removeItem('currentQuizId');
        }
    } catch (e) {
        // sessionStorage might not be available
    }
}

// ============================================================================
// Screen Management
// ============================================================================

/**
 * Show a specific screen and hide others
 * @param {string} screenName - Screen ID: 'home', 'editor', 'review', 'game', 'results'
 */
function showScreen(screenName) {
    const screens = ['home', 'editor', 'review', 'game', 'results'];
    
    screens.forEach(screen => {
        const element = document.getElementById(`screen-${screen}`);
        if (element) {
            element.classList.remove('active');
        }
    });
    
    const targetScreen = document.getElementById(`screen-${screenName}`);
    if (targetScreen) {
        targetScreen.classList.add('active');
    }
}

// ============================================================================
// Event Listeners Setup
// ============================================================================

/**
 * Attach all event listeners
 */
function attachEventListeners() {
    // Home Screen
    const btnCreateQuiz = document.getElementById('btn-create-quiz');
    if (btnCreateQuiz) {
        btnCreateQuiz.addEventListener('click', handleCreateQuiz);
    }

    // Quiz Editor Screen
    const btnAddQuestion = document.getElementById('btn-add-question');
    if (btnAddQuestion) {
        btnAddQuestion.addEventListener('click', handleAddQuestion);
    }

    const btnSaveQuestion = document.getElementById('btn-save-question');
    if (btnSaveQuestion) {
        btnSaveQuestion.addEventListener('click', handleSaveQuestion);
    }

    const btnCancelQuestion = document.getElementById('btn-cancel-question');
    if (btnCancelQuestion) {
        btnCancelQuestion.addEventListener('click', handleCancelQuestion);
    }

    const btnDeleteQuestion = document.getElementById('btn-delete-question');
    if (btnDeleteQuestion) {
        btnDeleteQuestion.addEventListener('click', handleDeleteQuestion);
    }

    const btnSaveQuiz = document.getElementById('btn-save-quiz');
    if (btnSaveQuiz) {
        btnSaveQuiz.addEventListener('click', handleSaveQuiz);
    }

    const btnCancelQuiz = document.getElementById('btn-cancel-quiz');
    if (btnCancelQuiz) {
        btnCancelQuiz.addEventListener('click', handleCancelQuiz);
    }

    const questionsList = document.getElementById('questions-list');
    if (questionsList) {
        questionsList.addEventListener('click', handleQuestionListClick);
    }

    // Review Screen
    const btnEditQuizReview = document.getElementById('btn-edit-quiz-review');
    if (btnEditQuizReview) {
        btnEditQuizReview.addEventListener('click', handleEditQuizReview);
    }

    const btnStartChallenge = document.getElementById('btn-start-challenge');
    if (btnStartChallenge) {
        btnStartChallenge.addEventListener('click', handleStartChallenge);
    }

    // Game Screen
    const optionRadios = document.querySelectorAll('input[name="answer"]');
    optionRadios.forEach(radio => {
        radio.addEventListener('change', handleOptionSelect);
    });

    const btnConfirmAnswer = document.getElementById('btn-confirm-answer');
    if (btnConfirmAnswer) {
        btnConfirmAnswer.addEventListener('click', handleConfirmAnswer);
    }

    const btnNextQuestion = document.getElementById('btn-next-question');
    if (btnNextQuestion) {
        btnNextQuestion.addEventListener('click', handleNextQuestion);
    }

    // Results Screen
    const btnPlayAgain = document.getElementById('btn-play-again');
    if (btnPlayAgain) {
        btnPlayAgain.addEventListener('click', handlePlayAgain);
    }

    const btnOpenTreasure = document.getElementById('btn-open-treasure');
    if (btnOpenTreasure) {
        btnOpenTreasure.addEventListener('click', handleOpenTreasure);
    }

    const btnHome = document.getElementById('btn-home');
    if (btnHome) {
        btnHome.addEventListener('click', handleGoHome);
    }
}

// ============================================================================
// Home Screen Handlers
// ============================================================================

/**
 * Handle "Create New Quiz" button click
 */
function handleCreateQuiz() {
    currentQuiz = createQuiz('');
    currentEditingQuestionIndex = null;
    showScreen('editor');
    updateQuizEditor();
    
    // Focus on quiz name field
    setTimeout(() => {
        const nameInput = document.getElementById('quiz-name');
        if (nameInput) nameInput.focus();
    }, 100);
}

// ============================================================================
// Quiz Editor Screen Handlers
// ============================================================================

/**
 * Update the quiz editor UI with current quiz data
 */
function updateQuizEditor() {
    if (!currentQuiz) return;

    // Update quiz name
    const nameInput = document.getElementById('quiz-name');
    if (nameInput) {
        nameInput.value = currentQuiz.name;
    }

    // Update questions list
    updateQuestionsList();
}

/**
 * Update the questions list display
 */
function updateQuestionsList() {
    if (!currentQuiz) return;

    const list = document.getElementById('questions-list');
    if (!list) return;

    if (currentQuiz.questions.length === 0) {
        list.innerHTML = '<div class="no-questions">尚無問題。點擊「添加問題」開始。</div>';
        return;
    }

    list.innerHTML = currentQuiz.questions.map((question, index) => `
        <div class="question-item" data-index="${index}">
            <div class="question-item-text">
                <div class="question-item-number">問題 ${index + 1}</div>
                <div>${escapeHtml(question.text)}</div>
            </div>
            <button class="question-item-delete" data-index="${index}">刪除</button>
        </div>
    `).join('');
}

/**
 * Handle question list click (edit question)
 */
function handleQuestionListClick(event) {
    const deleteBtn = event.target.closest('.question-item-delete');
    if (deleteBtn) {
        event.stopPropagation();
        const index = parseInt(deleteBtn.getAttribute('data-index'), 10);
        handleDeleteQuestionDirect(index);
        return;
    }

    const questionItem = event.target.closest('.question-item');
    if (questionItem) {
        const index = parseInt(questionItem.getAttribute('data-index'), 10);
        handleEditQuestion(index);
    }
}

/**
 * Handle "Add Question" button click
 */
function handleAddQuestion() {
    currentEditingQuestionIndex = null;
    showQuestionEditor({
        text: '',
        options: ['', '', '', ''],
        correctAnswerIndex: null
    });
}

/**
 * Handle editing an existing question
 */
function handleEditQuestion(index) {
    if (index < 0 || index >= currentQuiz.questions.length) {
        return;
    }

    currentEditingQuestionIndex = index;
    const question = currentQuiz.questions[index];
    
    showQuestionEditor(question);

    // Show delete button
    const deleteBtn = document.getElementById('btn-delete-question');
    if (deleteBtn) {
        deleteBtn.style.display = 'inline-block';
    }
}

/**
 * Show the question editor form
 */
function showQuestionEditor(question) {
    const editor = document.getElementById('question-editor');
    if (!editor) return;

    // Populate fields
    const textField = document.getElementById('question-text');
    if (textField) {
        textField.value = question.text || '';
    }

    // Populate options
    const optionInputs = document.querySelectorAll('#question-editor .option-input');
    optionInputs.forEach((input, i) => {
        input.value = (question.options && question.options[i]) || '';
    });

    // Set correct answer
    if (question.correctAnswerIndex !== null && question.correctAnswerIndex !== undefined) {
        const correctRadio = document.getElementById(`correct-${question.correctAnswerIndex}`);
        if (correctRadio) {
            correctRadio.checked = true;
        }
    } else {
        document.querySelectorAll('input[name="correct-answer"]').forEach(r => r.checked = false);
    }

    // Clear errors
    clearFormErrors();

    // Show editor
    editor.classList.remove('hidden');
}

/**
 * Handle "Save Question" button click
 */
function handleSaveQuestion() {
    const textField = document.getElementById('question-text');
    const optionInputs = document.querySelectorAll('#question-editor .option-input');
    const correctRadios = document.querySelectorAll('input[name="correct-answer"]');

    // Get values
    const text = textField.value.trim();
    const options = Array.from(optionInputs).map(input => input.value.trim());
    const correctIndex = Array.from(correctRadios).findIndex(r => r.checked);

    // Clear previous errors
    clearFormErrors();

    // Validate
    const errors = [];
    if (!text) {
        errors.push('問題文本是必需的');
        document.getElementById('error-question-text').textContent = '問題文本是必需的';
        document.getElementById('error-question-text').classList.add('show');
    }

    options.forEach((option, i) => {
        if (!option) {
            errors.push(`選項 ${i + 1} 是必需的`);
            const errorDiv = optionInputs[i].parentElement.querySelector('.error-message');
            if (errorDiv) {
                errorDiv.textContent = `選項 ${i + 1} 是必需的`;
                errorDiv.classList.add('show');
            }
        }
    });

    if (correctIndex === -1) {
        errors.push('必須選擇正確答案');
        document.getElementById('error-correct-answer').textContent = '必須選擇正確答案';
        document.getElementById('error-correct-answer').classList.add('show');
    }

    if (errors.length > 0) {
        console.warn('Validation errors:', errors);
        return;
    }

    // Create question
    const question = createQuestion(text, options, correctIndex);
    if (!question) {
        showErrorMessage('無法建立問題');
        return;
    }

    // Add or update
    if (currentEditingQuestionIndex !== null) {
        // Update existing
        if (!updateQuestionInQuiz(currentQuiz, currentEditingQuestionIndex, question)) {
            showErrorMessage('無法更新問題');
            return;
        }
    } else {
        // Add new
        if (!addQuestionToQuiz(currentQuiz, question)) {
            showErrorMessage('無法添加問題');
            return;
        }
    }

    // Persist immediately
    saveQuiz(currentQuiz);

    // Reset and hide editor
    currentEditingQuestionIndex = null;
    hideQuestionEditor();
    updateQuestionsList();
}

/**
 * Handle "Delete Question" button click
 */
function handleDeleteQuestion() {
    if (currentEditingQuestionIndex === null) return;
    handleDeleteQuestionDirect(currentEditingQuestionIndex);
}

/**
 * Delete question directly
 */
function handleDeleteQuestionDirect(index) {
    if (!confirm('確定要刪除此問題嗎？')) {
        return;
    }

    if (!deleteQuestionFromQuiz(currentQuiz, index)) {
        showErrorMessage('無法刪除問題');
        return;
    }

    // Persist
    saveQuiz(currentQuiz);

    // Reset and hide editor
    currentEditingQuestionIndex = null;
    hideQuestionEditor();
    updateQuestionsList();
}

/**
 * Handle "Cancel Question" button click
 */
function handleCancelQuestion() {
    currentEditingQuestionIndex = null;
    hideQuestionEditor();
}

/**
 * Hide the question editor
 */
function hideQuestionEditor() {
    const editor = document.getElementById('question-editor');
    if (editor) {
        editor.classList.add('hidden');
    }

    const deleteBtn = document.getElementById('btn-delete-question');
    if (deleteBtn) {
        deleteBtn.style.display = 'none';
    }

    clearFormErrors();
}

/**
 * Handle "Save Quiz" button click
 */
function handleSaveQuiz() {
    const nameInput = document.getElementById('quiz-name');
    const name = nameInput.value.trim();

    // Clear errors
    clearFormErrors();

    // Validate
    currentQuiz.name = name;
    const validation = validateQuiz(currentQuiz);

    if (!validation.valid) {
        // Show errors
        validation.errors.forEach(error => {
            showErrorMessage(error);
        });

        // Highlight specific fields
        if (!name) {
            const errorDiv = document.getElementById('error-quiz-name');
            if (errorDiv) {
                errorDiv.textContent = '測驗名稱是必需的';
                errorDiv.classList.add('show');
            }
            nameInput.focus();
        }

        return;
    }

    // Save to Local Storage
    if (!saveQuiz(currentQuiz)) {
        showErrorMessage('無法儲存測驗');
        return;
    }

    // Set session ID
    setSessionQuizId(currentQuiz.id);

    // Navigate to review screen
    showReviewScreen();
}

/**
 * Handle "Cancel Quiz" button click
 */
function handleCancelQuiz() {
    currentQuiz = null;
    currentEditingQuestionIndex = null;
    showScreen('home');
}

// ============================================================================
// Review Screen Handlers
// ============================================================================

/**
 * Show the review screen
 */
function showReviewScreen() {
    if (!currentQuiz) {
        console.error('No quiz to review');
        return;
    }

    // Update display
    const nameDisplay = document.getElementById('review-quiz-name');
    if (nameDisplay) {
        nameDisplay.textContent = escapeHtml(currentQuiz.name);
    }

    const countDisplay = document.getElementById('review-question-count');
    if (countDisplay) {
        countDisplay.textContent = currentQuiz.questions.length;
    }

    const mapDisplay = document.getElementById('review-map-pieces');
    if (mapDisplay) {
        mapDisplay.textContent = currentQuiz.questions.length;
    }

    showScreen('review');
}

/**
 * Handle "Edit Quiz" button click on review screen
 */
function handleEditQuizReview() {
    showScreen('editor');
}

/**
 * Handle "Start Challenge" button click
 */
function handleStartChallenge() {
    if (!currentQuiz) {
        console.error('No quiz available');
        return;
    }

    // Initialize challenge
    currentChallenge = initializeChallenge(currentQuiz);
    if (!currentChallenge) {
        showErrorMessage('無法初始化挑戰');
        return;
    }

    // Show game screen
    showGameScreen();
}

// ============================================================================
// Game Screen Handlers
// ============================================================================

/**
 * Show the game screen
 */
function showGameScreen() {
    if (!currentChallenge || !currentQuiz) {
        console.error('No challenge or quiz');
        return;
    }

    // Display first question
    displayCurrentQuestion();
    
    // Update progress
    updateProgressDisplay();

    showScreen('game');
}

/**
 * Display the current question in the game screen
 */
function displayCurrentQuestion() {
    if (!currentChallenge || !currentQuiz) return;

    const question = getCurrentQuestion(currentChallenge, currentQuiz);
    if (!question) return;

    // Update question text
    const questionText = document.getElementById('question-text');
    if (questionText) {
        questionText.textContent = escapeHtml(question.text);
    }

    // Update options
    const optionTexts = document.querySelectorAll('[id^="option-"][id$="-text"]');
    question.options.forEach((option, i) => {
        if (optionTexts[i]) {
            optionTexts[i].textContent = escapeHtml(option);
        }
    });

    // Clear selection
    document.querySelectorAll('input[name="answer"]').forEach(r => r.checked = false);

    // Update button states
    const confirmBtn = document.getElementById('btn-confirm-answer');
    if (confirmBtn) {
        confirmBtn.disabled = true;
        confirmBtn.classList.remove('hidden');
    }

    const nextBtn = document.getElementById('btn-next-question');
    if (nextBtn) {
        nextBtn.classList.add('hidden');
    }

    // Hide feedback
    const feedbackContainer = document.getElementById('feedback-container');
    if (feedbackContainer) {
        feedbackContainer.classList.add('hidden');
    }
}

/**
 * Update progress display
 */
function updateProgressDisplay() {
    if (!currentChallenge || !currentQuiz) return;

    // Update question number
    const qNumber = document.getElementById('question-number');
    if (qNumber) {
        qNumber.textContent = `問題 ${currentChallenge.currentQuestionIndex + 1} of ${currentQuiz.questions.length}`;
    }

    // Update score
    const scoreDisplay = document.getElementById('score-display');
    if (scoreDisplay) {
        scoreDisplay.textContent = `分數：${currentChallenge.score}`;
    }

    // Update map pieces
    updateMapPiecesDisplay();
}

/**
 * Update map pieces progress bar
 */
function updateMapPiecesDisplay() {
    if (!currentChallenge) return;

    const mapBar = document.getElementById('map-pieces-bar');
    if (!mapBar) return;

    mapBar.innerHTML = currentChallenge.mapPiecesUnlocked.map((unlocked, i) => `
        <div class="map-piece ${unlocked ? 'unlocked' : ''}" title="${unlocked ? '已解鎖' : '已鎖定'}">
            ${i + 1}
        </div>
    `).join('');
}

/**
 * Handle option selection
 */
function handleOptionSelect(event) {
    const confirmBtn = document.getElementById('btn-confirm-answer');
    if (confirmBtn && event.target.checked) {
        confirmBtn.disabled = false;
    }

    // Update visual selection
    updateOptionVisuals();
}

/**
 * Update visual feedback for selected option
 */
function updateOptionVisuals() {
    const optionRadios = document.querySelectorAll('input[name="answer"]');
    const optionContainers = document.querySelectorAll('.option-radio');

    optionRadios.forEach((radio, i) => {
        if (radio.checked) {
            optionContainers[i].classList.add('selected');
        } else {
            optionContainers[i].classList.remove('selected');
        }
    });
}

/**
 * Handle "Confirm Answer" button click
 */
function handleConfirmAnswer() {
    const selectedRadio = document.querySelector('input[name="answer"]:checked');
    if (!selectedRadio) return;

    const selectedOption = parseInt(selectedRadio.value, 10);
    const questionIndex = currentChallenge.currentQuestionIndex;

    // Record answer
    const result = recordAnswer(currentChallenge, currentQuiz, questionIndex, selectedOption);
    if (!result) {
        showErrorMessage('無法記錄答案');
        return;
    }

    // Display feedback
    displayAnswerFeedback(result);

    // Lock options
    lockAnswerOptions();

    // Update progress
    updateProgressDisplay();
}

/**
 * Display feedback for the submitted answer
 */
function displayAnswerFeedback(result) {
    const feedbackContainer = document.getElementById('feedback-container');
    const feedbackMessage = document.getElementById('feedback-message');
    const correctAnswerReveal = document.getElementById('correct-answer-reveal');

    if (!feedbackContainer || !feedbackMessage) return;

    // Determine feedback
    if (result.isCorrect) {
        feedbackContainer.className = 'feedback-container feedback-correct';
        feedbackMessage.textContent = '✓ 正確！';
        feedbackMessage.className = 'feedback-message';
        correctAnswerReveal.style.display = 'none';
    } else {
        feedbackContainer.className = 'feedback-container feedback-incorrect';
        feedbackMessage.textContent = '✗ 不正確';
        feedbackMessage.className = 'feedback-message';
        
        // Show correct answer
        const question = getCurrentQuestion(currentChallenge, currentQuiz);
        if (question) {
            correctAnswerReveal.textContent = `正確答案：${escapeHtml(question.options[result.correctAnswer])}`;
            correctAnswerReveal.style.display = 'block';
        }
    }

    feedbackContainer.classList.remove('hidden');

    // Show next button
    const confirmBtn = document.getElementById('btn-confirm-answer');
    const nextBtn = document.getElementById('btn-next-question');
    if (confirmBtn) confirmBtn.classList.add('hidden');
    if (nextBtn) nextBtn.classList.remove('hidden');
}

/**
 * Lock answer options (prevent changes)
 */
function lockAnswerOptions() {
    const optionContainers = document.querySelectorAll('.option-radio');
    optionContainers.forEach(container => {
        container.classList.add('disabled');
    });

    const optionRadios = document.querySelectorAll('input[name="answer"]');
    optionRadios.forEach(radio => {
        radio.disabled = true;
    });
}

/**
 * Handle "Next Question" button click
 */
function handleNextQuestion() {
    // Move to next question
    const result = moveToNextQuestion(currentChallenge, currentQuiz);
    if (!result) {
        showErrorMessage('無法移至下一個問題');
        return;
    }

    if (result.isCompleted) {
        // Show results screen
        showResultsScreen();
    } else {
        // Display next question
        displayCurrentQuestion();
        updateProgressDisplay();
    }
}

// ============================================================================
// Results Screen Handlers
// ============================================================================

/**
 * Show the results screen
 */
function showResultsScreen() {
    if (!currentChallenge || !currentQuiz) {
        console.error('No challenge or quiz');
        return;
    }

    const summary = getResultSummary(currentChallenge, currentQuiz);
    if (!summary) return;

    // Update score display
    const scoreText = document.getElementById('score-text');
    if (scoreText) {
        scoreText.textContent = `最終分數：${summary.score} / ${summary.totalQuestions}`;
    }

    // Update result message
    const resultMessage = document.getElementById('result-message');
    if (resultMessage) {
        resultMessage.textContent = summary.resultMessage;
    }

    // Display treasure map
    displayTreasureMap(summary);

    // Display treasure chest
    displayTreasureChest(summary);

    showScreen('results');
}

/**
 * Display treasure map pieces
 */
function displayTreasureMap(summary) {
    const mapContainer = document.getElementById('treasure-map');
    if (!mapContainer) return;

    mapContainer.innerHTML = currentChallenge.mapPiecesUnlocked.map((unlocked, i) => `
        <div class="treasure-piece ${unlocked ? 'unlocked' : ''}" title="${unlocked ? '已解鎖' : '已鎖定'}">
            ${unlocked ? '✓' : '🔒'}
        </div>
    `).join('');
}

/**
 * Display treasure chest
 */
function displayTreasureChest(summary) {
    const chest = document.getElementById('treasure-chest');
    const chestMessage = document.getElementById('chest-message');
    const openBtn = document.getElementById('btn-open-treasure');

    if (!chest || !chestMessage || !openBtn) return;

    if (summary.isTreasureUnlocked) {
        chest.classList.remove('locked');
        chest.classList.add('unlocked');
        chestMessage.textContent = '寶藏已解鎖！';
        openBtn.classList.remove('hidden');
    } else {
        chest.classList.remove('unlocked');
        chest.classList.add('locked');
        chestMessage.textContent = '寶藏已鎖定。再試一次以取得完美分數！';
        openBtn.classList.add('hidden');
    }
}

/**
 * Handle "Open Treasure" button click
 */
function handleOpenTreasure() {
    if (!currentChallenge.isTreasureUnlocked) return;

    // Show completion message
    const completionMsg = document.getElementById('completion-message');
    if (completionMsg) {
        completionMsg.textContent = '🎉 你是寶藏獵人！ 🎉';
        completionMsg.classList.remove('hidden');
        
        // Animate chest
        const chest = document.getElementById('treasure-chest');
        if (chest) {
            chest.style.animation = 'none';
            setTimeout(() => {
                chest.style.animation = 'bobbing 2s ease-in-out infinite, spin 0.5s ease-out';
            }, 10);
        }
    }

    // Disable button
    const openBtn = document.getElementById('btn-open-treasure');
    if (openBtn) {
        openBtn.disabled = true;
    }
}

/**
 * Handle "Play Again" button click
 */
function handlePlayAgain() {
    if (!currentChallenge || !currentQuiz) {
        console.error('No challenge or quiz');
        return;
    }

    // Reset challenge
    if (!resetChallenge(currentChallenge, currentQuiz)) {
        showErrorMessage('無法重置挑戰');
        return;
    }

    // Show game screen
    showGameScreen();
}

/**
 * Handle "Home" button click
 */
function handleGoHome() {
    currentQuiz = null;
    currentChallenge = null;
    currentEditingQuestionIndex = null;
    setSessionQuizId(null);
    showScreen('home');
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Show error message (temporary display)
 */
function showErrorMessage(message) {
    console.error(message);
    // Could add a toast notification here
    alert(message);
}

/**
 * Clear form errors
 */
function clearFormErrors() {
    const errorDivs = document.querySelectorAll('.error-message');
    errorDivs.forEach(div => {
        div.textContent = '';
        div.classList.remove('show');
    });
}

/**
 * Escape HTML special characters
 */
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================================================
// Startup
// ============================================================================

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    attachEventListeners();
    initApp();
});
