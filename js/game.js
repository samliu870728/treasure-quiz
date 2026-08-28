/**
 * game.js
 * Game flow, challenge management, and scoring logic
 */

/**
 * Initialize a new challenge from a quiz
 * @param {Object} quiz - Quiz object
 * @returns {Object|null} - Challenge object or null if invalid
 */
function initializeChallenge(quiz) {
    // Validate quiz
    const validation = validateQuiz(quiz);
    if (!validation.valid) {
        console.error('Cannot initialize challenge with invalid quiz:', validation.errors);
        return null;
    }

    const totalQuestions = quiz.questions.length;

    return {
        quizId: quiz.id,
        currentQuestionIndex: 0,
        score: 0,
        questionResults: Array(totalQuestions).fill(null).map((_, index) => ({
            questionId: quiz.questions[index].id,
            answerGiven: null,
            isCorrect: null
        })),
        mapPiecesUnlocked: Array(totalQuestions).fill(false),
        isCompleted: false,
        isTreasureUnlocked: false
    };
}

/**
 * Record an answer for the current question
 * @param {Object} challenge - Challenge object
 * @param {Object} quiz - Quiz object (for validation)
 * @param {number} questionIndex - Question index
 * @param {number} selectedOptionIndex - Selected option index (0-3)
 * @returns {Object} - Result object { isCorrect: boolean, answerGiven: number }
 */
function recordAnswer(challenge, quiz, questionIndex, selectedOptionIndex) {
    // Validate inputs
    if (!challenge || !quiz) {
        console.error('Invalid challenge or quiz');
        return null;
    }

    if (questionIndex < 0 || questionIndex >= challenge.questionResults.length) {
        console.error('Invalid question index:', questionIndex);
        return null;
    }

    if (selectedOptionIndex < 0 || selectedOptionIndex > 3) {
        console.error('Invalid option index:', selectedOptionIndex);
        return null;
    }

    // Check if question already answered (locked)
    if (challenge.questionResults[questionIndex].isCorrect !== null) {
        console.warn('Question already answered and locked');
        return {
            isCorrect: challenge.questionResults[questionIndex].isCorrect,
            answerGiven: challenge.questionResults[questionIndex].answerGiven
        };
    }

    // Get question
    const question = quiz.questions[questionIndex];
    if (!question) {
        console.error('Question not found');
        return null;
    }

    // Determine if answer is correct
    const isCorrect = selectedOptionIndex === question.correctAnswerIndex;

    // Update challenge state
    challenge.questionResults[questionIndex].answerGiven = selectedOptionIndex;
    challenge.questionResults[questionIndex].isCorrect = isCorrect;

    // Update score and map if correct
    if (isCorrect) {
        challenge.score++;
        challenge.mapPiecesUnlocked[questionIndex] = true;
    }

    return {
        isCorrect: isCorrect,
        answerGiven: selectedOptionIndex,
        correctAnswer: question.correctAnswerIndex
    };
}

/**
 * Move to next question
 * @param {Object} challenge - Challenge object
 * @param {Object} quiz - Quiz object
 * @returns {Object} - { currentQuestion: index, isLastQuestion: boolean, isCompleted: boolean }
 */
function moveToNextQuestion(challenge, quiz) {
    if (!challenge || !quiz) {
        console.error('Invalid challenge or quiz');
        return null;
    }

    const totalQuestions = quiz.questions.length;

    // Check if already at last question and all answered
    if (challenge.currentQuestionIndex >= totalQuestions - 1) {
        challenge.isCompleted = true;
        // Determine if treasure is unlocked (perfect score)
        challenge.isTreasureUnlocked = challenge.score === totalQuestions;
        
        return {
            currentQuestion: challenge.currentQuestionIndex,
            isLastQuestion: true,
            isCompleted: true
        };
    }

    // Move to next question
    challenge.currentQuestionIndex++;

    return {
        currentQuestion: challenge.currentQuestionIndex,
        isLastQuestion: challenge.currentQuestionIndex >= totalQuestions - 1,
        isCompleted: false
    };
}

