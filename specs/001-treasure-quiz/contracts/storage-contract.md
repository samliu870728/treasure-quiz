# Contract: Storage Module (storage.js)

## Purpose
Abstract Local Storage operations. Provide a simple, typed interface for saving and loading quizzes. Handle JSON serialization/deserialization and basic error handling (malformed data, quota errors).

## Quiz Persistence

### `storage.saveQuiz(quiz)`
**Parameters**:
- `quiz`: Quiz object (validated)

**Returns**: boolean (true if saved; false if error)

**Behavior**:
1. Serialize quiz to JSON string: `JSON.stringify(quiz)`
2. Get Local Storage key: `treasureQuiz-${quiz.id}`
3. Set key-value pair in Local Storage: `localStorage.setItem(key, jsonString)`
4. Return true on success

**Error Handling**:
- Catch `QuotaExceededError`: Log to console; show user message "Quiz data is too large to save"
- Catch `SecurityError` (e.g., localStorage disabled): Log to console; show message "Quiz cannot be saved in this browser"
- For other errors: Log to console; return false

**Example**:
```javascript
const quiz = {
  id: "abc123",
  name: "World Capitals",
  questions: [...]
};
const success = storage.saveQuiz(quiz);
// Sets localStorage["treasureQuiz-abc123"] = '{"id":"abc123",...}'
```

---

### `storage.loadQuiz(quizId)`
**Parameters**:
- `quizId`: string (quiz ID)

**Returns**: Quiz object or null

**Behavior**:
1. Get Local Storage key: `treasureQuiz-${quizId}`
2. Retrieve value: `localStorage.getItem(key)`
3. If not found: Return null
4. If found: Parse JSON: `JSON.parse(jsonString)`
5. Validate structure (see below)
6. If valid: Return Quiz object
7. If invalid: Return null; log error to console

**Validation on Load**:
- Must have: `id`, `name`, `questions` array
- Each question must have: `id`, `text`, `options` (array of 4), `correctAnswerIndex` (0–3)
- If validation fails: Log error; return null (do not throw)

**Example**:
```javascript
const quiz = storage.loadQuiz("abc123");
if (quiz) {
  console.log("Loaded quiz:", quiz.name);
} else {
  console.log("Quiz not found or corrupted");
}
```

---

### `storage.deleteQuiz(quizId)`
**Parameters**:
- `quizId`: string

**Returns**: boolean (true if deleted; false if not found)

**Behavior**:
1. Get Local Storage key: `treasureQuiz-${quizId}`
2. Check if key exists: `localStorage.getItem(key) !== null`
3. If exists: `localStorage.removeItem(key)`; return true
4. If not exists: Return false

**Use Case**: Future feature (not in MVP)

---

## Quiz Discovery

### `storage.getAllQuizIds()`
**Parameters**: None

**Returns**: string[] (array of quiz IDs)

**Behavior**:
1. Iterate all keys in Local Storage
2. Filter keys matching pattern `treasureQuiz-*`
3. Extract quiz IDs from keys
4. Return array of IDs

**Use Case**: Future feature for quiz list/gallery (not in MVP)

**Example**:
```javascript
const ids = storage.getAllQuizIds();
// Returns: ["abc123", "def456", "ghi789"]
```

---

## Validation Helper

### `storage.isValidQuiz(obj)`
**Parameters**:
- `obj`: any (object to validate)

**Returns**: boolean

**Behavior**:
1. Check typeof obj === 'object' and obj !== null
2. Check obj.id is string and non-empty
3. Check obj.name is string and non-empty
4. Check obj.questions is array and has ≥ 1 element
5. For each question in obj.questions:
   - Check question.id is string and non-empty
   - Check question.text is string and non-empty
   - Check question.options is array of exactly 4 strings, all non-empty
   - Check question.correctAnswerIndex is number in [0, 1, 2, 3]
6. Return true only if all checks pass

**Use Case**: Validation on app startup or when loading

---

## Error Recovery

### `storage.getLastError()`
**Parameters**: None

**Returns**: string or null

**Behavior**:
- Maintain module-level `lastError` variable
- Each storage operation sets this on error
- Caller can check error message for debugging
- Return null if no recent error

**Use Case**: Debugging; console logging only (not user-facing in MVP)

---

## Example Integration

### App Startup Flow

```javascript
// app.js
const quizId = getQuizIdFromLastSession();  // Stored in sessionStorage or app memory

if (quizId) {
  const quiz = storage.loadQuiz(quizId);
  if (quiz) {
    app.state.currentQuiz = quiz;
    showReviewScreen();
  } else {
    // Quiz corrupted or deleted
    showErrorMessage("Saved quiz is corrupted. Create a new quiz?");
    showHomeScreen();
  }
} else {
  // First use or cleared quiz
  showHomeScreen();
}
```

### Quiz Creation Flow

```javascript
// app.js
function onQuizSubmit(formData) {
  const quiz = quiz.createFromForm(formData);
  const validation = quiz.validate(quiz);
  
  if (!validation.isValid) {
    showValidationErrors(validation.errors);
    return;
  }
  
  const saved = storage.saveQuiz(quiz);
  if (!saved) {
    showErrorMessage("Could not save quiz. Please try again.");
    return;
  }
  
  app.state.currentQuiz = quiz;
  showReviewScreen();
}
```

---

## Storage Limits & Capacity

**Local Storage Budget**: ~5–10 MB (browser-dependent)

**This MVP**:
- Single quiz per key
- Typical quiz: 10–50 KB (1–3 questions)
- Plenty of room for MVP use case

**Future Considerations** (out of scope):
- Multiple quiz storage
- Quota checking before save
- Compression or archival
- Export/import to bypass quota

---

## Browser Compatibility

**Supported Browsers**:
- Chrome/Chromium (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

**API Used**:
- `localStorage.getItem()` (ES5, widely supported)
- `localStorage.setItem()` (ES5, widely supported)
- `localStorage.removeItem()` (ES5, widely supported)
- `JSON.stringify()` / `JSON.parse()` (ES5, widely supported)

**Fallback for Unavailable localStorage**:
- Catch SecurityError (e.g., private browsing on some browsers)
- Show message to user: "This browser does not support saving quizzes locally"
- Allow app to run without persistence (quiz is created but not saved)

---

## Testing Checkpoints

- [ ] `saveQuiz()` stores quiz in localStorage with correct key
- [ ] `loadQuiz()` retrieves quiz and parses JSON correctly
- [ ] `loadQuiz()` returns null if quiz not found
- [ ] `loadQuiz()` returns null if JSON is malformed
- [ ] `loadQuiz()` returns null if quiz structure is invalid
- [ ] `loadQuiz()` validates all required fields (id, name, questions, question details)
- [ ] `deleteQuiz()` removes quiz from localStorage
- [ ] `deleteQuiz()` returns false if quiz not found
- [ ] `getAllQuizIds()` returns array of quiz IDs from localStorage
- [ ] `isValidQuiz()` returns true for valid quiz object
- [ ] `isValidQuiz()` returns false for invalid or missing fields
- [ ] Quiz saved with quiz.id can be loaded with same ID
- [ ] Multiple quizzes stored separately in localStorage
- [ ] Reload browser and quiz persists with same data
- [ ] Very long quiz text saved without truncation
