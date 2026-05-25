Feature: ParaBank session logout
  As a signed-in ParaBank customer
  I want to log out
  So that my session is terminated and protected pages are no longer accessible

  @logout
  Scenario: Logging out returns to the public home page and blocks Accounts Overview
    Given I am signed in to ParaBank
    When I log out
    Then I should be back on the public home page with the login form visible
    And visiting the Accounts Overview directly should not show my account data
