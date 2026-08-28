/**
 * storage.js
 * Local Storage wrapper for persisting quiz data
 */

const STORAGE_PREFIX = 'treasureQuiz-';
const QUIZZES_INDEX_KEY = 'treasureQuiz-index';

/**
 * Save quiz to Local Storage
 * @param {Object} quiz - Quiz object with id, name, questions, etc.
 * @returns {boolean} - True if save successful
 */
function saveQuiz(quiz) {
    try {
        if (!quiz || !quiz.id) {
            console.error('Invalid quiz: missing id', quiz);
            return false;
        }

        const key = STORAGE_PREFIX + quiz.id;
        const serialized = JSON.stringify(quiz);
        
        // Check storage quota
        try {
            localStorage.setItem(key, serialized);
        } catch (e) {
            if (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED') {
                console.error('Local Storage quota exceeded');
                return false;
            }
            throw e;
        }

        // Update index
        updateQuizzesIndex();
        return true;
    } catch (error) {
        console.error('Error saving quiz:', error);
        return false;
    }
}

/**
 * Load quiz from Local Storage
 * @param {string} quizId - Quiz ID
 * @returns {Object|null} - Quiz object or null if not found
 */
function loadQuiz(quizId) {
    try {
        if (!quizId) {
            console.error('Invalid quizId');
            return null;
        }

        const key = STORAGE_PREFIX + quizId;
        const stored = localStorage.getItem(key);

        if (!stored) {
            console.warn('Quiz not found:', quizId);
            return null;
        }

        try {
            const quiz = JSON.parse(stored);
            
            // Validate structure
            if (!quiz.id || !quiz.name || !Array.isArray(quiz.questions)) {
                console.error('Invalid quiz structure:', quiz);
                return null;
            }

            return quiz;
        } catch (parseError) {
            console.error('Error parsing stored quiz:', parseError);
            // Try to recover by deleting corrupted data
            localStorage.removeItem(key);
            return null;
        }
    } catch (error) {
        console.error('Error loading quiz:', error);
        return null;
    }
}

/**
 * Delete quiz from Local Storage
 * @param {string} quizId - Quiz ID
 * @returns {boolean} - True if delete successful
 */
function deleteQuiz(quizId) {
    try {
        if (!quizId) {
            console.error('Invalid quizId');
            return false;
        }

        const key = STORAGE_PREFIX + quizId;
        localStorage.removeItem(key);
        
        // Update index
        updateQuizzesIndex();
        return true;
    } catch (error) {
        console.error('Error deleting quiz:', error);
        return false;
    }
}

/**
 * Get all quizzes from Local Storage
 * @returns {Array} - Array of quiz objects
 */
function getAllQuizzes() {
    try {
        const quizzes = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            
            // Skip non-quiz keys (index, etc.)
            if (key && key.startsWith(STORAGE_PREFIX) && key !== QUIZZES_INDEX_KEY) {
                try {
                    const stored = localStorage.getItem(key);
                    const quiz = JSON.parse(stored);
                    
                    // Validate
                    if (quiz.id && quiz.name && Array.isArray(quiz.questions)) {
                        quizzes.push(quiz);
                    }
                } catch (parseError) {
                    console.warn('Skipping corrupted quiz:', key);
                }
            }
        }

        return quizzes;
    } catch (error) {
        console.error('Error getting all quizzes:', error);
        return [];
    }
}

/**
 * Update quizzes index (for future list feature)
 * @private
 */
function updateQuizzesIndex() {
    try {
        const quizzes = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            
            if (key && key.startsWith(STORAGE_PREFIX) && key !== QUIZZES_INDEX_KEY) {
                const stored = localStorage.getItem(key);
                try {
                    const quiz = JSON.parse(stored);
                    if (quiz.id && quiz.name) {
                        quizzes.push({
                            id: quiz.id,
                            name: quiz.name,
                            questionCount: quiz.questions ? quiz.questions.length : 0,
                            lastModified: quiz.lastModified || 0
                        });
                    }
                } catch (e) {
                    // Skip corrupted entries
                }
            }
        }

        localStorage.setItem(QUIZZES_INDEX_KEY, JSON.stringify(quizzes));
    } catch (error) {
        console.error('Error updating quizzes index:', error);
    }
}

/**
 * Get quizzes index
 * @returns {Array} - Array of quiz metadata
 */
function getQuizzesIndex() {
    try {
        const stored = localStorage.getItem(QUIZZES_INDEX_KEY);
        if (!stored) {
            return [];
        }
        return JSON.parse(stored);
    } catch (error) {
        console.error('Error getting quizzes index:', error);
        return [];
    }
}

/**
 * Clear all data (for testing/reset)
 * @param {boolean} includeIndex - Whether to clear index too
 */
function clearAllQuizzes(includeIndex = true) {
    try {
        const keys = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith(STORAGE_PREFIX)) {
                if (key === QUIZZES_INDEX_KEY && !includeIndex) {
                    continue;
                }
                keys.push(key);
            }
        }

        keys.forEach(key => localStorage.removeItem(key));
        return true;
    } catch (error) {
        console.error('Error clearing all quizzes:', error);
        return false;
    }
}

/**
 * Get storage size info (for debugging)
 * @returns {Object} - { used: bytes, quizzesCount: number }
 */
function getStorageInfo() {
    try {
        let totalSize = 0;
        let quizzesCount = 0;

        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith(STORAGE_PREFIX) && key !== QUIZZES_INDEX_KEY) {
                const value = localStorage.getItem(key);
                totalSize += key.length + value.length;
                quizzesCount++;
            }
        }

        return {
            used: totalSize,
            quizzesCount: quizzesCount,
            estimatedQuotaPercent: Math.round((totalSize / (5 * 1024 * 1024)) * 100) // 5MB typical limit
        };
    } catch (error) {
        console.error('Error getting storage info:', error);
        return { used: 0, quizzesCount: 0 };
    }
}
