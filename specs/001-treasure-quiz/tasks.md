---

description: "Task list for TreasureQuiz feature implementation"
feature: "TreasureQuiz"
phase: "Implementation"

---

# Tasks: TreasureQuiz

**Input**: Design documents from `/specs/001-treasure-quiz/`

**Prerequisites**: plan.md (✅), spec.md (✅), data-model.md (✅), contracts/ (✅), quickstart.md (✅)

**Approach**: Tasks organized by user story (P1 stories first, then P2). Each story is independently implementable and testable. Foundational tasks block all story work.

## Format: `- [ ] [ID] [P?] [Story] Description with file path`

- **[P]**: Parallelizable task (different files, no dependencies)
- **[Story]**: User story label (e.g., US1, US2) — ONLY for story-phase tasks
- **File path**: Exact location of implementation or test

---

## Phase 1: Setup (Project Infrastructure)

**Purpose**: Initialize project structure and entry point

- [x] T001 Create `index.html` with semantic HTML structure for quiz creation form, game UI, and results screen
- [x] T002 Create `css/style.css` with responsive styles for desktop (≥1024px), tablet (768–1023px), and portrait mobile (320–767px)
- [x] T003 [P] Create `js/app.js` with app initialization and screen routing logic (home → create → review → game → results)
- [x] T004 [P] Create `js/storage.js` with Local Storage wrapper (save, load, delete, JSON serialization)
- [x] T005 [P] Create `js/quiz.js` with Quiz factory and question CRUD functions
- [x] T006 [P] Create `js/game.js` with Challenge initialization and game flow engine

**Checkpoint**: All modules created; app loads without errors in browser console ✅

---

## Phase 2: Foundational (Data Persistence & Validation)

**Purpose**: Core infrastructure that blocks no story work until complete

**⚠️ CRITICAL**: No user story implementation can begin until this phase is complete

- [x] T007 Implement `storage.js` - `saveQuiz(quiz)` function to persist Quiz object to Local Storage with key based on quiz ID
- [x] T008 Implement `storage.js` - `loadQuiz(quizId)` function to retrieve Quiz from Local Storage with error recovery if data is corrupted
- [x] T009 [P] Implement `storage.js` - `deleteQuiz(quizId)` function to remove Quiz from Local Storage
- [x] T010 [P] Implement `storage.js` - `getAllQuizzes()` function to return array of all saved quizzes (for future quiz list feature)
- [x] T011 Implement `quiz.js` - `validateQuiz(quiz)` function to check name non-empty and questions array non-empty with at least one valid question
- [x] T012 Implement `quiz.js` - `validateQuestion(question)` function to check text non-empty, exactly 4 non-empty options, correctAnswerIndex in range [0-3]
- [x] T013 Implement `quiz.js` - `createQuiz(name)` factory to generate new Quiz with id, name, timestamps, empty questions array
- [x] T014 Implement `quiz.js` - `createQuestion(text, options, correctAnswerIndex)` factory to generate new Question with validation
- [x] T015 [P] Implement `game.js` - `initializeChallenge(quiz)` function to create Challenge object with all game state reset (score 0, all map pieces locked, all questions unanswered)
- [x] T016 [P] Implement `game.js` - `recordAnswer(challenge, questionIndex, selectedOption)` function to update challenge state and calculate correctness
- [x] T017 [P] Implement `game.js` - `getGameState(challenge)` function to query current state (question number, score, unlocked pieces, completion flag)
- [x] T018 [P] Implement `game.js` - `resetChallenge(challenge)` function to reset game state (score 0, all questions unanswered) but preserve quiz definition

**Checkpoint**: All data model functions implemented and tested with console validation (no errors when calling functions with valid/invalid inputs) ✅

---

## Phase 3: User Story 1 - Create and Configure Quiz (Priority: P1) 🎯 MVP

**Goal**: Users can create a quiz with name and multiple-choice questions, with validation that prevents invalid quizzes from being saved.

**Independent Test**: User opens Home screen → clicks "Create New Quiz" → enters quiz name → adds question with 4 options and selects correct answer → clicks "Save Quiz" → review screen appears with quiz name and question count → quiz persists after browser reload.

### Implementation for User Story 1

