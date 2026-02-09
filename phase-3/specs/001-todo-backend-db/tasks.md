---
description: "Task list for todo backend & database implementation"
---

# Tasks: Todo Backend & Database

**Input**: Design documents from `/specs/001-todo-backend-db/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Contract tests included as requested in feature specification.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Backend**: `backend/src/`, `backend/tests/`
- Paths shown below assume backend project structure from plan.md

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Create backend project structure per implementation plan
- [X] T002 Initialize Python project with FastAPI, SQLModel, and pytest dependencies
- [X] T003 [P] Configure linting and formatting tools (black, flake8, mypy)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T004 Setup database schema and migrations framework with Neon PostgreSQL
- [X] T005 [P] Implement authentication/authorization framework using JWT
- [X] T006 [P] Setup API routing and middleware structure for auth dependency injection
- [X] T007 Create base models/entities that all stories depend on (Task model)
- [X] T008 Configure error handling and logging infrastructure
- [X] T009 Setup environment configuration management

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Create and Manage Personal Tasks (Priority: P1) 🎯 MVP

**Goal**: Enable users to create, view, update, and delete their personal todo tasks through a REST API with user isolation

**Independent Test**: Can be fully tested by creating tasks for a specific user, listing them, updating them, and deleting them, ensuring no other users' data is accessible.

### Tests for User Story 1 (OPTIONAL - only if tests requested) ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [X] T010 [P] [US1] Contract test for POST /api/v1/tasks in backend/tests/contract/test_tasks.py
- [X] T011 [P] [US1] Contract test for GET /api/v1/tasks in backend/tests/contract/test_tasks.py
- [X] T012 [P] [US1] Contract test for GET /api/v1/tasks/{task_id} in backend/tests/contract/test_tasks.py
- [X] T013 [P] [US1] Contract test for PUT /api/v1/tasks/{task_id} in backend/tests/contract/test_tasks.py
- [X] T014 [P] [US1] Contract test for DELETE /api/v1/tasks/{task_id} in backend/tests/contract/test_tasks.py

### Implementation for User Story 1

- [X] T015 [P] [US1] Create Task model in backend/src/models/task.py
- [X] T016 [P] [US1] Create TaskCreate and TaskUpdate Pydantic schemas in backend/src/models/task.py
- [X] T017 [US1] Implement TaskService in backend/src/services/task_service.py (depends on T015)
- [X] T018 [US1] Implement POST /api/v1/tasks endpoint in backend/src/api/v1/tasks.py
- [X] T019 [US1] Implement GET /api/v1/tasks endpoint in backend/src/api/v1/tasks.py
- [X] T020 [US1] Implement GET /api/v1/tasks/{task_id} endpoint in backend/src/api/v1/tasks.py
- [X] T021 [US1] Implement PUT /api/v1/tasks/{task_id} endpoint in backend/src/api/v1/tasks.py
- [X] T022 [US1] Implement DELETE /api/v1/tasks/{task_id} endpoint in backend/src/api/v1/tasks.py
- [X] T023 [US1] Add validation and error handling for Task operations
- [X] T024 [US1] Add logging for task operations

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Toggle Task Completion Status (Priority: P2)

**Goal**: Enable users to toggle their tasks between complete/incomplete status through the API

**Independent Test**: Can be tested by creating tasks, toggling their completion status, and verifying the status updates correctly for the user's tasks only.

### Tests for User Story 2 (OPTIONAL - only if tests requested) ⚠️

- [X] T025 [P] [US2] Contract test for PATCH /api/v1/tasks/{task_id}/toggle-status in backend/tests/contract/test_tasks.py

### Implementation for User Story 2

- [X] T026 [P] [US2] Add TaskToggleStatus schema in backend/src/models/task.py
- [X] T027 [US2] Implement toggle_status method in TaskService in backend/src/services/task_service.py
- [X] T028 [US2] Implement PATCH /api/v1/tasks/{task_id}/toggle-status endpoint in backend/src/api/v1/tasks.py
- [X] T029 [US2] Add validation and error handling for toggle operations

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Secure Task Access Control (Priority: P3)

**Goal**: Ensure users can only access, modify, or delete tasks that belong to them, preventing unauthorized access to other users' tasks

**Independent Test**: Can be tested by having multiple users with tasks and verifying that each user can only access their own tasks through the API.

### Tests for User Story 3 (OPTIONAL - only if tests requested) ⚠️

- [X] T030 [P] [US3] Contract test for unauthorized access attempt in backend/tests/contract/test_tasks.py

### Implementation for User Story 3

- [X] T031 [P] [US3] Create authentication dependency function in backend/src/api/deps.py
- [X] T032 [US3] Enhance TaskService to enforce user_id filtering in all operations
- [X] T033 [US3] Update all endpoints to require authentication and validate user ownership
- [X] T034 [US3] Add proper error responses for unauthorized access attempts

**Checkpoint**: All user stories should now be independently functional

---

[Add more user story phases as needed, following the same pattern]

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [X] T035 [P] Documentation updates in backend/docs/
- [X] T036 Code cleanup and refactoring
- [X] T037 Performance optimization across all stories
- [X] T038 [P] Additional unit tests in backend/tests/unit/
- [X] T039 Security hardening
- [X] T040 Run quickstart.md validation

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Depends on US1 Task model and service
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - Depends on US1 and auth framework

### Within Each User Story

- Tests (if included) MUST be written and FAIL before implementation
- Models before services
- Services before endpoints
- Core implementation before integration
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- All tests for a user story marked [P] can run in parallel
- Models within a story marked [P] can run in parallel
- Different user stories can be worked on in parallel by different team members

---

## Parallel Example: User Story 1

```bash
# Launch all tests for User Story 1 together (if tests requested):
Task: "Contract test for POST /api/v1/tasks in backend/tests/contract/test_tasks.py"
Task: "Contract test for GET /api/v1/tasks in backend/tests/contract/test_tasks.py"
Task: "Contract test for GET /api/v1/tasks/{task_id} in backend/tests/contract/test_tasks.py"
Task: "Contract test for PUT /api/v1/tasks/{task_id} in backend/tests/contract/test_tasks.py"
Task: "Contract test for DELETE /api/v1/tasks/{task_id} in backend/tests/contract/test_tasks.py"

# Launch all models for User Story 1 together:
Task: "Create Task model in backend/src/models/task.py"
Task: "Create TaskCreate and TaskUpdate Pydantic schemas in backend/src/models/task.py"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
3. Add User Story 2 → Test independently → Deploy/Demo
4. Add User Story 3 → Test independently → Deploy/Demo
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1
   - Developer B: User Story 2
   - Developer C: User Story 3
3. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence