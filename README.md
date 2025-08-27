# Classavo Student Flow Cypress Tests

This document outlines the Cypress end-to-end tests for the Classavo student login and course enrollment flow.

## Approach to the Flow

The tests simulate a student's journey through the Classavo platform, covering critical interaction points:

1.  **User Authentication:** A student provides their email and password to log in.
2.  **Course Enrollment:** After successful login, the student enters a course code and password to join a class.
3.  **Course Dashboard Access:** Upon successful enrollment, the student is redirected to the Course Dashboard, where they should see the course title and a "Start Course" button.

API responses are mocked using `cy.intercept` to ensure test stability and isolate the frontend behavior. This allows us to focus purely on the client-side interactions and UI rendering without relying on a live backend.

## Assumptions Made

*   **API Endpoints:** Assumed the following API endpoints and their expected responses:
    *   `POST /api/login/`: Returns a JWT token and user information on success (status 200).
    *   `POST /api/join-course/`: Returns a success message and course details on successful enrollment (status 200), or an error message on failure (status 400 or 409).
*   **Frontend Routes:** Assumed the following frontend routes:
    *   `https://www.classavo.com/students`: Initial landing page. Tests will navigate here first, then click a "Sign In" button to reach the login page (assumed to be at `/login` or `/signin`).
    *   `/course-join`: Page where students enter course codes.
    *   `/course-dashboard/:id`: Course dashboard page after successful enrollment.
*   **UI Elements:** Assumed the presence of specific input fields (e.g., `input[name="email"]`, `input[name="password"]`, `input[name="courseCode"]`, `input[name="coursePassword"]`) and a submit button within a `form` element.
*   **Error Message Display:** Assumed error messages are displayed within a `div` element containing the error text.
*   **"Start Course" Button:** Assumed the button contains the text "Start Course".

## Test Strategy: Staging vs. Production

### Staging Environment

In staging, the test strategy would involve a mix of mocked/stubbed API calls and actual API calls, gradually increasing reliance on the real backend as the system matures.

*   **Initial Stages:** Heavily utilize `cy.intercept` for API mocking, similar to these tests, to rapidly develop and validate frontend UI and interaction logic. This allows for quick feedback loops and parallel development with the backend.
*   **Integration Stages:** Introduce tests that hit the actual Django REST API endpoints on the staging server. This validates the integration between the frontend and backend, ensuring data contracts are met and the full system behaves as expected. Test data would be carefully managed and reset between test runs.
*   **Performance & Load Testing:** Beyond functional tests, staging is the ideal environment for performance and load testing to identify bottlenecks before production deployment.

### Production Environment

In production, direct end-to-end tests involving actual user data are generally avoided due to the risks associated with data manipulation and system stability.

*   **Synthethic Monitoring:** Implement synthetic monitoring (e.g., using tools like Datadog Synthetics, New Relic Synthetics) to run critical user flows (like login and course join) at regular intervals against the live production environment. These tests use non-sensitive, isolated accounts.
*   **Real User Monitoring (RUM):** Focus on RUM to gather data on actual user experience, performance, and identify any issues that might have slipped through earlier testing phases.
*   **Health Checks and Alerts:** Rely on robust health checks for backend services and frontend assets, with automated alerting for any anomalies.

## Prioritizing Automation (1 Day/Week for QA)

Given only one day a week for QA automation, the prioritization would focus on **critical user flows and high-risk areas** to ensure the core functionality is always working.

1.  **Core User Flows (Login, Course Join, Course Dashboard Access):** These are the absolute highest priority. Any breakage here would prevent users from using the platform effectively. Automated tests for these flows provide the most significant return on investment in terms of preventing regressions.
2.  **Payment Processing (if applicable):** While not explicitly in this scenario, any financial transactions would be the next critical area to automate due to the severe impact of errors.
3.  **Key Integrations:** If Classavo integrates with other services (e.g., payment gateways, external authentication providers), tests for these integrations would be crucial.
4.  **Edge Cases for Critical Flows:** Once the main positive flows are stable, automating common negative scenarios and edge cases (like invalid credentials, already enrolled) would be prioritized to improve robustness.
5.  **New Feature Development:** As new features are developed, their core functionality should be automated immediately to prevent the accumulation of manual testing debt.

Low-priority items would include comprehensive UI styling tests (which can often be caught by visual regression testing, but that might be too resource-intensive for 1 day/week) and exhaustive testing of less critical, rarely used features. The focus would be on functionality and critical user experience.