- [x] T019 [P] [US1] Create "Home" screen UI in `index.html` with "Create New Quiz" and "Load Quiz" buttons, displayed on app startup
- [x] T020 [US1] Create "Quiz Editor" screen UI in `index.html` with quiz name input field, questions list, "Add Question" button, "Save Quiz" button, styled with responsive flex layout
- [x] T021 [US1] Create "Question Editor" sub-form UI in `index.html` with fields for: question text, 4 option inputs, radio buttons to select correct answer, "Save Question" and "Delete Question" buttons
- [x] T022 [P] [US1] Implement "Quiz Editor" event handler in `app.js` - "Create New Quiz" button click → init new quiz, show editor, set focus to name field
- [x] T023 [P] [US1] Implement "Add Question" button handler in `app.js` - click → show question editor form with empty fields
- [x] T024 [P] [US1] Implement "Save Question" handler in `app.js` - validate question → if valid, add to quiz object → if invalid, show error message and preserve entered data
- [x] T025 [US1] Implement "Save Quiz" handler in `app.js` - validate quiz (name non-empty, ≥1 valid question) → if valid, call `storage.saveQuiz()` and navigate to review screen → if invalid, show error and preserve data
- [x] T026 [P] [US1] Implement "Delete Question" handler in `app.js` - remove question from quiz, update question list display
- [x] T027 [P] [US1] Implement "Edit Question" handler in `app.js` - click on existing question → populate editor form with current data → "Save Question" updates quiz
- [x] T028 [US1] Implement error display in `app.js` - validation errors show non-destructively (field highlight, inline error message) without erasing user input
- [x] T029 [P] [US1] Implement app initialization in `app.js` - on page load, check for saved quiz → if exists, load it and show editor; if none, show home screen
- [x] T030 [US1] Implement Local Storage persistence trigger in `app.js` - after each question add/edit/delete, call `storage.saveQuiz()` to persist changes immediately

**Checkpoint**: User Story 1 complete — user can create, edit, delete questions in a quiz; quiz persists to Local Storage; validation errors are clear but non-destructive ✅

---

## Phase 4: User Story 2 - Review and Start Challenge (Priority: P1)

**Goal**: Users see a review screen confirming quiz validity before gameplay begins, with option to edit or start.

**Independent Test**: User completes User Story 1 quiz creation → review screen appears showing quiz name, question count, map piece count (= question count) → user can click "Edit Quiz" to return to editor or "Start Challenge" to begin game.

### Implementation for User Story 2

- [x] T031 Create "Review Screen" UI in `index.html` with quiz name, question count, map piece count, "Edit Quiz" and "Start Challenge" buttons, styled centered with readable spacing
- [x] T032 [P] [US2] Implement review screen navigation in `app.js` - after quiz save, transition to review screen and display quiz summary
- [x] T033 [P] [US2] Implement "Edit Quiz" button handler in `app.js` - click → return to quiz editor with all data intact
- [x] T034 [P] [US2] Implement "Start Challenge" button handler in `app.js` - click → call `game.initializeChallenge(quiz)` to reset game state → navigate to game screen
- [x] T035 [US2] Implement quiz summary display in `app.js` - populate review screen fields with quiz.name, quiz.questions.length, map piece count
- [x] T036 [P] [US2] Add CSS styling in `css/style.css` for review screen (card layout, button styling, responsive on mobile)

**Checkpoint**: User Story 2 complete — review screen functional; user can navigate between editor, review, and game start ✅

---

## Phase 5: User Story 3 - Answer Questions and Unlock Map Pieces (Priority: P1)

**Goal**: During challenge, user answers questions one at a time. Correct answers score 1 point and unlock map piece; incorrect answers show correct answer without scoring.

**Independent Test**: User plays 3-question quiz, answers 2 correctly and 1 incorrectly. Final score is 2, two map pieces shown unlocked. On each question, user can select option (highlighted), change selection before confirming, then confirm (locked). Feedback (correct/incorrect) shown immediately. Correct answer revealed for incorrect answers.

### Implementation for User Story 3

