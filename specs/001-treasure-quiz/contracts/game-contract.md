# Contract: Game Module (game.js)

## Purpose
Manage game flow, challenge state, scoring logic, and map-piece unlocking. Implements the game state machine and enforces game rules (e.g., answer locking, single-score-per-question).

## Challenge Initialization

### `game.initChallenge(quiz)`
**Parameters**:
- `quiz`: Quiz object (loaded from Local Storage or created)

**Returns**: Challenge object (see data-model.md)

**Behavior**:
1. Create new Challenge object with quizId reference
2. Initialize `currentQuestionIndex = 0`
3. Initialize `score = 0`
4. Create `questionResults` array with one entry per question (all pending/unanswered)
5. Create `mapPiecesUnlocked` array (all false)
6. Set `isCompleted = false`
7. Set `isTreasureUnlocked = false`

**Example**:
```javascript
const quiz = { id: "abc123", questions: [q1, q2, q3] };
const challenge = game.initChallenge(quiz);

// Returns:
// {
//   quizId: "abc123",
//   currentQuestionIndex: 0,
//   score: 0,
//   questionResults: [
//     { questionId: q1.id, answerGiven: null, isCorrect: null },
//     { questionId: q2.id, answerGiven: null, isCorrect: null },
//     { questionId: q3.id, answerGiven: null, isCorrect: null }
//   ],
//   mapPiecesUnlocked: [false, false, false],
//   isCompleted: false,
//   isTreasureUnlocked: false
// }
```

---

## Challenge Flow

