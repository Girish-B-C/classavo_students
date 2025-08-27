describe('Classavo Student Flow', () => {
  beforeEach(() => {
    cy.visit('/');
    cy.clearCookies();
    cy.get('a').contains('Sign In').click();
    cy.url().should('include', '/login');
  });

  it('successfully logs in and joins a course', () => {
    cy.origin('https://app.classavo.com', () => {
      cy.on('uncaught:exception', (err, runnable) => {
        // return false to prevent Cypress from failing the test
        return false;
      });

      // Mock successful login
      cy.intercept('POST', '/api/login/', {
        statusCode: 200,
        body: {
          token: 'fake-jwt-token',
          user: { id: 1, email: 'student@example.com' },
        },
      }).as('loginRequest');

      // Mock successful course join
      cy.intercept('POST', '/api/join-course/', {
        statusCode: 200,
        body: {
          message: 'Course joined successfully!',
          course: { id: 101, title: 'Introduction to Cypress' },
        },
      }).as('joinCourseRequest');

      // Simulate user typing login credentials and submitting
      cy.get('input[name="email"]').type('student@example.com');
      cy.get('input[name="password"]').type('password123');
      cy.get('form').submit();

      cy.wait('@loginRequest').then((interception) => {
        expect(interception.response.statusCode).to.eq(200);
        cy.url().should('include', '/course-join');
      });

      // Simulate user typing course code and password and submitting
      cy.get('input[name="courseCode"]').type('CYPRESS101');
      cy.get('input[name="coursePassword"]').type('coursepass');
      cy.get('form').submit();

      cy.wait('@joinCourseRequest').then((interception) => {
        expect(interception.response.statusCode).to.eq(200);
        cy.url().should('include', '/course-dashboard/101');
        cy.contains('h1', 'Introduction to Cypress').should('be.visible');
        cy.get('button').contains('Start Course').should('be.visible');
      });
    });
  });

  it('rejects invalid course code or password', () => {
    cy.origin('https://app.classavo.com', () => {
      cy.on('uncaught:exception', (err, runnable) => {
        return false;
      });

      // Mock successful login (prerequisite for trying to join a course)
      cy.intercept('POST', '/api/login/', {
        statusCode: 200,
        body: {
          token: 'fake-jwt-token',
          user: { id: 1, email: 'student@example.com' },
        },
      }).as('loginRequest');

      // Mock failed course join
      cy.intercept('POST', '/api/join-course/', {
        statusCode: 400,
        body: { detail: 'Invalid course code or password.' },
      }).as('failedJoinCourseRequest');

      // Simulate successful login and redirection to course join page
      cy.get('input[name="email"]').type('student@example.com');
      cy.get('input[name="password"]').type('password123');
      cy.get('form').submit();

      cy.wait('@loginRequest').then((interception) => {
        expect(interception.response.statusCode).to.eq(200);
        cy.url().should('include', '/course-join');
      });

      // Simulate user typing invalid course code and password and submitting
      cy.get('input[name="courseCode"]').type('WRONGCODE');
      cy.get('input[name="coursePassword"]').type('wrongpass');
      cy.get('form').submit();

      cy.wait('@failedJoinCourseRequest').then((interception) => {
        expect(interception.response.statusCode).to.eq(400);
        cy.url().should('include', '/course-join');
        cy.contains('div', 'Invalid course code or password.').should('be.visible');
      });
    });
  });

  it('"Start Course" button only appears after successful course join', () => {
    cy.origin('https://app.classavo.com', () => {
      cy.on('uncaught:exception', (err, runnable) => {
        return false;
      });

      // Mock successful login (prerequisite)
      cy.intercept('POST', '/api/login/', {
        statusCode: 200,
        body: {
          token: 'fake-jwt-token',
          user: { id: 1, email: 'student@example.com' },
        },
      }).as('loginRequest');

      // Mock successful course join
      cy.intercept('POST', '/api/join-course/', {
        statusCode: 200,
        body: {
          message: 'Course joined successfully!',
          course: { id: 101, title: 'Introduction to Cypress' },
        },
      }).as('joinCourseRequest');

      // Simulate successful login before checking the button visibility
      cy.get('input[name="email"]').type('student@example.com');
      cy.get('input[name="password"]').type('password123');
      cy.get('form').submit();

      cy.wait('@loginRequest').then(() => {
        cy.url().should('include', '/course-join');

        // 1. Before course join: Verify button is NOT visible
        cy.get('button').contains('Start Course').should('not.exist');
      });

      // Simulate user typing course code and password and submitting
      cy.get('input[name="courseCode"]').type('CYPRESS101');
      cy.get('input[name="coursePassword"]').type('coursepass');
      cy.get('form').submit();

      cy.wait('@joinCourseRequest').then(() => {
        // 2. After course join: Verify button IS visible
        cy.url().should('include', '/course-dashboard/101');
        cy.get('button').contains('Start Course').should('be.visible');
      });
    });
  });

  it('handles attempting to join an already joined course', () => {
    cy.origin('https://app.classavo.com', () => {
      cy.on('uncaught:exception', (err, runnable) => {
        return false;
      });

      // Mock successful login (prerequisite)
      cy.intercept('POST', '/api/login/', {
        statusCode: 200,
        body: {
          token: 'fake-jwt-token',
          user: { id: 1, email: 'student@example.com' },
        },
      }).as('loginRequest');

      // Mock response for attempting to join an already joined course
      cy.intercept('POST', '/api/join-course/', {
        statusCode: 409,
        body: { detail: 'You are already enrolled in this course.' },
      }).as('alreadyJoinedCourseRequest');

      // Simulate successful login before attempting to join an already joined course
      cy.get('input[name="email"]').type('student@example.com');
      cy.get('input[name="password"]').type('password123');
      cy.get('form').submit();

      cy.wait('@loginRequest').then(() => {
        cy.url().should('include', '/course-join');
      });

      // Simulate user typing course code and password for an already joined course
      cy.get('input[name="courseCode"]').type('CYPRESS101');
      cy.get('input[name="coursePassword"]').type('coursepass');
      cy.get('form').submit();

      cy.wait('@alreadyJoinedCourseRequest').then((interception) => {
        expect(interception.response.statusCode).to.eq(409);
        cy.url().should('include', '/course-join');
        cy.contains('div', 'You are already enrolled in this course.').should('be.visible');
      });
    });
  });
});
