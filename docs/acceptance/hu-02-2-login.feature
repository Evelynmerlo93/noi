@HU02_2
Feature: Login, logout and private route access
  As a registered user
  I want to sign in and out securely
  So that I can access my account according to my role and verification status

  @S01 @automated_mapping
  Scenario Outline: Sign in with valid verified credentials
    Given I have a verified account with role "<role>"
    When I submit valid credentials
    Then I am redirected to "<destination>"
    Examples:
      | role    | destination          |
      | ADOPTER | /adoptar             |
      | SHELTER | /protectora/dashboard |
      | ADMIN   | /admin/dashboard     |

  @S02 @automated_mapping
  Scenario: Reject invalid credentials
    When I submit incorrect credentials
    Then I see a generic login error
    And I am not redirected to a private route

  @S03 @automated_mapping
  Scenario: Block an unverified account
    Given my credentials are valid but my email is not verified
    When I sign in
    Then I see verification instructions
    And I can request another verification email
    And I cannot access private routes

  @S04 @automated_mapping
  Scenario: Resend verification successfully
    Given I have an unverified login and the matching Firebase session
    When I request another verification email successfully
    Then I see confirmation
    And another successful dispatch is prevented in that login form state

  @S05 @automated_mapping
  Scenario: Retry a failed verification email dispatch
    Given I have an unverified login and the matching Firebase session
    When the verification email request fails
    Then I see an error
    And I can retry the request

  @S06 @automated_mapping
  Scenario: Reject an invalid resend request
    Given the authenticated user has changed or is already verified
    When I try to resend a verification email for the previous login
    Then no verification email is requested

  @S07 @automated_mapping
  Scenario: Restore a verified session
    Given I have a verified Firebase session with an existing profile
    When the application initializes again
    Then the profile and role are restored
    And I can access the routes allowed for my role

  @S08 @automated_mapping
  Scenario: Sign out and prevent private access
    Given I am signed in
    When I sign out
    Then the private session state is cleared
    And navigating to a private route redirects me to /auth

  @S09 @automated_mapping
  Scenario: Reject a private route for an incorrect role
    Given I have a verified session
    When I navigate to a private route for another role
    Then I am redirected to the destination for my own role

  @S10 @automated_mapping
  Scenario: Keep public catalogue routes accessible
    Given I am not signed in
    When I navigate to /adoptar
    Then I can access the public catalogue

  @S11 @automated_mapping
  Scenario: Obtain the profile using the authenticated UID
    Given I have a valid Firebase token and an existing database profile
    When I request GET /auth/profile
    Then the API returns my profile with the database role

  @S12 @automated_mapping
  Scenario: Synchronize a newly registered profile
    Given I have just completed registration
    When the matching profile is accepted by the session service
    Then a stale profile request cannot overwrite the registered profile

  @S13 @automated_mapping @unit_guard
  Scenario Outline: Check email verification in the backend guard
    Given the Firebase authentication guard has supplied a user with email verification "<verified>"
    When VerifiedEmailGuard checks the request
    Then the guard returns "<result>"
    Examples:
      | verified | result    |
      | true     | allow     |
      | false    | forbidden |
      | missing  | forbidden |

  @S14 @manual
  Scenario: Verify an email and sign in again
    Given I have an unverified account
    When I confirm the email using the Firebase link and sign in again
    Then I can access the routes allowed for my role

  # Tags describe evidence, not execution by a Gherkin runner.
  # @automated_mapping = mapped to existing Vitest/API tests.
  # @unit_guard = guard tested independently, not yet applied to private resource endpoints.
  # @manual = demonstrated or reported manually for the adopter role.
```