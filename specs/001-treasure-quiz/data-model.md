# Data Model: TreasureQuiz

## Overview

TreasureQuiz manages two conceptually separate data domains:

1. **Quiz Data** — Persistent quiz definition (name, questions, options, correct answers)
2. **Game State** — Temporary session state (current question, score, answered results, map pieces, completion flag)

This separation ensures quiz definitions survive challenge restarts and reloads while game state resets as required.

---

## Quiz Data Model

### Quiz
**Persistent Definition**

```javascript
{
  id: string,                      // UUID or timestamp-based unique identifier
  name: string,                    // Non-empty; displayed on review and result screens
  createdAt: number,               // Timestamp (ms) of creation
  lastModified: number,            // Timestamp (ms) of last edit
  questions: Question[]            // Array of Question objects; must have ≥ 1 valid question
}
```

**Validation Rules**:
- `name` must be non-empty (trimmed length > 0); error: "Quiz name is required"
- `questions` must have at least one valid Question; error: "At least one question is required"
- A Quiz is "valid" if name is non-empty AND all questions are valid

**Lifecycle**:
- Created on form submission with initial data
- Persisted to Local Storage immediately after validation
- Updated when user edits questions
- Deleted when user removes the quiz (future scope)
- Preserved across browser reloads and challenge restarts

---

### Question
**Persistent Quiz Item**

```javascript
{
  id: string,                      // UUID or question-index-based identifier
  text: string,                    // Question prompt; non-empty; displayed during challenge
  options: [string, string, string, string],  // Exactly 4 non-empty strings
  correctAnswerIndex: number       // 0–3; index of the correct option in the options array
}
```

**Validation Rules**:
- `text` must be non-empty (trimmed length > 0); error: "Question text is required"
- `options` must be an array of exactly 4 strings
- Each option must be non-empty (trimmed length > 0); error: "All options are required"
- `correctAnswerIndex` must be an integer in range [0, 1, 2, 3] and must be selected (not undefined/null); error: "Select the correct answer"
- A Question is "valid" if all above constraints pass

**Lifecycle**:
- Created when user adds a question via form
- Edited when user modifies text, options, or correct answer
- Deleted when user removes it from the quiz
- Persisted as part of parent Quiz
- Displayed one-at-a-time during challenge

---

## Game State Model

### Challenge
**Temporary Session State**

```javascript
{
  quizId: string,                  // Reference to the Quiz being played
  currentQuestionIndex: number,    // 0-based index of the current question
  score: number,                   // Count of correct answers (0 to questions.length)
  questionResults: QuestionResult[],  // Array of results; one per question in quiz
  mapPiecesUnlocked: boolean[],    // Array of booleans; one per question (locked/unlocked)
  isCompleted: boolean,            // true after final question answered; false initially
  isTreasureUnlocked: boolean      // true iff score === total questions
}
```

**Lifecycle**:
- Initialized when user clicks "Start Challenge" on the review screen
- `currentQuestionIndex` = 0
- `score` = 0
- `questionResults` = array of { questionId, answerGiven, isCorrect } (initially all null/pending)
- `mapPiecesUnlocked` = [false, false, ...] (all locked)
- `isCompleted` = false
- `isTreasureUnlocked` = false
- Mutated during gameplay (see Game Flow below)
- Reset when user clicks "Play Again" (quiz definition preserved, game state discarded)
- Discarded on page reload (app returns to home screen; quiz persists)

---

### QuestionResult
**Per-Question Outcome (Part of Challenge State)**

```javascript
{
  questionId: string,              // Reference to the Question answered
  answerGiven: number,             // 0–3; index of the user's selected option
  isCorrect: boolean               // true if answerGiven === question.correctAnswerIndex
}
```

**Lifecycle**:
- Created when user confirms an answer
- Immutable after creation (answer is locked; no changes allowed)
- Used to calculate score and map-piece unlocking
- Displayed on result screen to show score and unlocked pieces

---

## Validation & Error Handling

### Quiz Creation Validation

**Acceptance**: A quiz is valid when:
1. `name` is non-empty (after trim)
2. `questions` array has at least one Question
3. Every Question in `questions` is valid

**Error States**:
| Condition | Message | User Input Preserved? |
|-----------|---------|----------------------|
| Empty name | "Quiz name is required" | ✓ Yes; form refocused to name field |
| No questions | "At least one question is required" | ✓ Yes; "Add Question" button highlighted |
| Empty question text | "Question text is required" | ✓ Yes; form refocused to text field |
| Fewer than 4 options | "All questions must have 4 answer options" | ✓ Yes; missing fields shown |
| Empty option | "All options are required" | ✓ Yes; form refocused to empty field |
| No correct answer selected | "Select the correct answer for each question" | ✓ Yes; radio button focus |

**Validation Trigger**: 
- On form submission (create/edit quiz)
- On "Start Challenge" button click (final gate before gameplay)

---

## Persistence Layer

### Local Storage Schema

**Key**: `treasureQuiz-{quizId}`

**Value**: JSON string serialized from Quiz object

```json
{
  "id": "abc123",
  "name": "World Capitals",
  "createdAt": 1693209600000,
  "lastModified": 1693209600000,
  "questions": [
    {
      "id": "q1",
      "text": "What is the capital of France?",
      "options": ["Paris", "Lyon", "Marseille", "Nice"],
      "correctAnswerIndex": 0
    }
  ]
}
```

**Lifecycle**:
- Saved immediately after quiz validation
- Updated on every question edit or deletion
- Loaded on app startup
- Loaded when user clicks "Review Quiz" or "Continue Quiz"
- **Not loaded into Challenge state** — Challenge uses quizId reference only