- [x] T037 Create "Game Screen" UI in `index.html` with: question text, 4 answer option buttons (mutually exclusive selection), confirm button, current question number, score display, unlocked map pieces progress bar, all responsive
- [x] T038 [P] [US3] Implement game screen display in `app.js` - show first question with all options unhighlighted
- [x] T039 [P] [US3] Implement option selection handler in `app.js` - clicking option → highlight selected, unhighlight others (before confirmation)
- [x] T040 [P] [US3] Implement answer change handler in `app.js` - before confirmation, user can click different option → previous selection unhighlighted, new selection highlighted
- [x] T041 [US3] Implement confirm-answer handler in `app.js` - click confirm → lock answer, call `game.recordAnswer()` → show correct/incorrect feedback immediately
- [x] T042 [P] [US3] Implement feedback display in `app.js` - if correct: show "✓ Correct!" in green → if incorrect: show "✗ Incorrect" and reveal correct answer in green
- [x] T043 [US3] Implement scoring update in `app.js` - after confirming correct answer, increment score display, unlock corresponding map piece (visual highlight)
- [x] T044 [P] [US3] Implement map piece unlock in `app.js` - track unlocked pieces array; after each question, update progress bar to show unlocked/total pieces
- [x] T045 [P] [US3] Implement question progression in `app.js` - show "Next Question" button after feedback → click → move to next question (or results if last)
- [x] T046 [US3] Implement answer locking in `app.js` - after confirmation, prevent option clicks and confirm button re-click on current question
- [x] T047 [P] [US3] Implement progress display in `app.js` - always show: current question number (e.g., "Question 2 of 5"), current score (e.g., "Score: 1"), unlocked map pieces count
- [x] T048 [P] [US3] Add CSS styling in `css/style.css` for game screen: button states (normal, selected, disabled, locked), feedback colors (green/red), responsive layout with no horizontal scroll

**Checkpoint**: User Story 3 complete — user plays through quiz with immediate feedback, scoring, map piece unlocking, and locked answers ✅

---

## Phase 6: User Story 4 - View Results and Open Treasure (Priority: P1)

**Goal**: After all questions answered, user sees final result screen with score, map pieces, and treasure chest. If score = total questions, chest is unlocked and can be opened.

**Independent Test**: User completes challenge with all correct answers → results screen shows "Perfect! You found the treasure!" message, complete map (all pieces), unlocked chest, "Open Treasure" button → click opens chest → completion message displayed. Also: if user completes with partial score → results show final score, unlocked pieces, locked chest, encouraging message, "Play Again" button.

### Implementation for User Story 4

- [x] T049 Create "Results Screen" UI in `index.html` with: final score display, treasure map (visual grid of locked/unlocked pieces), treasure chest image/graphic (locked/unlocked state), result message (dynamic based on score), "Open Treasure" button (if unlocked), "Play Again" button, responsive layout
- [x] T050 [US4] Implement results screen navigation in `app.js` - after last question answered, transition to results screen
- [x] T051 [P] [US4] Implement final score display in `app.js` - show final score and total questions (e.g., "Final Score: 5 of 5")
- [x] T052 [P] [US4] Implement treasure map display in `app.js` - render grid of map pieces (one per question) with locked/unlocked visual state based on challenge.mapPiecesUnlocked array
- [x] T053 [US4] Implement treasure chest unlock logic in `app.js` - if challenge.score === quiz.questions.length, set isTreasureUnlocked = true, show unlocked chest visual, show "Open Treasure" button
- [x] T054 [P] [US4] Implement treasure chest lock display in `app.js` - if score < total questions, show locked chest visual, no "Open Treasure" button, show encouraging message
- [x] T055 [P] [US4] Implement result message in `app.js` - if score = total: "Perfect! You found the treasure!" → if score > 50% and < 100%: "Great effort! You found X pieces of the treasure." → if score ≤ 50%: "Good try! Learn the answers and play again."
- [x] T056 [US4] Implement "Open Treasure" button handler in `app.js` - click (only if unlocked) → show completion animation and message (e.g., "🎉 You are a treasure hunter!")
- [x] T057 [P] [US4] Add CSS styling in `css/style.css` for results screen: map piece grid, chest locked/unlocked visuals, button states, message text colors (green for perfect, yellow for partial), animations for chest opening
- [x] T058 [P] [US4] Implement responsive treasure map in `css/style.css` - map pieces grid adapts to screen width: desktop (4 columns), tablet (2-3 columns), mobile (single column or 2 columns with smaller pieces), no horizontal scroll

**Checkpoint**: User Story 4 complete — results screen displays correctly for perfect and partial scores; chest unlocks appropriately; user can open chest or play again ✅

---

## Phase 7: User Story 5 - Restart Challenge (Priority: P2)

**Goal**: User can restart completed challenge to play quiz again without losing saved quiz definition.

**Independent Test**: User completes challenge → results screen shows "Play Again" button → click → challenge resets (score 0, all questions unanswered, all map pieces locked, question 1 displayed) → quiz definition (name, questions, options, correct answers) remains unchanged → can play through again.

### Implementation for User Story 5

