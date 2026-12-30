@HU04_2
Feature: Public cat detail
  As a visitor
  I want to view the complete profile of a cat
  So that I can make an informed adoption decision

  Scenario: Access a cat detail without authentication
    Given a cat belongs to an approved shelter
    When I open its public detail page
    Then the cat profile is displayed
    And authentication is not required

  Scenario: Navigate from the public catalogue to a cat detail
    Given the public catalogue contains available cats
    When I select a cat
    Then its individual detail page is displayed

  Scenario: Return to the public catalogue
    Given I am viewing a cat detail
    When I select the back to catalogue link
    Then I return to the public catalogue

  Scenario: Display the complete cat profile
    Given a cat has registered profile information
    When I open its detail page
    Then its photograph and name are displayed
    And its basic characteristics are displayed
    And its story and personality are displayed
    And its health and compatibility information are displayed
    And its shelter name and locality are displayed

  Scenario: Protect non-public shelter information
    Given a cat belongs to an approved shelter
    When its detail is requested
    Then only public shelter information is returned

  Scenario Outline: Classify cats according to their current age
    Given a cat is "<age>" old
    When its age category is calculated
    Then its category is "<category>"

    Examples:
      | age       | category |
      | 8 months  | Cachorro |
      | 12 months | Adulto   |
      | 83 months | Adulto   |
      | 84 months | Senior   |

  Scenario: Update the age category automatically
    Given a cat has a registered birth date
    When the cat reaches a new age category
    Then its category is calculated using the current date
    And no manual database update is required

  Scenario: Identify an estimated birth date
    Given the cat birth date is estimated
    When its profile is displayed
    Then its age is identified as approximate

  Scenario: Display the waiting time
    Given a cat has a registered intake date
    When its profile is displayed
    Then its waiting time is calculated using the current date

  Scenario: Prioritize an available senior cat
    Given a cat is available for adoption
    And the cat is at least seven years old
    When its profile is displayed
    Then adoption priority is indicated

  Scenario: Prioritize an available cat with special needs
    Given a cat is available for adoption
    And the cat has special needs
    When its profile is displayed
    Then adoption priority is indicated

  Scenario: Prioritize an available cat after twelve months
    Given a cat is available for adoption
    And the cat has been waiting for at least twelve months
    When its profile is displayed
    Then adoption priority is indicated

  Scenario: Update adoption priority automatically
    Given an available cat has been waiting for less than twelve months
    When the cat completes twelve months of waiting
    Then adoption priority is indicated automatically

  Scenario: Display a cat in the adoption process
    Given a cat has status IN_PROCESS
    When its detail page is displayed
    Then its adoption status is indicated
    And adoption priority is not displayed

  Scenario: Display an adopted cat
    Given a cat has status ADOPTED
    When its detail page is displayed
    Then the adopted status is indicated
    And adoption priority is not displayed
    And waiting time is not displayed

  Scenario: Handle missing optional information
    Given a cat has no optional weight or additional notes
    When its profile is displayed
    Then the missing optional information is omitted
    And the profile remains functional

  Scenario: Handle a cat that does not exist
    Given no eligible cat matches the requested identifier
    When its detail page is requested
    Then the API returns status 404
    And a not-found message is displayed

  Scenario: Recover from a server or network error
    Given the cat detail request fails
    When I retry and the request succeeds
    Then the cat profile is displayed

  @manual
  Scenario: Display the cat profile on different screen sizes
    Given a cat profile is available
    When I open it on a mobile device or desktop
    Then its information remains readable
    And navigation remains accessible
