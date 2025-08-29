require('cypress-iframe');

// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })

Cypress.Commands.add('checkRecaptcha', () => {
    cy.get('iframe[title="reCAPTCHA"]')
      .should('be.visible')
      .then($iframe => {
        cy.wait(4000); // Increased wait time, adjust as needed
        const $body = $iframe.contents().find('body');
        cy.wrap($body).should('not.be.empty').then($recaptchaBody => {
          cy.log('reCAPTCHA iframe body content:', $recaptchaBody.html());
          cy.wrap($recaptchaBody).find('#recaptcha-anchor').should('be.visible').click();
        });
      });
});