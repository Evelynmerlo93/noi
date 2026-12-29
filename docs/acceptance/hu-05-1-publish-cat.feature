@HU05_1
Feature: Cat publication

  As an approved shelter representative
  I want to publish cats for adoption
  So that they can find a new home

  @S01 @automated_mapping @manual
  Scenario: Publish a cat successfully
    Given I am authenticated as an approved shelter representative
    And my email address is verified
    And I provide valid cat information and a valid photograph
    When I publish the cat
    Then the cat is created successfully
    And it belongs to my shelter
    And its initial status is AVAILABLE
    And I receive a publication confirmation

  @S02 @automated_mapping
  Scenario: Prevent anonymous publication
    Given I am not authenticated
    When I attempt to publish a cat
    Then authentication is required
    And no cat is created

  @S03 @automated_mapping
  Scenario: Prevent unauthorized publication
    Given my account does not meet the publication requirements
    When I attempt to publish a cat
    Then access is denied
    And no cat is created

  @S04 @automated_mapping
  Scenario: Reject invalid cat information
    Given I am authenticated as an approved shelter representative
    When I submit missing or invalid required information
    Then the publication is rejected
    And no cat is created

  @S05 @automated_mapping
  Scenario: Protect server-controlled fields
    Given I am authenticated as an approved shelter representative
    When I submit a custom shelterId or publication status
    Then the invalid request is rejected
    And no cat is created

  @S06 @automated_mapping
  Scenario: Require a valid photograph
    Given I am authenticated as an approved shelter representative
    When I submit a missing, invalid or oversized photograph
    Then the publication is rejected
    And no cat is created

  @S07 @automated_mapping
  Scenario: Handle photograph upload failure
    Given I provide valid publication information
    When the image upload fails
    Then the publication is rejected
    And no cat is created
    And the form information is preserved

  @S08 @automated_mapping
  Scenario: Handle database creation failure
    Given the photograph has been uploaded successfully
    When the cat cannot be created in the database
    Then deletion of the uploaded photograph is attempted
    And the original error is propagated

  @S09 @automated_mapping @manual
  Scenario: Display a published cat in the public catalogue
    Given a cat has been successfully published
    When a visitor opens the public catalogue
    Then the cat and its photograph are displayed
    And the shelter name and locality are visible
    And authentication is not required

  @S10 @automated_mapping
  Scenario: Retrieve eligible cats for the catalogue
    Given the public catalogue is requested
    When the database query is executed
    Then only AVAILABLE cats from APPROVED shelters are requested
    And cats are ordered by their intake date ascending

  @S11 @automated_mapping
  Scenario: Prevent multiple simultaneous publications
    Given a publication request is in progress
    When I attempt another submission
    Then no additional publication request is sent

  @S12 @automated_mapping
  Scenario: Handle an unavailable or empty catalogue
    Given I access the public catalogue
    When there are no available cats or the request fails
    Then an appropriate status message is displayed
    And a retry is available if the request fails