### `game.recordAnswer(challenge, quiz, answerIndex)`
**Parameters**:
- `challenge`: Challenge object (current session state)
- `quiz`: Quiz object (needed to compare answer against correct answer)
- `answerIndex`: number (0–3; user's selected option index)

**Returns**: Object
```javascript
{
  challenge: Challenge,  // Updated challenge state
  isCorrect: boolean,
  correctAnswerIndex: number,  // The correct answer (shown on incorrect)
  feedback: string  // Descriptive feedback message
}
```

**Behavior**:
1. Get current question from quiz using challenge.currentQuestionIndex
2. Check if question has already been answered (in questionResults); if yes: return error (answer locked)
3. Compare answerIndex to question.correctAnswerIndex
4. If correct:
   - Set questionResults[current].isCorrect = true
   - Set questionResults[current].answerGiven = answerIndex
   - Increment challenge.score by 1
   - Set mapPiecesUnlocked[current] = true
   - Set feedback = "Correct! ✓"
5. If incorrect:
   - Set questionResults[current].isCorrect = false
   - Set questionResults[current].answerGiven = answerIndex
   - Do NOT increment challenge.score
   - Do NOT unlock map piece
   - Set feedback = "Incorrect. The correct answer is: [option text]"
6. Return result object

**Error Handling**:
- If answer already recorded: Return error object (isCorrect = undefined; feedback = "Answer already locked")
- If answerIndex out of range [0, 3]: Return error object

**Example**:
```javascript
const result = game.recordAnswer(challenge, quiz, 0);  // User selected option 0

// If correct:
// {
//   challenge: { ...challenge, score: 1, mapPiecesUnlocked: [true, false, false], questionResults: [...] },
//   isCorrect: true,
//   correctAnswerIndex: 0,
//   feedback: "Correct! ✓"
// }

// If incorrect (correct was 2):
// {
//   challenge: { ...challenge, score: 0, mapPiecesUnlocked: [false, false, false], questionResults: [...] },
//   isCorrect: false,
//   correctAnswerIndex: 2,
//   feedback: "Incorrect. The correct answer is: [option 2 text]"
// }
```

---

### `game.nextQuestion(challenge)`
**Parameters**:
- `challenge`: Challenge object

**Returns**: Challenge object (updated)

**Behavior**:
1. Increment challenge.currentQuestionIndex by 1
2. If currentQuestionIndex >= quiz.questions.length:
   - Set challenge.isCompleted = true
   - Set challenge.isTreasureUnlocked = (challenge.score === quiz.questions.length)
   - Return challenge
3. Else:
   - Return challenge (ready for next question display)

**Caller Responsibility**: Decide whether to show next question or result screen based on isCompleted flag

---

## Challenge Reset

### `game.resetChallenge(challenge, quiz)`
**Parameters**:
- `challenge`: Challenge object (existing session)
- `quiz`: Quiz object (needed to reinitialize size of arrays)

**Returns**: Challenge object (reset state)

**Behavior**:
- Same as `game.initChallenge(quiz)` — creates a fresh Challenge with same quizId
- Discards all answer results and map pieces
- Resets score to 0

**Use Case**: "Play Again" button on result screen

---

## State Queries (Helpers)

### `game.isAnswerLocked(challenge, questionIndex)`
**Parameters**:
- `challenge`: Challenge object
- `questionIndex`: number (0-based)

**Returns**: boolean

**Behavior**:
- Check if questionResults[questionIndex].answerGiven is not null
- Return true if answer recorded; false if pending

---

### `game.getCurrentQuestion(challenge, quiz)`
**Parameters**:
- `challenge`: Challenge object
- `quiz`: Quiz object

**Returns**: Question object (or null if out of bounds)

**Behavior**:
- Return quiz.questions[challenge.currentQuestionIndex]

---

### `game.getUnlockedPieceCount(challenge)`
**Parameters**:
- `challenge`: Challenge object

**Returns**: number

**Behavior**:
- Count true values in challenge.mapPiecesUnlocked
- Return count

---

## Result Summary

### `game.getResultSummary(challenge, quiz)`
**Parameters**:
- `challenge`: Challenge object (completed)
- `quiz`: Quiz object

**Returns**: Object
```javascript
{
  totalQuestions: number,
  correctAnswers: number,
  incorrectAnswers: number,
  score: number,
  unlockedPieces: number,
  isTreasureUnlocked: boolean,
  resultMessage: string
}
```

**Behavior**:
1. Calculate totals from challenge.questionResults and mapPiecesUnlocked
2. Generate result message:
   - If score === totalQuestions: "Perfect score! You unlocked the treasure! 🎉"
   - Else: "Score: {score}/{totalQuestions}. Great effort! Play again to get the treasure chest."

**Example**:
```javascript
const summary = game.getResultSummary(challenge, quiz);
// {
//   totalQuestions: 3,
//   correctAnswers: 2,
//   incorrectAnswers: 1,
//   score: 2,
//   unlockedPieces: 2,
//   isTreasureUnlocked: false,
//   resultMessage: "Score: 2/3. Great effort! Play again to get the treasure chest."
// }
```

---

## Game Rules (Enforced)

| Rule | Implementation | Verification |
|------|----------------|--------------|
| Answer locked after confirmation | `game.recordAnswer()` checks `isAnswerLocked()` | [ ] Test: cannot change answer post-confirm |
| Score increases by 1 per correct | `game.recordAnswer()` increments score if correct | [ ] Test: 3 correct → score 3 |
| Score unaffected by incorrect | `game.recordAnswer()` does not increment if incorrect | [ ] Test: 1 correct, 2 incorrect → score 1 |
| Map piece unlocks on correct only | `game.recordAnswer()` sets mapPiecesUnlocked[i] = true iff correct | [ ] Test: map has N unlocked pieces where N = score |
| Treasure unlocks iff all correct | `game.nextQuestion()` checks `score === totalQuestions` | [ ] Test: score 2/3 → chest locked; score 3/3 → chest unlocked |
| No double-scoring per question | `game.recordAnswer()` prevents re-recording via answer lock | [ ] Test: confirm same question twice; only first scores |

---

## Testing Checkpoints

- [ ] `initChallenge()` creates challenge with score 0, all pieces locked, no answers recorded
- [ ] `recordAnswer()` scores correct answer (score +1, piece unlocked, feedback positive)
- [ ] `recordAnswer()` does not score incorrect answer (score +0, piece locked, correct answer shown)
- [ ] `recordAnswer()` prevents re-answering the same question
- [ ] `nextQuestion()` increments currentQuestionIndex
- [ ] `nextQuestion()` sets isCompleted when final question answered
- [ ] `nextQuestion()` sets isTreasureUnlocked = true iff score equals total questions
- [ ] `resetChallenge()` clears all answers and resets score to 0
- [ ] `isAnswerLocked()` returns true after answer confirmed, false before
- [ ] `getCurrentQuestion()` returns correct question for current index
- [ ] `getUnlockedPieceCount()` returns count of true values in mapPiecesUnlocked
- [ ] `getResultSummary()` generates correct totals and message
- [ ] Multiple incorrect answers do not increase score
- [ ] Restarting does not carry over previous answers or score