- [x] T059 [P] [US5] Implement "Play Again" button handler in `app.js` - click → call `game.resetChallenge()` → navigate back to game screen question 1
- [x] T060 [P] [US5] Implement challenge reset in `app.js` - after reset, all game state cleared (score 0, all map pieces locked, all question results unanswered) but quiz definition persists
- [x] T061 [P] [US5] Verify quiz data integrity in `app.js` - after reset and full replay, quiz definition must be identical (name, questions, options, correct answers unchanged)
- [x] T062 [P] [US5] Add CSS styling in `css/style.css` for "Play Again" button (consistent with primary action buttons)

**Checkpoint**: User Story 5 complete — user can restart and replay quiz multiple times without data loss ✅

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Improvements, edge cases, and validation across all stories

- [ ] T063 [P] Test quiz persistence in `tests/` (manual or automated) - create quiz, reload browser, verify quiz data loaded correctly from Local Storage
- [ ] T064 [P] Test validation errors in `tests/` - try creating quiz with empty name, zero questions, questions with empty options, missing correct answer selection → verify errors shown and data preserved
- [ ] T065 [P] Test answer locking in `tests/` - answer question, verify cannot change answer after confirmation
- [ ] T066 [P] Test map piece progression in `tests/` - play quiz, verify each correct answer unlocks exactly one map piece, incorrect answers unlock zero pieces
- [ ] T067 [P] Test treasure chest unlock in `tests/` - complete quiz with perfect score → verify chest unlocked → complete quiz with partial score → verify chest locked
- [ ] T068 [P] Test responsive design in `tests/` - verify layout and interaction on desktop (≥1024px), tablet (768–1023px), portrait mobile (320–767px) without horizontal scroll
- [ ] T069 [P] Test quiz editing in `tests/` - after creating quiz, edit question text, change options, change correct answer → save → reload → verify changes persisted
- [ ] T070 [P] Test quiz deletion in `tests/` - delete question from quiz → verify question list updated, map piece count updated
- [ ] T071 [P] Test browser close/reload recovery in `tests/` - mid-challenge close browser → reload → verify quiz persists, game state resets (start from home screen)
- [ ] T072 [P] Test answer option edge cases in `tests/` - create question with duplicate answer text → verify allowed (not validated as error); verify all options remain distinct on display
- [x] T073 Code cleanup and refactoring in `js/` - ensure no console errors, consistent naming, remove dead code, modular organization verified
- [ ] T074 Run quickstart.md validation scenarios manually to verify all 10 scenarios pass (quiz creation, validation, game flow, results, editing, responsive design, error recovery, answer locking, map progression, full end-to-end)
- [x] T075 [P] Update documentation in `README.md` if created - include setup steps, validation instructions, tech stack summary

**Checkpoint**: All edge cases tested; responsive design verified; quickstart scenarios pass; code clean and documented

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately ✅
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories ⚠️
- **User Stories (Phase 3–7)**: All depend on Foundational phase completion
  - P1 stories (US1, US2, US3, US4) can proceed in sequence or parallel if team capacity
  - P2 stories (US5) start after P1 stories or in parallel if separate developer
- **Polish (Phase 8)**: Depends on all desired user stories complete

### User Story Sequence

**Sequential (Recommended for Single Developer)**:
1. Phase 3: User Story 1 (Quiz Creation) — foundational feature
2. Phase 4: User Story 2 (Review Screen) — validation gate before gameplay
3. Phase 5: User Story 3 (Answer & Score) — core gameplay loop
4. Phase 6: User Story 4 (Results & Treasure) — completion and reward
5. Phase 7: User Story 5 (Restart) — replay capability

**Parallel Opportunities** (With 2+ Developers):
- After Foundational (Phase 2) complete:
  - Developer A: Phase 3 (Quiz Creation)
  - Developer B: Phase 4 (Review) — can work in parallel with A if contracts clear
  - Once A+B done, Developer C can start Phase 5 (Game Flow) in parallel with A's phase 4 work

### Within Each Phase

- All `[P]` tasks can run in parallel (different files, no dependencies)
- Non-parallel tasks (`[P]` omitted) must complete in order within their phase
- Example Phase 3 parallelization:
  - T019, T022, T023, T024, T026, T027 can run in parallel (all `[P]`)
  - T020, T021, T025, T028 depend on UI structure (must follow)
  - T029, T030 depend on app.js structure (follow T022)

---

## Implementation Strategy

### MVP First (User Story 1 + 2 + 3 + 4 Only)

