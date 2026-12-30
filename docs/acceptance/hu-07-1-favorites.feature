@HU07_1
Feature: Add and remove favorite cats
  As a registered adopter
  I want to save and remove my favorite cats
  So that I can keep track of potential companions

  Scenario: Add a cat to favorites
    Given I am an authenticated adopter with a verified email
    And a cat from an approved shelter exists
    When I add the cat to my favorites
    Then the cat is saved in my favorites
    And the favorite heart is filled

  Scenario: Remove a favorite cat
    Given I have saved a cat as a favorite
    When I remove the cat from my favorites
    Then the favorite association is removed
    And the favorite heart is empty

  Scenario: Add a previously removed favorite
    Given I have removed a cat from my favorites
    When I add the same cat again
    Then the cat is saved in my favorites

  Scenario: Prevent duplicate favorites
    Given a cat is already in my favorites
    When I request to add the same cat again
    Then only one favorite association exists

  Scenario: Maintain independent favorites between adopters
    Given two registered adopters exist
    When both adopters save the same cat
    Then each adopter has an independent favorite association

  Scenario: Persist favorites across sessions
    Given I have saved a cat as a favorite
    When I sign out and sign in again
    Then my previously saved favorites are restored

  Scenario: Synchronize favorites between catalogue and detail
    Given I am an authenticated adopter
    When I save a cat from the catalogue
    Then its favorite heart is filled in the detail page
    When I remove the favorite from the detail page
    Then its favorite heart is empty in the catalogue

  Scenario: Redirect an anonymous visitor to authentication
    Given I am an anonymous visitor
    When I click the favorite heart
    Then I am redirected to the authentication page

  Scenario: Restrict favorites to verified adopters
    Given I do not have verified adopter access
    When I request to modify favorites
    Then the request is rejected

  Scenario: Protect another adopter's favorites
    Given another adopter has saved a cat
    When I remove that cat from my own favorites
    Then the other adopter's favorite remains unchanged

  Scenario: Prevent simultaneous favorite operations
    Given a favorite operation is pending
    When I click the favorite heart repeatedly
    Then no additional operation is sent for the same cat

  Scenario: Handle a failed favorite operation
    Given I am modifying a favorite
    When the server request fails
    Then the previous favorite state is preserved
    And an error message is displayed

  Scenario: Clear favorite state on logout
    Given my favorites are loaded
    When I sign out
    Then my favorite state is cleared from the interface

  Scenario: Preserve favorites when adoption status changes
    Given I have saved a cat as a favorite
    When the cat is adopted
    Then it remains saved until I remove it
    And its current adoption status is returned by the API

  Scenario: Reject an invalid cat identifier
    Given I am an authenticated verified adopter
    When I submit an invalid cat identifier
    Then the API returns a bad request response

  Scenario: Handle a nonexistent cat
    Given I am an authenticated verified adopter
    When I try to save a nonexistent cat
    Then the API returns a not found response
