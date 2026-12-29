@HU04_1
Feature: Public cat catalogue, search and filters
  As a visitor
  I want to browse, search and filter available cats
  So that I can find a suitable companion to adopt

  Scenario: Browse the public catalogue
    Given available cats from approved shelters exist
    When I open the public catalogue without authentication
    Then the available cats are displayed
    And the cats are ordered by intake date ascending

  Scenario Outline: Search cats by name or locality
    Given the catalogue contains Mimi in Badalona and Luna in Málaga
    When I search for "<search>"
    Then the catalogue displays "<cat>"

    Examples:
      | search   | cat  |
      | Mimi     | Mimi |
      | Badalona | Mimi |
      | LUN      | Luna |
      | MALAGA   | Luna |

  Scenario Outline: Filter cats by their characteristics
    Given the catalogue contains cats with different characteristics
    When I select "<value>" in the "<filter>" filter
    Then only cats matching that filter are displayed

    Examples:
      | filter      | value  |
      | Sex         | MALE   |
      | Age         | KITTEN |
      | Size        | MEDIUM |
      | Personality | CALM   |
      | Activity    | HIGH   |

  Scenario: Combine multiple filters
    Given the catalogue contains cats with different characteristics
    When I select multiple filters
    Then only cats matching all selected filters are displayed

  Scenario: Combine search and filters
    Given the catalogue is displayed
    When I search by locality and select a filter
    Then only cats matching both criteria are displayed

  Scenario: Handle searches with no matching results
    Given the catalogue contains available cats
    When no cat matches the selected criteria
    Then a no-results message is displayed
    And I can reset the filters

  Scenario: Clear all filters
    Given search text and filters are active
    When I clear all filters
    Then the search text and selected filters are reset
    And the complete catalogue is restored

  Scenario: Update the results counter
    Given the catalogue is displayed
    When I apply search criteria
    Then the counter reflects the number of matching cats

  Scenario: Preserve the catalogue priority
    Given the cats are ordered by intake date ascending
    When I filter the catalogue
    Then the original relative order is preserved

  Scenario: Filter without additional HTTP requests
    Given the catalogue has been loaded successfully
    When I change search text or filters
    Then the results are updated locally
    And no additional catalogue request is sent

  Scenario: Handle an empty catalogue
    Given there are no available cats
    When I open the catalogue
    Then an empty catalogue message is displayed

  Scenario: Recover from a catalogue loading error
    Given the catalogue request fails
    When I retry and the request succeeds
    Then the available cats are displayed
