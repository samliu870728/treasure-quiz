/**
 * quiz.js
 * Quiz creation, validation, and question management
 */

/**
 * Create a new quiz
 * @param {string} name - Quiz name
 * @returns {Object} - New quiz object
 */
function createQuiz(name) {
    const now = Date.now();
    return {
        id: generateId(),
        name: name.trim(),
        createdAt: now,
        lastModified: now,
        questions: []
    };
}

/**
 * Create a new question
 * @param {string} text - Question text
 * @param {Array<string>} options - Array of 4 option strings
 * @param {number} correctAnswerIndex - Index of correct answer (0-3)
 * @returns {Object|null} - New question object or null if invalid
 */
function createQuestion(text, options, correctAnswerIndex) {
    // Validation
    const error = validateQuestion({
        text: text,
        options: options,
        correctAnswerIndex: correctAnswerIndex
    });

    if (error) {
        console.warn('Invalid question:', error);
        return null;
    }

    return {
        id: generateId(),
        text: text.trim(),
        options: options.map(opt => opt.trim()),
        correctAnswerIndex: parseInt(correctAnswerIndex, 10)
    };
}

/**
 * Validate a complete quiz
 * @param {Object} quiz - Quiz object to validate
 * @returns {Object} - { valid: boolean, errors: [] }
 */
function validateQuiz(quiz) {
    const errors = [];

    // Check quiz exists
    if (!quiz) {
        return {
            valid: false,
            errors: ['測驗對象不存在']
        };
    }

    // Check name
    if (!quiz.name || quiz.name.trim().length === 0) {
        errors.push('測驗名稱是必需的');
    }

    // Check questions array
    if (!Array.isArray(quiz.questions)) {
        errors.push('測驗必須有問題數組');
        return { valid: false, errors };
    }

    // Check at least one question
    if (quiz.questions.length === 0) {
        errors.push('至少需要一個問題');
    }

    // Validate each question
    const invalidQuestions = [];
    quiz.questions.forEach((question, index) => {
        const error = validateQuestion(question);
        if (error) {
            invalidQuestions.push(`問題 ${index + 1}: ${error}`);
        }
    });

    if (invalidQuestions.length > 0) {
        errors.push(...invalidQuestions);
    }

    return {
        valid: errors.length === 0,
        errors: errors
    };
}

/**
 * Validate a single question
 * @param {Object} question - Question object to validate
 * @returns {string|null} - Error message or null if valid
 */
function validateQuestion(question) {
    // Check question exists
    if (!question) {
        return '問題對象不存在';
    }

    // Check text
    if (!question.text || question.text.trim().length === 0) {
        return '問題文本是必需的';
    }

    // Check options array
    if (!Array.isArray(question.options)) {
        return '必須有選項數組';
    }

    // Check exactly 4 options
    if (question.options.length !== 4) {
        return '每個問題必須有 4 個答案選項';
    }

    // Check all options are non-empty
    for (let i = 0; i < question.options.length; i++) {
        const option = question.options[i];
        if (!option || option.trim().length === 0) {
            return `選項 ${i + 1} 是必需的`;
        }
    }

    // Check correctAnswerIndex
    if (question.correctAnswerIndex === null || question.correctAnswerIndex === undefined) {
        return '必須為每個問題選擇正確答案';
    }

    const index = parseInt(question.correctAnswerIndex, 10);
    if (isNaN(index) || index < 0 || index > 3) {
        return '正確答案索引必須在 0-3 之間';
    }

    return null; // Valid
}

/**
 * Add question to quiz
 * @param {Object} quiz - Quiz object
 * @param {Object} question - Question object
 * @returns {boolean} - True if added successfully
 */
function addQuestionToQuiz(quiz, question) {
    if (!quiz || !Array.isArray(quiz.questions)) {
        console.error('Invalid quiz object');
        return false;
    }

    if (!question) {
        console.error('Invalid question object');
        return false;
    }

    // Validate question
    const error = validateQuestion(question);
    if (error) {
        console.error('Invalid question:', error);
        return false;
    }

    quiz.questions.push(question);
    quiz.lastModified = Date.now();
    return true;
}

/**
 * Update question in quiz
 * @param {Object} quiz - Quiz object
 * @param {number} questionIndex - Index of question to update
 * @param {Object} updatedQuestion - Updated question object
 * @returns {boolean} - True if updated successfully
 */
function updateQuestionInQuiz(quiz, questionIndex, updatedQuestion) {
    if (!quiz || !Array.isArray(quiz.questions)) {
        console.error('Invalid quiz object');
        return false;
    }

    if (questionIndex < 0 || questionIndex >= quiz.questions.length) {
        console.error('Invalid question index');
        return false;
    }

    // Validate new question
    const error = validateQuestion(updatedQuestion);
    if (error) {
        console.error('Invalid question:', error);
        return false;
    }

    quiz.questions[questionIndex] = updatedQuestion;
    quiz.lastModified = Date.now();
    return true;
}

/**
 * Delete question from quiz
 * @param {Object} quiz - Quiz object
 * @param {number} questionIndex - Index of question to delete
 * @returns {boolean} - True if deleted successfully
 */
function deleteQuestionFromQuiz(quiz, questionIndex) {
    if (!quiz || !Array.isArray(quiz.questions)) {
        console.error('Invalid quiz object');
        return false;
    }

    if (questionIndex < 0 || questionIndex >= quiz.questions.length) {
        console.error('Invalid question index');
        return false;
    }

    quiz.questions.splice(questionIndex, 1);
    quiz.lastModified = Date.now();
    return true;
}

/**
 * Get question from quiz
 * @param {Object} quiz - Quiz object
 * @param {number} questionIndex - Index of question
 * @returns {Object|null} - Question object or null
 */
function getQuestionFromQuiz(quiz, questionIndex) {
    if (!quiz || !Array.isArray(quiz.questions)) {
        return null;
    }

    if (questionIndex < 0 || questionIndex >= quiz.questions.length) {
        return null;
    }

    return quiz.questions[questionIndex];
}

/**
 * Generate unique ID (simple timestamp-based)
 * @private
 * @returns {string} - Unique ID
 */
function generateId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Clone quiz (deep copy)
 * @param {Object} quiz - Quiz to clone
 * @returns {Object} - Cloned quiz
 */
function cloneQuiz(quiz) {
    if (!quiz) return null;
    return JSON.parse(JSON.stringify(quiz));
}
