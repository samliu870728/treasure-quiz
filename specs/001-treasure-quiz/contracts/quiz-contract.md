# Contract: Quiz Module (quiz.js)

## Purpose
Manage quiz creation, editing, validation, and data structure. Provides factory methods and validation logic. Does not persist to Local Storage (that's storage.js responsibility).

## Quiz Object Factory

### `quiz.createFromForm(formData)`
**Parameters**:
- `formData`: Object with keys: `name`, `questions[]` (array of question form objects)

**Returns**: Quiz object (see data-model.md)

**Behavior**:
1. Generate unique quiz ID (timestamp-based or UUID)
2. Generate unique IDs for each question
3. Set `createdAt` and `lastModified` timestamps
4. Structure questions array from form

**Example Input**:
```javascript
{
  name: "World Capitals",
  questions: [
    {
      text: "Capital of France?",
      options: ["Paris", "Lyon", "Marseille", "Nice"],
      correctAnswerIndex: 0
    }
  ]
}
```

**Example Output**:
```javascript
{
  id: "1693209600000",
  name: "World Capitals",
  createdAt: 1693209600000,
  lastModified: 1693209600000,
  questions: [
    {
      id: "q1",
      text: "Capital of France?",
      options: ["Paris", "Lyon", "Marseille", "Nice"],
      correctAnswerIndex: 0
    }
  ]
}
```

---

## Validation

### `quiz.validate(quiz)`
**Parameters**:
- `quiz`: Quiz object (or form data)

**Returns**: Object
```javascript
{
  isValid: boolean,
  errors: string[]  // Empty if valid
}
```

**Validation Rules** (in order):
1. **Quiz name**: Must be non-empty (trimmed); error: `"Quiz name is required"`
2. **Questions array**: Must have ≥ 1 valid question; error: `"At least one question is required"`
3. **For each question**:
   - **Question text**: Must be non-empty (trimmed); error: `"Question text is required (Q{n})"`
   - **Options array**: Must have exactly 4 entries; error: `"Each question must have 4 options (Q{n})"`
   - **Each option**: Must be non-empty (trimmed); error: `"All options are required (Q{n})"`
   - **Correct answer**: Must be selected (0–3); error: `"Select the correct answer (Q{n})"`

**Behavior**:
- Trim all string values before validation (preserve original data)
- Collect ALL errors before returning (not stop on first error)
- Return both `isValid` flag and error array

**Example**:
```javascript
const result = quiz.validate({
  name: "",  // Will fail
  questions: [
    {
      text: "Q1?",
      options: ["A", "B", "C", "D"],
      correctAnswerIndex: 0
    }
  ]
});

// Returns:
// {
//   isValid: false,
//   errors: ["Quiz name is required"]
// }
```

---

## Question Management

### `quiz.addQuestion(quiz, questionData)`
**Parameters**:
- `quiz`: Quiz object
- `questionData`: { text, options, correctAnswerIndex }

**Returns**: Updated Quiz object

**Behavior**:
1. Generate unique question ID
2. Create Question object
3. Push to quiz.questions array
4. Update quiz.lastModified timestamp
5. Return updated quiz (mutation allowed; caller decides to persist)

**Note**: Does not validate; caller should validate the full quiz after adding

---

### `quiz.editQuestion(quiz, questionId, updatedData)`
**Parameters**:
- `quiz`: Quiz object
- `questionId`: string; ID of question to update
- `updatedData`: { text?, options?, correctAnswerIndex? } (partial update allowed)

**Returns**: Updated Quiz object

**Behavior**:
1. Find question by ID
2. Merge updatedData into question object
3. Update quiz.lastModified timestamp
4. Return updated quiz

**Error**: If questionId not found, throw Error(`Question not found: ${questionId}`)

---

### `quiz.deleteQuestion(quiz, questionId)`
**Parameters**:
- `quiz`: Quiz object
- `questionId`: string; ID of question to remove

**Returns**: Updated Quiz object

**Behavior**:
1. Find question by ID
2. Remove from quiz.questions array
3. Update quiz.lastModified timestamp
4. Return updated quiz

**Note**: Does not validate (quiz may become invalid if last question deleted); caller should validate

---

## Data Sanitization

### `quiz.sanitizeText(text)`
**Parameters**:
- `text`: string

**Returns**: string (sanitized)

**Behavior**:
1. Trim whitespace
2. Remove leading/trailing quotes or special chars (optional; context-dependent)
3. Escape HTML entities if stored (not needed for Local Storage, but good practice)

**Used in**: Validation, form processing

---

## Import/Export (Future)

These are documented for reference but are **out of scope** for MVP.

### `quiz.toJSON(quiz)`
Serialize Quiz to JSON string

### `quiz.fromJSON(jsonString)`
Deserialize Quiz from JSON string

---

## Testing Checkpoints

- [ ] Quiz creation generates unique ID and timestamps
- [ ] Quiz with valid name and ≥1 valid question passes validation
- [ ] Empty name fails validation with correct error message
- [ ] Zero questions fails validation with correct error message
- [ ] Empty question text fails validation
- [ ] Fewer than 4 options fails validation
- [ ] Empty option fails validation
- [ ] No correct answer selected fails validation
- [ ] Multiple validation errors collected and returned
- [ ] Form data preserved after validation failure
- [ ] Add question appends to quiz.questions and updates timestamp
- [ ] Edit question updates specific question data
- [ ] Delete question removes from array and updates timestamp
- [ ] Quiz becomes invalid after deleting last question (validation catches it)
- [ ] Text trimming removes leading/trailing whitespace without losing content
