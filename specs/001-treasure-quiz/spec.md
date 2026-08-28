# Feature Specification: TreasureQuiz

**Feature Branch**: `001-treasure-quiz`

**Created**: 2026-08-28

**Status**: Draft

**Input**: Build a web app called "TreasureQuiz" with quiz creation, scoring, and treasure-hunt mechanics.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Create and Configure Quiz (Priority: P1)

A user needs to create a quiz containing questions with multiple-choice answers and designate the correct answer for each. This is the foundation—without valid quiz creation, no treasure hunt can occur.

**Why this priority**: P1 is the critical entry point. No learning experience is possible without this core capability.

**Independent Test**: User can create a quiz with a name and at least one valid question (with four non-empty options and one marked correct), save it, and reload the browser to verify persistence. The quiz is ready for play.

**Acceptance Scenarios**:

1. **Given** an empty quiz form, **When** user enters quiz name "World Capitals" and adds a question with four options and selects the correct answer, **Then** the quiz is valid and can be started.
2. **Given** a quiz with an empty name field, **When** user attempts to start the challenge, **Then** an error message appears and the quiz does not start; the entered data is preserved.
3. **Given** a quiz with zero questions, **When** user attempts to start the challenge, **Then** an error message appears; the quiz data is preserved.
4. **Given** an unsaved quiz, **When** user closes or reloads the browser, **Then** the quiz data persists and is available on reload.
5. **Given** a saved quiz, **When** user returns to the quiz, **Then** they can edit any question, change answers, or add/delete questions without losing the quiz name.
6. **Given** a quiz being edited, **When** validation fails (e.g., empty option text), **Then** error is shown without erasing entered content.

---

### User Story 2 - Review and Start Challenge (Priority: P1)

After creating a valid quiz, users see a review screen confirming the quiz is ready to play. This prevents accidental challenge starts and allows last-minute edits.

**Why this priority**: P1—this is the explicit validation gate before gameplay begins, ensuring users confirm their quiz is correct.

**Independent Test**: User creates a quiz, sees a review screen showing quiz name and question count, can return to edit or proceed to start the challenge. The review flow is complete and functional.

**Acceptance Scenarios**:

1. **Given** a valid saved quiz, **When** user clicks "Start Treasure Hunt", **Then** a review screen appears showing quiz name, number of questions, and number of treasure-map pieces (one per question).
2. **Given** a review screen, **When** user clicks "Edit Quiz", **Then** user returns to the quiz editor with all data intact.
3. **Given** a review screen, **When** user clicks "Start Challenge", **Then** the challenge begins with question 1, score 0, and all map pieces locked.

---

### User Story 3 - Answer Questions and Unlock Map Pieces (Priority: P1)

During the challenge, the user answers questions one at a time. Each correct answer adds one point and unlocks the corresponding map piece. Incorrect answers reveal the correct answer without scoring.

**Why this priority**: P1—this is the core gameplay loop. The feature cannot function without this.

**Independent Test**: User plays through a 3-question quiz, answers 2 correctly and 1 incorrectly. Final score is 2, two map pieces are unlocked, correct answer to the failed question is shown. User can see progress and unlocked pieces throughout.

**Acceptance Scenarios**:

1. **Given** the first question on screen with four answer options, **When** user selects an option before confirming, **Then** the selection is highlighted but not locked.
2. **Given** a question with an option selected, **When** user clicks a different option before confirming, **Then** the new option is highlighted and the previous selection is deselected.
3. **Given** a question with an option selected, **When** user confirms the answer, **Then** the answer is locked, immediate correct/incorrect feedback is shown, and the score updates if correct.
4. **Given** a correct answer, **Then** the score increases by 1 and the corresponding map piece is unlocked.
5. **Given** an incorrect answer, **Then** the score does not increase, no map piece is unlocked, and the correct answer is revealed on screen.
6. **Given** an answered question, **When** the user attempts to change the answer, **Then** the change is rejected (answer is locked).
7. **Given** question 2 of 5 on screen, **When** user views the UI, **Then** current question number, total questions, current score, and unlocked map-piece count are visible.
8. **Given** the last question answered, **When** results are shown, **Then** progress continues to "View Result" screen.

---

### User Story 4 - View Results and Open Treasure (Priority: P1)

After all questions are answered, users see the final result. If all answers were correct, they see the complete map and can open the treasure chest for a completion message. If not all correct, they see the collected pieces, final score, and a locked chest.

**Why this priority**: P1—the result screen provides closure to the challenge and demonstrates achievement or learning opportunity.

**Independent Test**: User completes a challenge. System displays final score, shows unlocked map pieces, and unlocks the chest only if score equals total questions. User can open the chest if unlocked.

**Acceptance Scenarios**:

