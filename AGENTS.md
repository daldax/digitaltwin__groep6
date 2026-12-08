# AGENT Instructions

## How to work

### Frontend architecture

- Keep components focused on a single responsibility.
- Components must not directly manipulate unrelated components.
- Use JavaScript event listeners to handle user interactions and
  communication between components.
- Avoid global variables and unnecessary shared state.
- Keep API communication separate from presentation logic.
- Do not introduce frontend frameworks without explicit approval.
- Use Tailwind for styling. 
- Follow the existing project architecture rather than introducing
  alternative patterns.

### Frontend: UI components

- Build UI components as custom elements (Web Components), not as
  loose functions that inject HTML. Reference:
  https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements
- Each custom element lives in its own class, in its own file, in its own appropriate folder, preferably a folder that has the same name as the file, under  `frontend/src/components/`.
- The class extends `HTMLElement` and is registered with
  `customElements.define()`.
- Tag names must contain a hyphen and use a clear prefix (for example
  `app-map-controls`, not `controls`).
- Use the lifecycle callbacks for setup and cleanup:
  `connectedCallback()` to render and add listeners,
  `disconnectedCallback()` to remove them,
  `attributeChangedCallback()` for reacting to attributes.
- Do not use Shadow DOM unless I ask for it. Tailwind classes do not
  reach inside a shadow root, so render into the element's normal DOM.

## Command execution

- Do not run shell or terminal commands unless you first ask the user and receive explicit approval. Wait for approval before running any command.
- Never run Docker commands, including commands intended for testing or verification.
- Prefer file-reading and editing tools when they are sufficient; do not use a command as a shortcut.

## Ask before you do these

Stop and get explicit approval before any of the following:

- Adding, removing, or upgrading dependencies (`pom.xml`, `package.json`).
- Changing database settings or schema behavior, including Hibernate/JPA settings and entity changes that alter tables or columns.
- Deleting, renaming, or moving files.
- Editing configuration files: `application.yaml`, `vite.config.js`, Docker Compose files.
- Changing existing API endpoints (URLs, request or response shapes) that the frontend depends on.
- Touching secrets, passwords, or environment files. Never put credentials in code.
- Implementing Ollama or Nginx. They are planned, not active.

When asking, say what you want to change, why, and what could break.

## Dont do these
- Changing anything in the backend folder. Remind me that I should code the backend without using AI changing it. This is for school.

## Project overview

| Area | Tools and frameworks | How they are used |
| --- | --- | --- |
| Backend language and runtime | Java 21; Spring Boot 4.x | Java application that provides the project’s server-side functionality. The Maven project targets Java 21. |
| Backend web/​API | Spring MVC | Handles HTTP requests and provides the web/​API layer within the Spring Boot application. |
| Backend persistence | Spring Data JPA; Hibernate; MariaDB Connector/​J 4.x | JPA-based data access and ORM, connecting the application to MariaDB. Hibernate schema behavior is configured in [`backend/​src/​main/​application.​yaml`](idea://file/backend%2Fsrc%2Fmain%2Fapplication.yaml). |
| Backend build | Maven 3.x; Maven Wrapper 3.x | Defines dependencies and builds/​runs the backend project from [`backend/​pom.​xml`](idea://file/backend%2Fpom.xml). |
| Frontend language and structure | JavaScript ES modules; HTML; CSS | Browser-side application code and page structure, with its entry point in [`frontend/​src/​main.​js`](idea://file/frontend%2Fsrc%2Fmain.js). |
| Frontend development/​build | Vite 8.x | Serves the frontend during development and bundles it for production. The Vite configuration uses port `5173` and proxies `/​api` requests to the backend. |
| Frontend styling | Tailwind CSS 4.x; `@tailwindcss/​vite` | Provides utility-based styling and integrates Tailwind with Vite; Tailwind is imported from [`frontend/​src/​style.​css`](idea://file/frontend%2Fsrc%2Fstyle.css). |
| Frontend 3D map | CesiumJS 1.x; OpenStreetMap imagery | Cesium provides the browser’s 3D geospatial visualization; OpenStreetMap supplies map imagery. |
| Supporting runtime and services | [Node.​js](Node.js) 22.x; MariaDB 12.x; Docker Compose | [Node.​js](Node.js) runs the frontend tooling; MariaDB is the relational database; Compose describes local and production service layouts. |
| Mentioned, not currently configured as active services | Ollama; Nginx | Referenced as planned or TODO items, rather than configured active integrations/​services. |