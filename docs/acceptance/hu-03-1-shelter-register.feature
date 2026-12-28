@HU03_1
Feature: Shelter registration

  As a shelter representative
  I want to register my shelter on NOI
  So that I can help cats find a home after approval

  Background:
    Given I access the registration page
    And I select the shelter account type

  @S01 @automated_mapping @manual
  Scenario: Register a shelter successfully
    When I submit valid representative and shelter details
    And I accept the terms and conditions
    Then my user account is created with the SHELTER role
    And my shelter is registered with PENDING verification status

  @S02 @automated_mapping
  Scenario: Reject invalid registration data
    When I submit invalid or incomplete registration details
    Then the registration is rejected

  @S03 @automated_mapping
  Scenario: Reject a duplicate shelter NIF
    Given a shelter with the same NIF already exists
    When I attempt to register another shelter with that NIF
    Then the registration is rejected
    And no orphan user is created in the database

  @S04 @automated_mapping
  Scenario: Retry a completed registration
    Given my shelter has already been registered
    When I retry registration with the same identity and NIF
    Then the existing user and shelter are returned
    And no duplicate records are created

  @S05 @automated_mapping
  Scenario: Prevent registration with an existing adopter account
    Given my authenticated account has the ADOPTER role
    When I attempt to register a shelter with that account
    Then the registration is rejected

  @S06 @automated_mapping @manual
  Scenario: Verify the shelter representative email
    Given my shelter registration has been completed
    When I receive and confirm the verification email
    Then I can sign in to my shelter account

  @S07 @automated_mapping @manual
  Scenario: Display a pending shelter dashboard
    Given my email is verified
    And my shelter verification status is PENDING
    When I sign in
    Then I access the shelter dashboard
    And I see the pending approval message
    And the publication option is not displayed

  @S08 @automated_mapping @manual
  Scenario: Prevent a pending shelter from accessing publication
    Given I am authenticated as a shelter representative
    And my shelter verification status is PENDING
    When I access the cat publication route directly
    Then I am redirected to the shelter dashboard

  @S09 @automated_mapping
  Scenario: Prevent a rejected shelter from accessing publication
    Given I am authenticated as a shelter representative
    And my shelter verification status is REJECTED
    When I access the cat publication route
    Then I am redirected to the shelter dashboard

  @S10 @automated_mapping
  Scenario: Allow an approved shelter to access publication
    Given I am authenticated as a shelter representative
    And my shelter verification status is APPROVED
    When I access the cat publication route
    Then access is granted

  # Automated mapping refers to existing Vitest and API tests.
  # Manual scenarios were checked in the local development environment.
  # Publication checks cover frontend route authorization only.