1. **Complete Phase 1 (Setup)**: All module files created
2. **Complete Phase 2 (Foundational)**: Storage, validation, game engine ready
3. **Complete Phase 3 (Quiz Creation)**: Users can create and save quizzes
4. **Complete Phase 4 (Review)**: Users see validation gate before gameplay
5. **Complete Phase 5 (Answer & Score)**: Core gameplay loop functional
6. **Complete Phase 6 (Results & Treasure)**: Users see final score and unlocked treasure
7. **STOP and VALIDATE**: Test all stories end-to-end (create quiz → review → play → results → open chest)
8. **Deploy/Demo MVP**: Feature is complete without replay

**MVP Scope**: Perfect for initial launch. Users experience full feature, learn objectives, unlock treasure. Replay (US5) can follow in second iteration if desired.

### Incremental Delivery Path

1. **Sprint 1 - Core Gameplay (Phases 1–6)**:
   - Setup + Foundational + Quiz Creation + Review + Game + Results
   - MVP ready for user testing
   - Estimated: 2–3 days for small team

2. **Sprint 2 - Replay & Polish (Phases 7–8)**:
   - Add Restart Challenge
   - Complete testing, responsive validation, edge cases
   - Deploy full feature
   - Estimated: 1 day

### Team Strategy (Single Developer)

1. Complete Phases 1–2 in sequence (setup + foundation)
2. Complete Phases 3–6 in sequence (all P1 stories)
3. Optional: Complete Phase 7 (P2 feature)
4. Complete Phase 8 (testing + polish)

**Time Estimate**: ~3–4 days for full implementation including testing

---

## Parallel Execution Examples

### Phase 5 (User Story 3) Parallelization

```
Launch all [P] tasks together:
- T037: Game Screen UI
- T039: Option selection handler
- T040: Answer change handler
- T043: Map piece unlock
- T045: Question progression
- T047: Progress display
- T048: CSS styling

Then sequence:
- T038: Game screen display (depends on T037 UI)
- T041: Confirm-answer handler (depends on T038, T016)
- T042: Feedback display (depends on T041)
- T044: Map piece unlock continuation (depends on T043)
- T046: Answer locking (depends on T041)
```

### Phase 6 (User Story 4) Parallelization

```
Launch all [P] tasks together:
- T049: Results Screen UI
- T051: Score display
- T052: Map display
- T054: Locked chest display
- T055: Result message
- T057: CSS styling
- T058: Responsive map

Then sequence:
- T050: Results navigation (depends on UI ready)
- T053: Chest unlock logic (depends on T051, T052)
- T056: Open treasure handler (depends on T053)
```

---

## Format Verification Checklist

✅ All tasks have checkbox format: `- [ ]`
✅ All tasks have Task ID: T001–T075
✅ Parallelizable tasks marked: `[P]`
✅ Story tasks marked: `[US1]`, `[US2]`, `[US3]`, `[US4]`, `[US5]`
✅ All tasks have file path in description
✅ Tasks organized by phase and user story
✅ Dependencies clearly documented
✅ Parallel opportunities identified per phase and story

---

## Notes

- Validation is **non-destructive**: errors shown inline without erasing user input (per FR-002, FR-003, FR-006, FR-007)
- Answer **locking** is enforced: once confirmed, answer cannot be changed (per FR-015)
- **Map piece** unlocking: exactly one piece per correct answer (per FR-018, FR-023, FR-024)
- **Treasure chest**: unlocks only if score = total questions (per FR-025, FR-027)
- **Responsive design**: all phases include CSS tasks for mobile/tablet/desktop (per FR-036 through FR-040)
- **Local Storage persistence**: all data saved immediately after validation (per FR-010)
- **Quiz preservation**: quiz definition survives challenge restart and browser reload (per FR-034)
- **Game state reset**: game state (score, current question, answer results, map pieces) resets on restart (per FR-033)

---

## Done When

- ✅ Phase 1: All 6 module files created and loading
- ✅ Phase 2: All storage, validation, and game functions implemented and callable
- ✅ Phase 3: Quiz creation end-to-end, validation non-destructive, persistence working
- ✅ Phase 4: Review screen functional, navigation correct
- ✅ Phase 5: Game flow complete, scoring correct, map pieces unlocking
- ✅ Phase 6: Results screen complete, treasure unlock logic correct
- ✅ Phase 7: Restart functional, quiz definition preserved
- ✅ Phase 8: All 10 quickstart scenarios passing, responsive design verified, no console errors
- ✅ All tasks follow checklist format (checkbox, ID, [P] and [Story] labels as applicable, file paths)
- ✅ Feature ready for user testing and demo
