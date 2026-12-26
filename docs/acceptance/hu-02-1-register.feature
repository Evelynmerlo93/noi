@HU02_1
Feature: Adopter registration and email verification
  As a visitor
  I want to register as an adopter
  So that I can later access private adoption features

  Background:
    Given the registration page is available

  @S01 @manual @automated_mapping
  Scenario: Register an adopter with valid information
    Given I have no account or active session
    And I enter valid personal data and a matching password of at least 12 characters
    And I accept the terms and conditions
    When I submit the registration form
    Then Firebase creates my authentication account
    And the API creates one profile linked to my Firebase UID with role ADOPTER
    And a verification email is requested
    And I see the registration confirmation and verification instructions

  @S02 @automated_mapping
  Scenario Outline: Reject incomplete or invalid registration data
    Given I enter otherwise valid registration information
    And <invalid_condition>
    When I submit the registration form
    Then the form is invalid
    And no registration request is submitted
    And the relevant validation error is displayed when the field is touched
    Examples:
      | invalid_condition                           |
      | my first name is empty                      |
      | my first name contains only spaces          |
      | my last name is empty                       |
      | my locality is empty                        |
      | my email has an invalid format              |
      | my matching passwords contain 11 characters |
      | my confirmation password does not match     |
      | I have not accepted the terms               |

  @S03 @automated_mapping
  Scenario: Accept the minimum password length
    Given I enter otherwise valid registration information
    And my matching passwords contain exactly 12 characters
    When I submit the registration form
    Then the client-side password length validation passes
    And the registration service is called

  @S04 @automated_mapping
  Scenario: Handle an email already registered in Firebase
    Given another account already uses my email
    And I enter valid registration information without an active session
    When Firebase rejects account creation because the email is already in use
    Then I see a message that the email is already registered
    And no new profile is requested

  @S05 @automated_mapping
  Scenario: Enforce the adopter role on the server
    Given I have a valid Firebase ID token
    When I submit valid adopter profile data to the registration API
    Then the server assigns the role ADOPTER
    And the profile identity is obtained from the verified token

  @S06 @automated_mapping
  Scenario Outline: Reject forbidden registration API properties
    Given I have a valid Firebase ID token
    When I submit valid adopter profile data with an additional <property> property
    Then the API responds with HTTP 400
    And no profile is created by that request
    Examples:
      | property    |
      | role        |
      | firebaseUid |
      | email       |
      | password    |

  @S07 @automated_mapping
  Scenario: Reject an unauthenticated registration request
    Given the request has no Firebase ID token
    When I call the adopter registration API
    Then the response status is 401
    And no profile is created

  @S08 @automated_mapping
  Scenario: Retry registration without creating a duplicate profile
    Given my Firebase account and adopter profile already exist
    And the token identifies the same UID and email as the existing adopter
    When I submit valid adopter profile data again
    Then the API returns the existing profile with HTTP 200
    And there is still only one profile for that UID

  @S09 @automated_mapping
  Scenario: Recover from a profile persistence failure in the same session
    Given Firebase account creation succeeded but the API could not save my profile
    And I remain authenticated with the same email
    When I retry registration with valid data and the API is available
    Then the existing Firebase session is reused
    And the API can complete the profile registration without another Firebase account

  @S10 @automated_mapping
  Scenario: Preserve the account when verification email dispatch fails
    Given my Firebase account and adopter profile have been created
    When sending the verification email fails
    Then the registration remains successful
    And I see that the verification email could not be sent
    And I can retry sending the email

  @S11 @automated_mapping
  Scenario Outline: Resend a verification email
    Given my registration succeeded with verification status "<status>"
    And I still have the matching Firebase session
    When I request another verification email and the dispatch succeeds
    Then the verification status becomes "sent"
    Examples:
      | status |
      | sent   |
      | failed |

  @S12 @automated_mapping
  Scenario: Do not resend without the matching authenticated session
    Given my registration succeeded
    And the verification email is not confirmed as already verified
    And there is no matching authenticated session
    When I request another verification email
    Then I see a session recovery error
    And no verification email is requested

  @S13 @automated_mapping
  Scenario: Do not send an unnecessary verification email
    Given my matching Firebase account already has a verified email
    When registration is completed
    Then the verification status is "already-verified"
    And no verification email is requested

  @S14 @manual
  Scenario: Verify an email using the Firebase confirmation link
    Given I have registered with an unverified email
    And I received the verification email
    When I follow the verification link and complete the confirmation
    Then Firebase confirms that my email has been verified

  # Tags describe evidence, not execution by a Gherkin runner:
  # @automated_mapping = mapped to existing Vitest/API/integration tests.
  # @manual = demonstrated manually on 23 December 2026.
  # Login, route authorization and automatic refresh of emailVerified are separate scope.