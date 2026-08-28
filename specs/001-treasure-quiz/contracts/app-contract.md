# Contract: App Module (app.js)

## Purpose
Initialize the application, manage global state (current quiz, current challenge), route between screens (Home → Quiz Editor → Review → Game → Result), and coordinate communication between modules.

## Initialization

### `app.init()`
**Called**: On page load (DOMContentLoaded)

**Behavior**:
1. Load saved quiz from Local Storage (if exists)
2. If quiz exists and is valid: Show Review screen
3. If no quiz exists: Show Home screen
4. Attach event listeners to all interactive elements

**Return**: None (initializes DOM and global state)

**Errors**:
- If saved quiz is malformed: Show "Saved quiz is corrupted" message; offer "Create New Quiz" option

---

## State Management

### Global State Object: `app.state`

```javascript
{
  currentQuiz: Quiz | null,       // The loaded quiz definition
  currentChallenge: Challenge | null,  // Active game session (null if not playing)
  currentScreen: 'home' | 'editor' | 'review' | 'game' | 'result'
}
```

**Lifecycle**:
- `currentQuiz` persists across screen transitions except when user explicitly creates a new quiz
- `currentChallenge` is created on "Start Challenge", reset on "Play Again", discarded on "Create New Quiz"
- `currentScreen` tracks the active UI; used to prevent invalid transitions

---

## Screen Routing

### `app.showScreen(screenName)`
**Parameters**:
- `screenName`: string; one of 'home', 'editor', 'review', 'game', 'result'

**Behavior**:
1. Hide current screen's DOM elements
2. Show target screen's DOM elements
3. Update `app.state.currentScreen`
4. Trigger screen-specific initialization (e.g., render first question on 'game' screen)

**Valid Transitions**:
```
home → editor
editor → review (if quiz valid) | home (cancel)
review → game (start challenge) | editor (edit quiz)
game → game (next question) | result (final answered)
result → game (play again, reset challenge) | home (new quiz) | editor (edit)
```

**Invalid Transitions**: Silently prevented; no state change

---

## Event Delegation

### Quiz Editor Events

**Create/Update Quiz**
- **Trigger**: User clicks "Create Quiz" or "Save Changes" button
- **Handler**: `app.onQuizSubmit(event)`
- **Action**:
  1. Call `quiz.validate(formData)`
  2. If valid: Save to Local Storage; navigate to review screen; update `app.state.currentQuiz`
  3. If invalid: Show validation errors; preserve form data; refocus error field

**Cancel Quiz Editing**
- **Trigger**: User clicks "Cancel" button
- **Handler**: `app.onQuizCancel(event)`
- **Action**:
  1. If editing existing quiz: Go to review screen; discard changes
  2. If creating new quiz: Go to home screen; discard form data
  3. Update `app.state.currentScreen`

**Add/Delete Question**
- **Trigger**: User clicks "Add Question" or "Delete Question" button
- **Handler**: Managed by quiz.js; app observes via callback
- **Action**: Update form UI; trigger validation re-run

---

### Review Screen Events

**Start Challenge**
- **Trigger**: User clicks "Start Treasure Hunt" button
- **Handler**: `app.onStartChallenge(event)`
- **Action**:
  1. Call `game.initChallenge(app.state.currentQuiz)`
  2. Update `app.state.currentChallenge`
  3. Navigate to game screen; display first question

**Edit Quiz**
- **Trigger**: User clicks "Edit Quiz" button
- **Handler**: `app.onReviewEdit(event)`
- **Action**:
  1. Navigate to editor screen
  2. Load `app.state.currentQuiz` into form
  3. Preserve `app.state.currentChallenge` (reset only if changes submitted)

---

### Game Screen Events

**Select Answer**
- **Trigger**: User clicks an answer option radio button
- **Handler**: Managed by game.js; app observes via callback
- **Action**: Update visual highlighting; enable "Confirm" button

**Confirm Answer**
- **Trigger**: User clicks "Confirm" button
- **Handler**: `app.onAnswerConfirm(event)`
- **Action**:
  1. Call `game.recordAnswer(selectedOptionIndex)`
  2. Update `app.state.currentChallenge`
  3. Show feedback (correct/incorrect + correct answer if wrong)
  4. Update score and map display
  5. If final question: Navigate to result screen
  6. Else: Show "Next Question" button; update UI for next question

**Answer Change (Before Confirm)**
- **Trigger**: User clicks a different answer option
- **Handler**: Managed by game.js
- **Action**: Deselect previous option; highlight new option; no state change

**Answer Change (After Confirm)**
- **Trigger**: User attempts to click a different option after confirming
- **Handler**: Managed by game.js
- **Action**: Silently prevent; display disabled state or tooltip "Answer locked"

---

### Result Screen Events

**Open Treasure Chest**
- **Trigger**: User clicks "Open Treasure Chest" button (only visible if `isTreasureUnlocked`)
- **Handler**: `app.onOpenTreasure(event)`
- **Action**:
  1. Show completion animation and message
  2. Display "Play Again" and "Create New Quiz" options

**Play Again**
- **Trigger**: User clicks "Play Again" button
- **Handler**: `app.onPlayAgain(event)`
- **Action**:
  1. Call `game.resetChallenge()`
  2. Update `app.state.currentChallenge`
  3. Navigate to game screen; display first question

**Create New Quiz**
- **Trigger**: User clicks "Create New Quiz" button
- **Handler**: `app.onNewQuiz(event)`
- **Action**:
  1. Clear `app.state.currentQuiz` and `app.state.currentChallenge`
  2. Navigate to home screen
  3. Show empty editor form

---

## Module Coordination

### Call Pattern: app ↔ quiz

```javascript
const quiz = quiz.createFromForm(formData);
const isValid = quiz.validate(quiz);
if (isValid) {
  storage.saveQuiz(quiz);
  app.state.currentQuiz = quiz;
}
```

### Call Pattern: app ↔ game

```javascript
const challenge = game.initChallenge(app.state.currentQuiz);
app.state.currentChallenge = challenge;

// On answer confirmation:
const result = game.recordAnswer(challenge, questionIndex, answerIndex);
app.state.currentChallenge = result.challenge;  // Mutated challenge
showFeedback(result.isCorrect, result.correctAnswer);
```

### Call Pattern: app ↔ storage

```javascript
const quiz = storage.loadQuiz(quizId);
storage.saveQuiz(quiz);
```

---

## Error Handling

### Malformed Saved Quiz
- **Detection**: `app.init()` parses JSON and validates schema
- **Recovery**: Show message "Saved quiz is corrupted. Create a new quiz?" with button to start fresh

### Quiz Validation Failures
- **Detection**: `quiz.validate()` returns false and error messages
- **Recovery**: Show inline error messages; preserve form data; highlight error field

### State Inconsistencies
- **Detection**: `app.state.currentChallenge` is null but `currentScreen` is 'game'
- **Recovery**: Silently reset to home screen; log error to console (no external error service)

---

## Testing Checkpoints

- [ ] `app.init()` loads saved quiz or shows home screen
- [ ] Quiz creation navigates home → editor → review → game → result
- [ ] "Cancel" discards form changes and returns to previous screen
- [ ] "Edit Quiz" from review returns to editor with data intact
- [ ] "Play Again" resets game state but preserves quiz
- [ ] "Create New Quiz" from result clears all state
- [ ] Malformed saved quiz shows recovery message
- [ ] Invalid quiz shows validation errors and preserves form data