1. **Given** all questions answered correctly, **When** results are shown, **Then** the complete treasure map is revealed, the treasure chest is unlocked, and a positive message is displayed.
2. **Given** all questions answered correctly, **When** user clicks "Open Treasure Chest", **Then** a treasure-found completion state is shown.
3. **Given** some questions answered incorrectly, **When** results are shown, **Then** only the unlocked map pieces are visible, the treasure chest remains locked, the final score is displayed, and an encouraging message is shown.
4. **Given** the results screen, **When** user is on desktop, tablet, or portrait mobile, **Then** the map and chest are understandable without horizontal scrolling.

---

### User Story 5 - Restart Challenge (Priority: P2)

Users can restart a completed challenge to play the same quiz again without losing the saved quiz. Restarting resets all challenge state but preserves the quiz configuration.

**Why this priority**: P2—enables replay for learning reinforcement. Valuable but not the initial play-through.

**Independent Test**: User completes a challenge, sees a "Play Again" option, clicks it, and the challenge restarts with score 0, all questions unanswered, and all map pieces locked. The quiz definition remains unchanged.

**Acceptance Scenarios**:

1. **Given** a completed challenge, **When** user clicks "Play Again", **Then** the challenge resets to the beginning with score 0, current question 1, all questions unanswered, all map pieces locked, and no challenge-completion state.
2. **Given** a restarted challenge, **When** it completes, **Then** the quiz definition (name, questions, options, correct answers) has not changed.

---

### Edge Cases

- What happens if the user creates a question with duplicate answer text? (Allowed—duplicates do not violate structure requirements.)
- What happens if the user closes the browser mid-challenge? (Challenge state is reset on reload; quiz is preserved. User can restart.)
- What happens if the user navigates away from the review screen without starting the challenge? (Quiz is saved; no challenge state is created until "Start Challenge" is clicked.)
- What happens if the user attempts to answer a question after reaching the results screen? (UI prevents interaction; no state changes.)
- What happens on a mobile device when the answer options are very long? (Answer options stack vertically; all options remain easy to tap.)

## Requirements *(mandatory)*

### Functional Requirements

**Quiz Creation & Management**

- **FR-001**: System MUST allow users to create a quiz with a name and one or more questions.
- **FR-002**: System MUST require quiz name to be non-empty; empty names MUST generate a validation error without erasing user input.
- **FR-003**: System MUST require at least one valid question before a challenge can start; missing questions MUST generate an error without erasing user input.
- **FR-004**: System MUST allow users to add new questions to an unsaved or saved quiz.
- **FR-005**: System MUST allow users to edit any question in a saved quiz (name, options, correct answer).
- **FR-006**: System MUST allow users to delete a question from a quiz and update the map-piece count accordingly.
- **FR-007**: System MUST require each question to have non-empty question text; empty text MUST generate a validation error without erasing user input.
- **FR-008**: System MUST require exactly four non-empty answer options per question; missing or empty options MUST generate a validation error without erasing user input.
- **FR-009**: System MUST require exactly one correct answer to be selected per question; missing or multiple selections MUST generate a validation error without erasing user input.
- **FR-010**: System MUST persist each saved quiz to local storage so it remains available after the user closes or reloads the browser.

**Challenge Flow & Scoring**

- **FR-011**: System MUST present one question at a time during a challenge.
- **FR-012**: System MUST allow the user to select an answer option before confirmation; selection MUST be visually highlighted.
- **FR-013**: System MUST allow the user to change the selected answer before confirming it.
- **FR-014**: System MUST lock an answer and provide immediate correct/incorrect feedback after the user confirms.
- **FR-015**: System MUST prevent any answer change after confirmation (answer is locked).
- **FR-016**: System MUST add exactly 1 point for each correct answer.
- **FR-017**: System MUST add 0 points for each incorrect answer.
- **FR-018**: System MUST unlock exactly one map piece for each correct answer, corresponding to that question's position.
- **FR-019**: System MUST NOT unlock a map piece for an incorrect answer.
- **FR-020**: System MUST reveal the correct answer on screen after an incorrect answer is confirmed.
- **FR-021**: System MUST allow each question to score only once per challenge (subsequent attempts to restart do not re-score previous answers).
- **FR-022**: System MUST display current question number, total question count, current score, and unlocked map-piece count during the challenge.

**Treasure Map & Chest**

- **FR-023**: System MUST create exactly one map piece per quiz question.
- **FR-024**: System MUST lock all map pieces at the start of a challenge.
- **FR-025**: System MUST reveal the complete treasure map and unlock the treasure chest only when all questions are answered correctly.
- **FR-026**: System MUST display final score, unlocked map pieces, and a locked chest if any question was answered incorrectly.
- **FR-027**: System MUST allow users to open the treasure chest and view a positive treasure-found completion message only when the chest is unlocked.

**Review Screen**