---

## Game Flow State Machine

### States

| State | Triggers | Transitions | Data |
|-------|----------|-------------|------|
| **Home** | App startup (no quiz) | → Quiz Editor | None |
| **Quiz Editor** | User creates/edits quiz | → Review (on valid) \| → Home (cancel) | Quiz Data |
| **Review** | Start Challenge clicked | → Game (begin) \| → Quiz Editor (edit) | Quiz + Challenge (initialized) |
| **Game** | Playing challenge | → Game (next question) \| → Result (final answered) | Challenge (updated) |
| **Result** | All questions answered | → Home (new quiz) \| → Game (play again) | Quiz + Challenge (preserved for replay) |

### State Transitions & Data Changes

#### Home → Quiz Editor
- **Trigger**: App startup with no saved quiz OR user clicks "Create New Quiz"
- **Data Change**: Initialize empty Quiz form
- **No Challenge state created**

#### Quiz Editor → Review
- **Trigger**: User submits valid quiz form
- **Validation**: name non-empty, ≥1 valid question
- **Data Change**: Save Quiz to Local Storage; initialize Challenge state (score=0, all pieces locked)
- **UI Update**: Show review screen with quiz name, question count, map-piece count

#### Quiz Editor → Home
- **Trigger**: User clicks "Cancel"
- **Data Change**: Discard unsaved changes; clear form
- **No Local Storage change**

#### Review → Game
- **Trigger**: User clicks "Start Challenge"
- **Data Change**: Challenge state is ready; display first question
- **No Quiz data change**

#### Review → Quiz Editor
- **Trigger**: User clicks "Edit Quiz"
- **Data Change**: Load Quiz into editor form; preserve Challenge state (will reset if changes submitted)
- **UI Update**: Show quiz editor with current data

#### Game → Game (Next Question)
- **Trigger**: User confirms answer and clicks "Next"
- **Data Changes**:
  - Create QuestionResult for current question
  - Increment score if correct
  - Unlock map piece if correct
  - Increment `currentQuestionIndex`
- **UI Update**: Display next question OR proceed to Result screen

#### Game → Result
- **Trigger**: User answers final question
- **Data Change**: Set `isCompleted = true`; set `isTreasureUnlocked = (score === questions.length)`
- **UI Update**: Show result screen with final score, unlocked map pieces, locked/unlocked chest

#### Result → Game (Play Again)
- **Trigger**: User clicks "Play Again"
- **Data Change**: Reset Challenge state (score=0, all pieces locked, currentQuestionIndex=0, isCompleted=false)
- **Quiz Data**: Preserved unchanged
- **UI Update**: Display first question of same quiz

#### Result → Home
- **Trigger**: User clicks "Create New Quiz"
- **Data Change**: Clear Challenge; discard current quiz (user starts fresh)
- **UI Update**: Show empty quiz editor form

---

## Data Serialization & Deserialization

### Quiz Serialization (Save)
```javascript
const quizJSON = JSON.stringify(quiz);
localStorage.setItem(`treasureQuiz-${quiz.id}`, quizJSON);
```

### Quiz Deserialization (Load)
```javascript
const quizJSON = localStorage.getItem(`treasureQuiz-${quizId}`);
const quiz = JSON.parse(quizJSON);
// Validate quiz structure before using
validateQuiz(quiz);  // Throws error if invalid
```

### Validation on Load
- Parse JSON; catch parse errors and return safe-failure state
- Verify quiz has required fields: id, name, questions array
- Verify each question has required fields: id, text, options (array of 4), correctAnswerIndex (0–3)
- If valid, make available for play or edit
- If malformed, show recovery UI: "Saved quiz is corrupted. Create a new quiz?"

---

## Storage Limits & Cleanup

**Local Storage Budget**: ~5–10 MB typical (browser-dependent)

**This MVP**: Single quiz per Local Storage entry; typical quiz ≤50 KB

**Future Scope** (not in MVP):
- Multiple quiz storage
- Quiz export/import
- Storage quota management
- Quiz deletion

---

## Summary: Entity Relationships

```
Quiz (persistent, definition)
  ├── id (unique)
  ├── name (non-empty)
  ├── questions[] (≥1, all valid)
  │   ├── Question
  │   │   ├── id
  │   │   ├── text (non-empty)
  │   │   ├── options[] (exactly 4, all non-empty)
  │   │   └── correctAnswerIndex (0–3)

Challenge (temporary, session)
  ├── quizId → Quiz.id
  ├── currentQuestionIndex (0 to questions.length-1)
  ├── score (0 to questions.length)
  ├── questionResults[] (one per question in Quiz)
  │   ├── QuestionResult
  │   │   ├── questionId → Question.id
  │   │   ├── answerGiven (0–3)
  │   │   └── isCorrect
  ├── mapPiecesUnlocked[] (one per question; boolean)
  ├── isCompleted (boolean)
  └── isTreasureUnlocked (boolean; true iff score === questions.length)
```

---

## Constraints & Assumptions

- **Single Quiz per Session**: One quiz is loaded/played at a time. Multiple quizzes are out of scope for MVP.
- **No Quiz Sharing**: Quizzes are stored locally and cannot be exported or shared across devices.
- **No User Accounts**: No login, no player profiles, no leaderboards.
- **No Migrations**: Quiz data structure is fixed for MVP; no versioning or backwards compatibility needed.
- **No Encryption**: Quiz data stored in plain-text JSON in Local Storage; assumes single-user browser.
- **Atomic Saves**: Quiz is saved after successful validation; no rollback or transaction support needed.
