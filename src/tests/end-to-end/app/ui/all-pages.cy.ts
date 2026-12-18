import { COUNT_GOLDEN_STUDY_NAME } from '../../../fixtures/count/constants'
import { CUT_DASHBOARD_PAGES, CUT_PUBLIC_PAGES } from '../../../fixtures/count/cutPages'

describe('Count! pages', () => {
  // One reset for the whole file — concurrent seeds against count_test race on users.email.
  before(() => {
    cy.resetTestDatabase()
  })

  describe('public pages', () => {
    CUT_PUBLIC_PAGES.forEach(({ path, testId }) => {
      it(`loads public page ${path}`, () => {
        cy.visit(path)
        cy.getByTestId(testId, { timeout: 15000 }).should('exist')
      })
    })
  })

  describe('authenticated pages', () => {
    // cy.login uses cy.session — first test logs in, the rest restore cookies for the same user.
    beforeEach(() => {
      cy.login()
    })

    CUT_DASHBOARD_PAGES.forEach(({ path, testId }) => {
      it(`loads dashboard page ${path}`, () => {
        cy.visit(path)
        cy.getByTestId(testId, { timeout: 20000 }).should('exist')
      })
    })

    it('loads organization edit page for CUT admin', () => {
      cy.visit('/organisations')
      cy.getByTestId('organization-page').should('exist')
      cy.get('header').contains('a', 'Mes Cinémas', { timeout: 15000 }).should('be.visible').click()
      cy.url().should('include', '/modifier')
    })

    it('loads team invite page', () => {
      cy.visit('/equipe/ajouter')
      cy.url().should('include', '/equipe/ajouter')
      cy.get('main').should('exist')
    })

    it('shows golden study on organizations page', () => {
      cy.visit('/organisations')
      cy.getByTestId('study-name-chip', { timeout: 20000 }).contains(COUNT_GOLDEN_STUDY_NAME).should('exist')
    })
  })

  describe('collaborator', () => {
    beforeEach(() => {
      cy.login('default-0@yopmail.com', 'default-0')
    })

    it('shows Mes Cinémas and opens the page in read-only mode', () => {
      cy.visit('/')
      cy.get('header').contains('a', 'Mes Cinémas', { timeout: 15000 }).should('be.visible').click()
      cy.url().should('include', '/modifier')
      cy.getByTestId('not-found-page').should('not.exist')
      cy.contains('h1', 'Modifier mes cinémas').should('exist')
      cy.getByTestId('edit-organization-button').should('not.exist')
      cy.getByTestId('add-site-button').should('not.exist')
    })
  })

  describe('user without organization', () => {
    beforeEach(() => {
      cy.login('no-organization@yopmail.com', 'no-organization')
    })

    it('does not show Mes Cinémas', () => {
      cy.visit('/')
      cy.get('header').contains('a', 'Mes Empreintes', { timeout: 15000 }).should('be.visible')
      cy.get('header').contains('a', 'Mes Cinémas').should('not.exist')
    })
  })
})