- **FR-028**: System MUST show a review screen after quiz creation and before challenge starts.
- **FR-029**: System MUST display quiz name, number of questions, and number of map pieces on the review screen.
- **FR-030**: System MUST allow users to return to quiz editing from the review screen without losing quiz data.
- **FR-031**: System MUST allow users to start the challenge from the review screen.

**Challenge Reset & Persistence**

- **FR-032**: System MUST allow users to restart a completed challenge.
- **FR-033**: System MUST reset challenge state (score, current question, answer results, unlocked map pieces, completion state) when restarting.
- **FR-034**: System MUST preserve the saved quiz definition (name, questions, options, correct answers) when restarting.
- **FR-035**: System MUST NOT delete or recreate the saved quiz when restarting.

**Responsive Behavior**

- **FR-036**: System MUST be usable on desktop (≥1024px), tablet (768px–1023px), and portrait mobile (320px–767px) widths.
- **FR-037**: System MUST stack answer options vertically on smaller screens and keep them easy to tap.
- **FR-038**: System MUST reflow editing fields vertically when needed on smaller screens.
- **FR-039**: System MUST NOT require hover for important actions (e.g., button activation).
- **FR-040**: System MUST display treasure progress without requiring horizontal page-level scrolling on any supported screen width.

**Privacy & Data**

- **FR-041**: System MUST NOT require user accounts or player names.
- **FR-042**: System MUST NOT collect unnecessary personal information.
- **FR-043**: System MUST store quiz data locally only; MUST NOT share quizzes across devices.
- **FR-044**: System MUST NOT publish scores or maintain leaderboards.

### Key Entities

- **Quiz**: The container for a challenge. Attributes: name (non-empty string), questions (array of at least one valid Question).
- **Question**: A quiz item. Attributes: question text (non-empty string), options (array of exactly four non-empty strings), correct answer index (0–3, exactly one selected).
- **Challenge**: The active play session. Attributes: quiz reference, current question index, score (0 to question count), answer states per question (unanswered, correct, incorrect), map pieces (locked/unlocked per question), completion state (in-progress, completed).
- **Treasure Map Piece**: Visual representation of progress. One piece per question, unlocked on correct answer, locked otherwise.
- **Treasure Chest**: Unlocked only when all answers are correct; can then be opened to show completion.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can create, edit, and delete quiz questions from the app interface.
- **SC-002**: Invalid quizzes (missing name, missing questions, incomplete options, no correct answer selected) cannot start; validation errors preserve user input.
- **SC-003**: A valid quiz contains a non-empty name and at least one question with exactly four non-empty options and one selected correct answer.
- **SC-004**: Each correct answer adds exactly 1 point to the score and unlocks exactly its corresponding map piece.
- **SC-005**: Each incorrect answer adds 0 points, unlocks no piece, and displays the correct answer on screen.
- **SC-006**: Final score equals the number of correctly answered questions in a single challenge play-through.
- **SC-007**: The treasure chest unlocks and can be opened only when every question is answered correctly (score = total question count).
- **SC-008**: Restarting a challenge resets score, current question, answer results, and map-piece states, but preserves the saved quiz configuration.
- **SC-009**: A valid saved quiz remains available after the user closes and reloads the app (verified by local persistence check).
- **SC-010**: The app is responsive and functional on desktop (≥1024px), tablet (768px–1023px), and portrait mobile (320px–767px) without horizontal scrolling of critical content.
- **SC-011**: Users complete a full play-through (create quiz → review → play challenge → view results → open chest) without encountering data loss or validation errors that erase input.

## Assumptions

- **Local-first architecture**: The app stores quiz data in browser local storage. No backend, cloud database, authentication system, or cross-device synchronization is implemented.
- **Single-user, single-device**: A user creates quizzes on one device. Quizzes do not sync across devices. No player name or account is required.
- **No multiplayer or scoring sharing**: Scores are not published, shared, or compared. No leaderboard or competitive features are included.
- **Browser persistence**: The browser's local storage API is available and functional. Users are expected to not clear browser data mid-workflow (though quizzes survive a page reload).
- **Educational content**: Quiz authors (users) provide quiz content. The system does not generate questions or use AI. Content moderation is out of scope.
- **Validation feedback**: Validation errors are user-friendly and actionable. Error messages clearly indicate what must be corrected without using technical jargon.
- **Immediate feedback**: After confirming an answer, the user immediately sees correct/incorrect feedback and the score update. No server calls or delays are needed.
- **Visual clarity**: Treasure map pieces and the chest are simple, understandable graphics or status indicators. Advanced animation is not required; clarity and responsiveness are prioritized.
- **Answer finality**: Once confirmed, an answer cannot be changed. This preserves the challenge's integrity and prevents accidental re-scoring.
- **Mobile support**: Portrait mobile layout is supported (320px width minimum). Landscape mobile and other non-standard orientations are not explicitly required but SHOULD work if feasible.
