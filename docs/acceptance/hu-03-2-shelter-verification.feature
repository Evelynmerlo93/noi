@HU03_2
Feature: Shelter verification

  As an administrator
  I want to review shelter registration requests
  So that only approved shelters can access cat publication

  @S01 @automated_mapping @manual
  Scenario: Display pending shelter requests
    Given I am authenticated as an administrator
    And there are shelters pending verification
    When I access the shelter verification page
    Then I can see the pending shelters
    And I can review their registration details

  @S02 @automated_mapping @manual
  Scenario: Approve a pending shelter
    Given I am authenticated as an administrator
    And a shelter has PENDING verification status
    When I approve the shelter
    Then its verification status changes to APPROVED
    And it is removed from the pending requests list

  @S03 @automated_mapping @manual
  Scenario: Reject a pending shelter
    Given I am authenticated as an administrator
    And a shelter has PENDING verification status
    When I reject the shelter with a valid reason
    Then its verification status changes to REJECTED
    And the rejection reason is stored
    And it is removed from the pending requests list

  @S04 @automated_mapping
  Scenario: Prevent rejection without a valid reason
    Given I am authenticated as an administrator
    When I reject a shelter without a valid reason
    Then the verification request is rejected
    And the shelter remains pending

  @S05 @automated_mapping
  Scenario: Prevent unauthorized shelter verification
    Given I am not authenticated as an administrator
    When I attempt to review shelter verification requests
    Then access is denied

  @S06 @automated_mapping
  Scenario: Prevent an unverified administrator from reviewing shelters
    Given I am authenticated as an administrator
    And my email address is not verified
    When I request the pending shelters
    Then access is denied

  @S07 @automated_mapping
  Scenario: Prevent repeated verification decisions
    Given a shelter has already been approved or rejected
    When an administrator attempts to change its verification status
    Then the request is rejected

  @S08 @automated_mapping @manual
  Scenario: Display the approved shelter dashboard
    Given my shelter verification status is APPROVED
    When I access my shelter dashboard
    Then I see the approved status
    And the cat publication link is available

  @S09 @automated_mapping @manual
  Scenario: Display the rejection reason
    Given my shelter verification status is REJECTED
    When I access my shelter dashboard
    Then I see the rejected status
    And I can read the rejection reason
    And the cat publication link is not available

  @S10 @automated_mapping @manual
  Scenario: Prevent rejected shelters from accessing publication
    Given my shelter verification status is REJECTED
    When I access the cat publication route directly
    Then I am redirected to my shelter dashboard

  @S11 @automated_mapping
  Scenario: Refresh the shelter verification status
    Given I am authenticated as a shelter representative
    When I refresh my verification status
    Then my current shelter profile is retrieved
    And the dashboard displays the latest verification status
