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
      | termsAcceptedAt |
      | termsVersion    |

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


  @S15 @automated_mapping
  Scenario: Normalize the email before validation and registration
    Given I enter a valid email with uppercase letters or surrounding spaces
    When I leave the email field or submit the registration form
    Then the email is trimmed and converted to lowercase
    And the normalized email is used for registration

  @S16 @automated_mapping
  Scenario: Reject an invalid normalized email
    Given I enter an email that remains invalid after normalization
    When I submit the registration form
    Then the form is invalid
    And no registration request is submitted

  @S17 @automated_mapping
  Scenario: Associate validation errors with accessible form fields
    Given I enter invalid registration information
    When the invalid field is touched
    Then the field is associated with its validation error
    And its invalid state is communicated through aria-invalid
    And aria-describedby references the corresponding error

  @S18 @automated_mapping
  Scenario: Preserve the password hint when displaying an error
    Given I enter a password shorter than the minimum length
    When the password field displays a validation error
    Then its accessible description references both the password hint and the error

  @S19 @automated_mapping
  Scenario: Remove accessibility error references after correction
    Given my email field displays a validation error
    When I correct the email
    Then its invalid state is cleared
    And the obsolete error reference is removed

  @S20 @automated_mapping
  Scenario: Consult legal documents before accepting the terms
    Given I access the adopter registration form
    Then links to the terms and conditions and privacy policy are displayed
    And both links appear before the acceptance checkbox
    And both links open in a separate tab with noopener and noreferrer
    And the acceptance checkbox is not selected by default

  @S21 @automated_mapping
  Scenario Outline: Access legal documents without a verified session
    Given I am <session_state>
    When I navigate directly to <document>
    Then the requested legal document is displayed
    And I am not redirected to authentication
    Examples:
      | session_state                  | document                |
      | an anonymous visitor           | /terminos-y-condiciones |
      | an anonymous visitor           | /politica-de-privacidad |
      | an adopter with unverified email | /terminos-y-condiciones |
      | an adopter with unverified email | /politica-de-privacidad |

  @S22 @automated_mapping @manual
  Scenario: Record acceptance of terms on the server
    Given I submit valid adopter registration information
    And I accept the terms and conditions
    When the server creates my profile
    Then the server records the acceptance timestamp
    And the server records terms version "1.0"
    And both values are persisted in the user record

  @S23 @automated_mapping
  Scenario: Preserve the original acceptance on registration retry
    Given my adopter profile already contains a terms acceptance timestamp and version
    When I retry registration with the same identity
    Then the existing profile is returned
    And the original terms acceptance timestamp and version remain unchanged

  # Tags describe evidence, not execution by a Gherkin runner:
  # @automated_mapping = mapped to existing Vitest/API/integration tests.
  # @manual = demonstrated in the local development environment.
  # S22 persistence was verified in Supabase on 30 December 2026 (UTC).
  # Login, route authorization and automatic refresh of emailVerified are separate scope.