Feature: ParaBank user registration
  As a new visitor of ParaBank
  I want to create an account
  So that I can access online banking features

  @smoke @registration
  Scenario: Register a brand-new user successfully
    Given I am on the ParaBank home page
    When I navigate to the registration page
    And I submit the registration form with valid details
    Then I should see a confirmation that my account was created
    And my generated credentials should be stored for the next test

  @registration @negative
  Scenario: Registration is rejected when the username is already taken
    Given I have a newly registered ParaBank user
    When I navigate to the registration page
    And I submit the registration form re-using the existing username
    Then I should see a duplicate-username error

  @registration @negative
  Scenario: Registration is rejected when password and confirm do not match
    Given I am on the ParaBank home page
    When I navigate to the registration page
    And I submit the registration form with mismatched password and confirm
    Then I should see a password-mismatch error

  @registration @negative
  Scenario: Registration is rejected when mandatory fields are empty
    Given I am on the ParaBank home page
    When I navigate to the registration page
    And I submit an empty registration form
    Then I should see required-field errors for the mandatory inputs
