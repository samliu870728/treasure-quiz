# Quickstart & Validation Guide: TreasureQuiz

## Overview

This guide provides step-by-step instructions to validate that TreasureQuiz works end-to-end. Each scenario is a runnable, observable test of a core feature. These checks are performed manually during development and can be automated later via browser automation if desired.

---

## Prerequisites

- A modern web browser (Chrome, Firefox, Safari, or Edge)
- TreasureQuiz application deployed or running on localhost
- Local Storage enabled in browser
- Console access (F12 or right-click → Inspect → Console)

---

## Validation Scenario 1: Quiz Creation and Persistence

**Feature**: Users can create a quiz with a name and questions, and the quiz persists after reload.

**Setup**: Open the app in a fresh browser tab with no saved quiz.

**Steps**:

1. You should see the Home screen with a "Create New Quiz" button.
2. Click "Create New Quiz".
3. Enter quiz name: `"World Capitals"`.
4. Click "Add Question".
5. Enter question text: `"What is the capital of France?"`
6. Enter four options:
   - A: `Paris`
   - B: `Lyon`
   - C: `Marseille`
   - D: `Nice`
7. Select option A (Paris) as the correct answer.
8. Click "Create Quiz" (or "Save Quiz").

**Expected Outcome**:
- Quiz is saved (no error message).
- Review screen appears showing:
  - Quiz name: "World Capitals"
  - Question count: 1
  - Map piece count: 1

**Verification**:
- ✅ Quiz is non-empty
- ✅ Question is non-empty with exactly 4 options
- ✅ Correct answer is selected
- ✅ No validation errors shown

**Persistence Check**:
9. Press F5 to reload the browser.
10. Expected: Review screen reappears with same quiz data.

**Expected Outcome**:
- Quiz is loaded from Local Storage.
- Review screen shows same data: "World Capitals", 1 question, 1 map piece.

**Verification**:
- ✅ Quiz data persisted across reload
- ✅ Quiz definition unchanged

---

## Validation Scenario 2: Quiz Validation Errors

**Feature**: Invalid quizzes cannot start; validation errors preserve user input.

**Setup**: Start a new quiz creation session (or use previous quiz and click "Edit").

**Steps**:

1. Leave quiz name empty.
2. Click "Start Treasure Hunt" (or equivalent start button).

**Expected Outcome**:
- Error message appears: `"Quiz name is required"`
- Quiz form remains on screen with entered data (if any).
- Quiz does not start.

**Verification**:
- ✅ Empty name validation works
- ✅ Error message is clear
- ✅ User can immediately retry

**Add Question Without Options**:

3. Enter quiz name: `"Test Quiz"`.
4. Click "Add Question".
5. Enter question text: `"Q1?"`
6. Leave option fields empty.
7. Click "Start Treasure Hunt".

**Expected Outcome**:
- Error message appears: `"All options are required (Q1)"` (or similar).
- Form remains with entered data.

**Verification**:
- ✅ Incomplete question validation works
- ✅ Form data preserved

**No Correct Answer Selected**:

8. Fill in four options: `A, B, C, D`.
9. Do not select any option as correct.
10. Click "Start Treasure Hunt".

**Expected Outcome**:
- Error message appears: `"Select the correct answer for each question"` (or similar).
- Form remains with entered data.

**Verification**:
- ✅ Missing correct answer validation works
- ✅ Input preserved

---

## Validation Scenario 3: Game Flow and Scoring

**Feature**: Users play through a quiz, see immediate feedback, and score increases for correct answers.

**Setup**: Use the "World Capitals" quiz from Scenario 1, or create a new 3-question quiz:
- Q1: Capital of France? (correct: Paris)
- Q2: Capital of Germany? (correct: Berlin)
- Q3: Capital of Spain? (correct: Madrid)

**Steps**:

1. Click "Start Treasure Hunt" button on review screen.
2. Game screen appears with Question 1.

**Expected Outcome**:
- Question 1 is displayed: "What is the capital of France?"
- Four options are visible: Paris, Lyon, Marseille, Nice
- Score display shows: "Score: 0/3" (or similar)
- Current question indicator shows: "Question 1 of 3"

