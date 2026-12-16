# Code0 experience log
## Activity 1: Search, filtering, sorting and pagination
# Code0 AI Development Experience

## Activity 1: Search, Filtering, Sorting and Pagination
### Problem Statement
The initial application management page displayed all job applications without search, filtering, sorting or pagination. This made managing larger numbers of applications inefficient.

### Objective
Improve application management by introducing server-side querying and intuitive frontend controls.

### How Code0 Was Used
I provided Code0 with a targeted development prompt describing the required functionality, security constraints and existing design requirements.

Code0 analyzed the relevant application components, generated an implementation plan and executed the approved task.

### Functionalities Implemented

- Company and role search.
- Case-insensitive searching.
- Status, priority and employment type filtering.
- Sorting.
- Server-side pagination.
- Debounced search.
- Clear filters functionality.
- Loading, empty and error states.

## Prompt

Implement server-side search, filtering, sorting and pagination for the existing application management page.

Requirements:
- Search by company name and job role, case-insensitive.
- Filter by status, priority and employment type.
- Sort by application date and company name.
- Paginate with 10 records per page.
- Add 300ms debounced search.
- Add a clear filters button.
- Handle loading, empty results and API errors.
- Validate query parameters and preserve authenticated user ownership.
- Keep existing CRUD functionality and dashboard working.

Reuse existing components and CSS. Maintain the current minimalist design. Do not install unnecessary dependencies.

Inspect only relevant routes, controllers, models, API services and application page components. Avoid scanning the entire repository.

Present a concise implementation plan for approval, then modify the relevant files. Do not implement other ROADMAP.md features.


## Activity 2: Kanban Board and Status History

### Problem Statement
The existing application management interface displayed job applications in a list format. Users had to manually edit individual applications to update their recruitment status, making it difficult to visualize and manage the recruitment pipeline. Additionally, there was no chronological record of status changes.

### Objective
Implement an interactive Kanban board that allows users to visually manage job applications through different recruitment stages while maintaining a chronological history of status transitions.

### How Code0 Was Used
I provided Code0 with a structured development prompt specifying the Kanban board, drag-and-drop functionality, status history, database requirements and security constraints.

Code0 analyzed the relevant frontend and backend components, generated an implementation plan and executed the approved task within the existing JobTrack repository.

### Functionalities Implemented
- Dedicated Kanban board with all existing recruitment status columns.
- Drag-and-drop functionality using dnd-kit.
- Accessible status dropdown as an alternative to dragging.
- Persistent application status updates.
- Chronological status history on the application details page.
- Atomic status and history updates.
- Prevention of duplicate history entries for unchanged statuses.
- Optimistic UI updates with rollback on API failure.
- Loading, empty and error states.
- Retrieval of all applications belonging to the authenticated user.
- Status history tracking through both the board and existing application editing workflows.

## Prompt
Implement Activity 2 from ROADMAP.md: Kanban board and status history in the currently open JobTrack repository.

Requirements:
- Add a Board page and sidebar navigation.
- Create Kanban columns for all existing application statuses.
- Implement drag and drop using dnd-kit.
- Include an accessible status dropdown as an alternative to dragging.
- Persist status changes to MongoDB.
- Extend the Application schema with statusHistory containing previous status, new status and changedAt.
- Update status and history atomically.
- Record status changes from both the Kanban board and existing application editing workflows.
- Do not create duplicate history entries when status remains unchanged.
- Support existing records without statusHistory.
- Display chronological status history on the application details page.
- Implement optimistic UI updates with rollback on API failure.
- Preserve authentication, ownership checks, CRUD, dashboard, search, filters and pagination.
- Ensure the board can access all user applications, not just the first paginated page.
- Reuse existing CSS and components. Maintain the current minimalist design.
- Handle loading, empty and error states.

Inspect only relevant files. Avoid unrelated refactoring and unnecessary dependencies.

Target the currently open local JobTrack Git working tree. Do not clone or recreate the repository.

Generate a concise implementation plan for approval, then execute the approved task. Run relevant build checks and report actual results.

Do not implement schedule, analytics or automated testing features yet.

## Activity 3: Recruitment schedule

### Problem Statement
Users previously had to inspect individual job applications to identify upcoming application deadlines, assessments and interviews. This made it difficult to manage recruitment commitments and track important dates across multiple applications.

### Objective
Develop a centralized recruitment schedule that automatically organizes recruitment events chronologically, highlights overdue events and provides filtering capabilities.

### How Code0 Was Used
I provided Code0 with a structured development prompt specifying the recruitment schedule requirements, date handling, filtering, authentication and existing application compatibility.

Code0 generated an implementation plan and implemented the approved functionality within the existing JobTrack repository.

### Functionalities Implemented
- Dedicated authenticated Schedule page.
- User-scoped recruitment schedule API.
- Automatic retrieval of recruitment events from existing applications.
- Chronological agenda grouped by local date.
- Application deadline, assessment and interview categories.
- Event type filtering.
- Time-period filtering.
- Today, upcoming and overdue event counts.
- Local timezone-aware date handling.
- End-of-day deadline calculations.
- Exclusion of Accepted, Rejected and Withdrawn applications from overdue classification.
- Retrieval of events independently of application pagination.
- Reuse of existing application date fields and dependencies.

### Final Outcome
Activity 3 introduced a centralized recruitment schedule to ApplyTrack, allowing users to track application deadlines, assessments and interviews through a chronological agenda.

Code0 completed the implementation without introducing additional dependencies or redundant database fields. Both server syntax checks and the client production build succeeded.

Manual functional and security verification remains necessary.

## Prompt
Implement ROADMAP Activity 3: Recruitment Schedule in the existing local JobTrack repository.

