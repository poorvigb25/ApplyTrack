# Roadmap: pending Code0 activities

The foundation is complete. These five activities are intentionally unimplemented.

1. **Search, filtering, sorting and pagination**: search by company and role; filter by status, priority and employment type; server-side pagination; sort by application date and company name; debounced search.
2. **Kanban board and status history**: status columns, drag-and-drop, status history tracking, atomic status and history updates, rollback on failed requests.
3. **Recruitment schedule**: upcoming deadlines, assessment and interview schedules, chronological agenda, overdue indicators. (Date fields already exist in the schema.)
4. **Advanced analytics**: status distribution, monthly trends, source breakdown, interview and offer conversion rates, MongoDB aggregation pipelines.
5. **Automated testing and debugging**: Jest and Supertest setup; auth, CRUD, cross-user authorization and validation tests; regression testing; debugging real issues. (`app.js` is separate from `server.js` to support this.)