**Verification**:
- ✅ First question displayed
- ✅ Score initialized to 0
- ✅ Progress tracking visible

**Answer Correctly**:

3. Click option "Paris".
4. Expected: Option is highlighted.
5. Click "Confirm Answer" button.

**Expected Outcome**:
- Feedback message appears: "Correct! ✓" (or similar positive message)
- Score updates: "Score: 1/3"
- One map piece is now unlocked (visible on screen)
- "Next Question" button appears

**Verification**:
- ✅ Correct answer detected
- ✅ Score increased by 1
- ✅ Map piece unlocked

6. Click "Next Question".
7. Question 2 appears: "What is the capital of Germany?"

**Answer Incorrectly**:

8. Click option "Munich" (incorrect; correct is Berlin).
9. Click "Confirm Answer".

**Expected Outcome**:
- Feedback message appears: "Incorrect. The correct answer is: Berlin"
- Score remains: "Score: 1/3" (no increase)
- No additional map piece is unlocked
- Correct answer "Berlin" is highlighted or labeled
- "Next Question" button appears

**Verification**:
- ✅ Incorrect answer detected
- ✅ Score did not increase
- ✅ Map piece NOT unlocked
- ✅ Correct answer shown

10. Click "Next Question".
11. Question 3 appears.

**Answer Final Question Correctly**:

12. Select "Madrid" and confirm.

**Expected Outcome**:
- Feedback: "Correct! ✓"
- Score updates: "Score: 2/3"
- Second map piece unlocked
- Instead of "Next Question", a button (e.g., "View Results") indicates challenge is complete

**Verification**:
- ✅ Final question answered
- ✅ Score updated correctly (2 correct out of 3)
- ✅ 2 map pieces unlocked (matching 2 correct answers)

---

## Validation Scenario 4: Results and Treasure Chest

**Feature**: Results screen shows final score, unlocked map pieces, and treasure chest state.

**Setup**: Complete a game from Scenario 3 (2 out of 3 correct).

**Steps**:

1. After final question is answered, click "View Results" (or automatic transition).

**Expected Outcome**:
- Results screen appears showing:
  - Final score: "2 out of 3 correct"
  - Map with 2 pieces unlocked (highlighted/colored) and 1 piece locked (grayed out)
  - Treasure chest is **locked** (icon shows locked state)
  - Message: "Great effort! Play again to get the treasure chest." (or similar encouraging message)
  - Buttons: "Play Again" and "Create New Quiz"

**Verification**:
- ✅ Correct score displayed
- ✅ Map pieces shown with correct locked/unlocked state
- ✅ Chest is locked (because not all answers correct)
- ✅ User cannot open chest (button disabled or not present)

**Play Again**:

2. Click "Play Again".

**Expected Outcome**:
- Game restarts at Question 1.
- Score resets to 0.
- All map pieces are locked.
- Question 1 is displayed.

**Verification**:
- ✅ Game state reset
- ✅ Quiz definition preserved (same questions/options)

**Complete Perfectly**:

3. Answer all three questions correctly this time.

**Expected Outcome**:
- Results screen appears with:
  - Final score: "3 out of 3 correct" (or "Perfect score!")
  - Map with all 3 pieces unlocked
  - Treasure chest is **unlocked** (icon shows open/unlocked state)
  - Message: "Perfect score! You unlocked the treasure! 🎉" (or similar)
  - Button: "Open Treasure Chest" (enabled)

**Verification**:
- ✅ All pieces unlocked
- ✅ Chest unlocked
- ✅ Positive completion message

4. Click "Open Treasure Chest".

**Expected Outcome**:
- Animation or screen transition showing treasure opened.
- Completion message: "You found the treasure! Congratulations!" (or similar).
- Buttons to restart or create new quiz.

**Verification**:
- ✅ Chest can be opened when unlocked
- ✅ Completion state clearly indicated

---

## Validation Scenario 5: Quiz Editing

**Feature**: Users can edit quiz questions and changes are saved.

**Setup**: Use the "World Capitals" quiz from previous scenarios.

**Steps**:

1. On the Review screen, click "Edit Quiz".

