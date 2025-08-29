describe('Classavo Student Flow', () => {
  beforeEach(function()  {
    cy.visit('https://app.classavo.com/login/');
    cy.wait(2000);
    cy.get('a').contains('Sign In').should('be.visible').click();
    cy.wait(2000);
    cy.url().should('include', '/login');
    cy.wait(2000);
   
  
  });

  it('successfully logs in and joins a course', function() {
    cy.fixture("students_data.json").then((data) => {
    this.data = data
    cy.get('input[name="username"]').type(this.data.username);
    cy.wait(2000);
    cy.get('input[name="password"]').type(this.data.password);
    cy.wait(2000);
    cy.checkRecaptcha();
    cy.get("[type='submit']").click();
    cy.wait(2000);
    })

    cy.origin('https://app.classavo.com', () => {
      cy.on('uncaught:exception', (e) => {
        if (e.message.includes('Things went bad')) {
          // we expected this error, so let's ignore it`
          // and let the test continue`
          return false
        }
      })
    })

    //cy.visit("https://app.classavo.com/login/?_gl=1*1gg3zsw*_ga*NDY0MTg0NTQ3LjE3NTY0NjI4NzQ.*_ga_WQ9GXBJRNT*czE3NTY0NjI4NzQkbzEkZzEkdDE3NTY0NjI4NzQkajYwJGwwJGgw")
    

      
  });

  it.skip('rejects invalid course code or password', () => {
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

  it.skip('"Start Course" button only appears after successful course join', () => {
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

  it.skip('handles attempting to join an already joined course', () => {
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