/**
 * Get current game state
 * @param {Object} challenge - Challenge object
 * @returns {Object} - Game state information
 */
function getGameState(challenge) {
    if (!challenge) {
        console.error('Invalid challenge');
        return null;
    }

    return {
        questionIndex: challenge.currentQuestionIndex,
        score: challenge.score,
        unlockedPieces: challenge.mapPiecesUnlocked.filter(p => p).length,
        totalPieces: challenge.mapPiecesUnlocked.length,
        isCompleted: challenge.isCompleted,
        isTreasureUnlocked: challenge.isTreasureUnlocked,
        questionResults: [...challenge.questionResults]
    };
}

/**
 * Reset challenge (for Play Again)
 * @param {Object} challenge - Challenge object
 * @param {Object} quiz - Quiz object (to get question count)
 * @returns {boolean} - True if reset successful
 */
function resetChallenge(challenge, quiz) {
    if (!challenge || !quiz) {
        console.error('Invalid challenge or quiz');
        return false;
    }

    const totalQuestions = quiz.questions.length;

    // Reset game state, preserve quizId
    challenge.currentQuestionIndex = 0;
    challenge.score = 0;
    challenge.questionResults = Array(totalQuestions).fill(null).map((_, index) => ({
        questionId: quiz.questions[index].id,
        answerGiven: null,
        isCorrect: null
    }));
    challenge.mapPiecesUnlocked = Array(totalQuestions).fill(false);
    challenge.isCompleted = false;
    challenge.isTreasureUnlocked = false;

    return true;
}

/**
 * Get result summary
 * @param {Object} challenge - Challenge object
 * @param {Object} quiz - Quiz object
 * @returns {Object} - Result summary
 */
function getResultSummary(challenge, quiz) {
    if (!challenge || !quiz) {
        console.error('Invalid challenge or quiz');
        return null;
    }

    const totalQuestions = quiz.questions.length;
    const percentCorrect = Math.round((challenge.score / totalQuestions) * 100);

    let resultMessage = '';
    if (challenge.score === totalQuestions) {
        resultMessage = '完美！你找到了寶藏！🎉';
    } else if (challenge.score > totalQuestions * 0.5) {
        resultMessage = `太棒了！你找到了 ${challenge.score} 件寶藏碎片。`;
    } else {
        resultMessage = '很不錯的嘗試！再玩一次來改進。';
    }

    return {
        score: challenge.score,
        totalQuestions: totalQuestions,
        percentCorrect: percentCorrect,
        unlockedPieces: challenge.mapPiecesUnlocked.filter(p => p).length,
        isTreasureUnlocked: challenge.isTreasureUnlocked,
        resultMessage: resultMessage,
        questionResults: challenge.questionResults
    };
}

/**
 * Get current question from challenge and quiz
 * @param {Object} challenge - Challenge object
 * @param {Object} quiz - Quiz object
 * @returns {Object|null} - Current question object or null
 */
function getCurrentQuestion(challenge, quiz) {
    if (!challenge || !quiz) {
        return null;
    }

    if (challenge.currentQuestionIndex < 0 || challenge.currentQuestionIndex >= quiz.questions.length) {
        return null;
    }

    return quiz.questions[challenge.currentQuestionIndex];
}

/**
 * Get answer result for a specific question
 * @param {Object} challenge - Challenge object
 * @param {number} questionIndex - Question index
 * @returns {Object|null} - Answer result or null
 */
function getAnswerResult(challenge, questionIndex) {
    if (!challenge || questionIndex < 0 || questionIndex >= challenge.questionResults.length) {
        return null;
    }

    return challenge.questionResults[questionIndex];
}

/**
 * Check if answer is locked (already answered)
 * @param {Object} challenge - Challenge object
 * @param {number} questionIndex - Question index
 * @returns {boolean} - True if answer is locked
 */
function isAnswerLocked(challenge, questionIndex) {
    if (!challenge || questionIndex < 0 || questionIndex >= challenge.questionResults.length) {
        return false;
    }

    return challenge.questionResults[questionIndex].isCorrect !== null;
}