**Expected Outcome**:
- Quiz editor screen appears with current quiz data populated.
- Quiz name field shows: "World Capitals"
- Question 1 is shown with current text and options.

**Verification**:
- ✅ Current data loaded
- ✅ Form fields pre-filled

**Edit a Question**:

2. Change Question 1 text from `"What is the capital of France?"` to `"What is the capital of Italy?"`.
3. Update option A to `Rome`.
4. Update option B to `Venice`.
5. Keep correct answer as A (Rome).

**Verification**:
- ✅ Form fields editable

6. Click "Save Quiz" or "Update Quiz".

**Expected Outcome**:
- Review screen reappears with updated quiz data.
- Quiz name still shows "World Capitals".
- Question count unchanged.
- Changes are saved to Local Storage.

**Verification**:
- ✅ Question text updated
- ✅ Options updated
- ✅ Changes persisted

**Reload and Verify**:

7. Press F5 to reload the browser.
8. Expected: Review screen reappears with edited quiz.

**Verification**:
- ✅ Edits persisted after reload

**Cancel Edit Without Saving**:

9. Click "Edit Quiz" on review screen.
10. Change question text but do NOT click "Save".
11. Click "Cancel" button.

**Expected Outcome**:
- Returns to review screen without saving changes.
- Quiz data shows original version (before edit).

**Verification**:
- ✅ Cancel discards unsaved changes
- ✅ Persisted data unaffected

---

## Validation Scenario 6: Responsive Design

**Feature**: App is usable on desktop, tablet, and mobile viewports.

**Setup**: Load the app in a browser with DevTools open (F12).

**Desktop (≥1024px)**:

1. Set viewport to 1280×800 (Desktop view).
2. Create and play through a quiz.

**Expected Outcome**:
- All elements fit comfortably on screen.
- No horizontal scrolling needed.
- Buttons and form fields are large and easy to interact with.

**Verification**:
- ✅ Desktop layout usable
- ✅ No unexpected overflow

**Tablet (768px–1023px)**:

3. Set viewport to 800×600 (Tablet view).
4. Create and play through a quiz.

**Expected Outcome**:
- Elements stack logically.
- Answer options may appear in a 2-column grid or stack vertically.
- Form fields are appropriately sized.
- No horizontal scrolling of critical content.

**Verification**:
- ✅ Tablet layout responsive
- ✅ Readable and interactive

**Portrait Mobile (320px–767px)**:

5. Set viewport to 375×667 (iPhone-like portrait).
6. Create a quiz and play through it.

**Expected Outcome**:
- All elements stack vertically.
- Answer options are large and tap-friendly.
- Form fields are full-width or nearly full-width.
- Quiz name, questions, and map display without horizontal scrolling.
- Buttons are large and easy to tap.

**Verification**:
- ✅ Mobile layout usable
- ✅ Touch-friendly elements
- ✅ No horizontal scrolling

---

## Validation Scenario 7: Error Recovery

**Feature**: App handles malformed or missing data gracefully.

**Setup**: Open DevTools (F12 → Console or Application tab).

**Corrupt Saved Quiz**:

1. In the Console, manually corrupt Local Storage:
   ```javascript
   localStorage.setItem('treasureQuiz-test', 'invalid json {');
   ```
2. Reload the page.

**Expected Outcome**:
- App shows error message (e.g., "Saved quiz is corrupted. Create a new quiz?").
- Home screen or quiz editor appears.
- App does not crash.

**Verification**:
- ✅ Malformed JSON handled
- ✅ Safe recovery offered
- ✅ No console errors (or only logged, not displayed to user)

**Clear Local Storage**:

3. Clear Local Storage:
   ```javascript
   localStorage.clear();
   ```
4. Reload the page.

**Expected Outcome**:
- Home screen appears (first-use state).
- User can create a new quiz.

**Verification**:
- ✅ Missing quiz handled
- ✅ First-use experience works

---

## Validation Scenario 8: Answer Locking

**Feature**: Users cannot change their answer after confirming it.

**Setup**: Start a game with any quiz.

**Steps**:

1. Select an answer option and click "Confirm".
2. Feedback and score update are displayed.
3. Attempt to click a different answer option.

