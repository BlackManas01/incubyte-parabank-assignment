Feature: ParaBank sign-in and balance verification
  As a registered ParaBank customer
  I want to sign in with my newly created credentials
  So that I can see my account balance

  @smoke @login
  Scenario: Sign in with a newly registered user and read the account balance
    Given I have a newly registered ParaBank user
    When I sign in with that user's credentials
    Then the Accounts Overview page should be displayed
    And the account balance should be visible and printed to the test log

  @login @negative
  Scenario: Sign in fails with invalid credentials
    Given I am on the ParaBank home page
    When I sign in with invalid credentials
    Then I should see a login error message