Requirements:
- Add a Schedule page and sidebar navigation.
- Inspect and reuse existing application deadline, assessment and interview date fields. Do not create redundant fields.
- Create an authenticated, user-scoped schedule API endpoint.
- Retrieve recruitment events from all user applications, independently of application pagination.
- Display events chronologically, grouped by date.
- Distinguish application deadlines, assessments and interviews using colour-coded categories.
- Display today, upcoming and overdue summary counts.
- Filter events by event type and time period.
- Handle date-only deadlines and timezone-aware assessment/interview timestamps correctly.
- Treat date-only deadlines as due at the end of the user's local day.
- Avoid marking closed applications as overdue.
- Allow users to open the associated application details.
- Ensure editing an application's dates is reflected in the schedule.
- Handle missing dates, loading, empty results and API errors.
- Preserve existing CRUD, authentication, search, filtering, pagination, Kanban board and status history.

Reuse existing CSS, components and dependencies. Maintain the current minimalist green design. Use a compact agenda layout rather than introducing a complex calendar library.

Inspect only relevant files. Avoid unrelated refactoring and unnecessary dependencies.

Target the existing local Git working tree at C:\Users\Poorvi\Downloads\JobTrack. Do not clone or recreate the repository.

Generate a concise implementation plan for approval, execute the approved task and report actual build results.

Do not implement analytics, automated testing, notifications or external calendar integrations yet.


## Activity 4: Automated Testing, Debugging and Security Verification

*Fourth and final executed Code0 development activity. Original Activity 4 (Advanced Analytics) was intentionally deferred.*

### Problem Statement
Although the application contained functional recruitment management features, automated regression testing and comprehensive dependency security verification were required to improve reliability and identify potential security risks.

### Objective
Implement automated testing, verify existing functionality, identify reproducible defects, investigate dependency vulnerabilities and improve project documentation without introducing unnecessary features.

### How Code0 Was Used
I provided Code0 with a structured development prompt specifying automated testing, database isolation, authentication, authorization, application functionality, dependency auditing and documentation requirements.

Code0 generated an implementation plan and executed the approved task within the existing JobTrack repository.

### Functionalities Implemented
- Automated server integration testing using Node.js's built-in test runner.
- HTTP endpoint testing using Supertest.
- Isolated in-memory MongoDB testing environment.
- Automated tests for local recruitment schedule calculations.
- Dependency vulnerability auditing for client and server.
- Production-only dependency security analysis.
- Improved environment file protection through .gitignore.
- README documentation containing test execution instructions.
- Updated ROADMAP documenting the deferral of Advanced Analytics.


### Debugging Results
No reproducible application defects were identified during the executed automated tests. Consequently, no application bug fixes were necessary.

This result indicates that the executed test cases passed; it does not establish that the entire application is free from defects.

### Identified Security Risks

**React Router:** Production dependency vulnerabilities were reported in the client audit.

**Vite/esbuild:** A development-server security advisory was reported in the full client audit.

**MongoDB Driver through Mongoose:** Two critical vulnerabilities were reported in the server audit. Reported risks include database traffic redirection and potential exposure of database replies or tokens under affected conditions.


### Final Outcome
Activity 5 introduced automated testing and security verification to ApplyTrack.

All 12 automated tests passed, both server syntax checks succeeded and the client production build completed successfully.

No reproducible application defects were identified during the executed tests. Environment file protection and project documentation were improved.

Outstanding production dependency vulnerabilities and manual UI verification remain documented limitations.

## Prompt
Implement ROADMAP Activity 4: Automated Testing, Debugging and Security Verification as the fourth and final Code0 development activity.

Requirements:

1. Automated testing
- Inspect the existing testing configuration.
- Use a lightweight testing framework such as Vitest or Jest with Supertest where appropriate.
- Avoid unnecessary testing dependencies.
- Use an isolated test database. Never modify or delete existing development or production data.
- Add meaningful assertions covering successful and unsuccessful operations.

2. Authentication and security tests
- Registration and login.
- Invalid credentials.
- Unauthenticated access to protected endpoints.
- Cross-user application ownership isolation.
- Invalid input and malformed requests.

3. Application functionality tests
- Application CRUD operations.
- Case-insensitive search.
- Combined filtering.
- Sorting and pagination.
- Kanban status updates.
- Atomic status history recording.
- Duplicate history prevention for unchanged statuses.
- Existing records without status history.
- Schedule event retrieval.
- Date-only deadline handling.
- Overdue classification and closed application exclusions.

4. Security and dependency review
- Run npm audit for both client and server.
- Distinguish production vulnerabilities from development-only vulnerabilities.
- Investigate the four vulnerabilities previously reported during Activity 2.
- Apply only safe, compatible dependency fixes where justified.
- Do not use npm audit fix --force.
- Report unresolved vulnerabilities and their implications.
- Verify that environment files, database credentials and JWT secrets are excluded from Git.

5. Debugging
- Identify actual reproducible defects through testing.
- Fix confirmed defects with minimal changes.
- Add regression tests for defects that are fixed.
- Preserve existing functionality and UI design.

6. Verification
- Execute the automated test suite.
- Report the actual number of passed, failed and skipped tests.
- Run the client production build.
- Run relevant server syntax checks.
- Document test execution commands and any limitations.
- Never fabricate test results or claim manual verification that was not performed.

7. Documentation
- Update README.md with testing instructions.
- Update ROADMAP.md to mark Advanced Analytics as deferred.
- Keep development evidence and test results separate from implementation claims.

Inspect only relevant files. Avoid unrelated refactoring, new user-facing features and unnecessary dependencies.

Generate a concise implementation plan for approval before making changes. After execution, report actual results, modified files, confirmed defects, fixes and remaining limitations.