**Expected Outcome**:
- The different option does not become selected.
- Original answer remains locked/highlighted.
- No state change occurs.
- Visual feedback (e.g., disabled buttons or tooltip) indicates answer is locked.

**Verification**:
- ✅ Answer cannot be changed post-confirm
- ✅ UI communicates locked state

---

## Validation Scenario 9: Multiple Questions and Map Progression

**Feature**: Map piece count matches number of correct answers; progress is visible throughout challenge.

**Setup**: Create a quiz with 4 questions (any topic).

**Steps**:

1. Start the challenge.
2. Answer Question 1 **correctly**.
   - Expected: Score = 1, 1 map piece unlocked.
3. Answer Question 2 **incorrectly**.
   - Expected: Score = 1, still 1 map piece unlocked.
4. Answer Question 3 **correctly**.
   - Expected: Score = 2, 2 map pieces unlocked.
5. Answer Question 4 **correctly**.
   - Expected: Score = 3, 3 map pieces unlocked.

**Expected Outcome**:
- Throughout the game, score display is accurate: "Score: X/4"
- Throughout the game, map display shows correct number of unlocked pieces.
- At result screen: 3 pieces unlocked, 1 locked; score displays "3 out of 4 correct".

**Verification**:
- ✅ Score tracking accurate
- ✅ Map piece unlocking corresponds to correct answers
- ✅ Progress visible in real-time

---

## Validation Scenario 10: Full End-to-End Flow

**Feature**: Complete user journey from quiz creation to treasure chest opening.

**Setup**: Fresh browser session; no saved quiz.

**Steps**:

1. **Create Quiz**: Open app → Click "Create New Quiz" → Enter "Adventure Quiz" → Add 3 questions (verify all answers) → Click "Create Quiz".
2. **Review Quiz**: Verify review screen shows "Adventure Quiz", 3 questions, 3 map pieces.
3. **Start Challenge**: Click "Start Treasure Hunt" → Play through all 3 questions, answering all **correctly**.
4. **View Results**: Verify all 3 pieces unlocked, score "3/3", treasure chest unlocked, positive message displayed.
5. **Open Treasure**: Click "Open Treasure Chest" → Completion animation/message appears.
6. **Verify Persistence**: Close browser → Reopen → Verify quiz is still available for "Play Again" or editing.

**Expected Outcome**:
- All steps complete without errors.
- Data persists across reload.
- Treasure chest unlocked only on perfect score.

**Verification**:
- ✅ Full flow functional
- ✅ All features integrated
- ✅ User can achieve treasure unlock condition

---

## Summary: Checklist for Manual Testing

| Scenario | Feature | Status |
|----------|---------|--------|
| 1 | Quiz creation and persistence | ☐ Pass |
| 2 | Validation errors | ☐ Pass |
| 3 | Game flow and scoring | ☐ Pass |
| 4 | Results and treasure chest | ☐ Pass |
| 5 | Quiz editing | ☐ Pass |
| 6 | Responsive design (desktop/tablet/mobile) | ☐ Pass |
| 7 | Error recovery | ☐ Pass |
| 8 | Answer locking | ☐ Pass |
| 9 | Multiple questions and map progression | ☐ Pass |
| 10 | Full end-to-end flow | ☐ Pass |

**All checkboxes must be ☑ Pass before the feature is considered complete.**

---

## Known Limitations (MVP)

- **No Multiple Quizzes**: Only one quiz can be stored at a time. Future releases may support multiple quizzes.
- **No Quiz Sharing**: Quizzes are local to the device. Export/import is a future feature.
- **No Animation**: Treasure chest and map interactions are functional but may lack detailed animations in MVP.
- **No Keyboard Navigation**: Keyboard shortcuts are not implemented for MVP; tabbing and Enter key work by default browser behavior.
- **No Undo**: Deleted questions cannot be recovered; this is intentional for MVP simplicity.

---

## Future Validation Enhancements

- Automated browser testing (Playwright, Selenium) for regression testing
- Screenshots/video recording of each scenario
- Performance profiling for large quizzes
- Accessibility testing (screen readers, keyboard navigation)
- Cross-browser compatibility matrix
