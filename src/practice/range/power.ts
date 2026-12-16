// Original examples for Power BI. Reference material from Microsoft Learn.
// https://learn.microsoft.com/en-us/power-query/merge-queries-overview
// https://learn.microsoft.com/en-us/power-bi/guidance/star-schema
// https://learn.microsoft.com/en-us/dax/calculate-function-dax
// https://learn.microsoft.com/en-us/power-bi/create-reports/service-reports-visual-interactions
// https://learn.microsoft.com/en-us/power-bi/enterprise/service-admin-rls
// https://learn.microsoft.com/en-us/power-bi/connect-data/refresh-scheduled-refresh
export const power = {
  'bi-prepare': [
    [
      'January has 80 visits and February has 90, with identical fields. visit numbers restart every month. which single step keeps all 170 rows in the same columns?',
      ['full outer merge on number', 'append both monthly exports', 'append and keep distinct numbers', 'left outer merge on number'],
      1, 'the visit numbers can repeat across months. append keeps both records under their original headers. merging on a reused number pairs unrelated visits.',
    ],
    [
      'an append splits a location field into “clinic” and “site”. each row has a value in just one. both source exports change column order weekly. which fix belongs before the append?',
      ['move clinic to the site column’s position', 'set both fields to type text', 'rename clinic to site in its source', 'rename both queries to site'],
      2, 'append matches headers, even if their positions differ. matching positions or data types still leaves two distinct names.',
    ],
    [
      'of 200 referrals, 13 lack a clinic match. the unique directory lists 8 unused clinics. which join with referrals on the left keeps all 200 referrals and their available regions?',
      ['left outer', 'inner', 'left anti', 'right outer'],
      0, 'left outer keeps 187 matched referrals and 13 with null regions. a right outer join adds unused sites in place of the unmatched referrals.',
    ],
    [
      'the provider directory is now on the left and claims are on the right. a reviewer wants claim rows with no directory match. which join produces just that list?',
      ['full outer', 'right outer', 'left anti', 'right anti'],
      3, 'anti returns unmatched records. claims are on the right in this query. left anti would find providers without claims.',
    ],
    [
      'a lookup has two rows for east and one for west. a visit file has three east visits and two west visits. after a left merge on site and expansion of all matches, how many rows result?',
      ['five', 'eight', 'six', 'ten'],
      1, 'each east visit matches twice and each west visit once. 3 × 2 + 2 × 1 = 8. check the intended lookup grain before aggregating costs.',
    ],
    [
      'a sheet has one row per clinic with complete Jan, Feb and Mar columns. a date filter needs months in rows beside each clinic’s counts. which step gets there?',
      ['pivot the three month fields', 'unpivot the clinic ID field', 'unpivot the three month fields', 'transpose and promote headers'],
      2, 'unpivot the measures while keeping the clinic identifier. each clinic then has three rows, with the original headers stored as month values.',
    ],
    [
      'three calls at one site last 4, 4 and 7 minutes. the site summary must show 3 calls and 15 minutes. which Group By setup scales to every site?',
      ['site · count rows and sum minutes', 'site · distinct durations and sum', 'site + duration · count and sum', 'site · count rows and mean minutes'],
      0, 'each call counts even when durations repeat. grouping by minutes would split this site into two rows. a distinct count would miss a call.',
    ],
    [
      'both files store clinic and invoice as text. invoice numbers repeat across clinics. the master is unique on the pair. which merge key works even when file order changes?',
      ['invoice after sorting by clinic', 'clinic plus row number', 'clinic, invoice vs invoice, clinic', 'clinic then invoice on both sides'],
      3, 'Power Query pairs selected columns by selection order. reversing that order compares a clinic to an invoice, even when both columns are text.',
    ],
  ],
  'bi-model': [
    [
      '12,000 visits link to 40 clinics, one row per clinic. which one-way relationship lets a clinic slicer narrow visits without visit filters narrowing the clinic list?',
      ['clinics (1) ↔ visits (*)', 'visits (1) → clinics (*)', 'clinics (1) → visits (*)', 'visits (*) ↔ clinics (*)'],
      2, 'clinic keys are unique on the clinic side and can repeat across visits. a single filter path from the one side to the many side supports the slicer.',
    ],
    [
      'a 500-call goal appears on each of 600 call rows. goals vary by clinic and month, even in months with zero calls. which design preserves network totals?',
      ['a clinic-month target table', 'the largest goal in each month', 'the sum of distinct goal values', 'the mean goal × active clinics'],
      0, 'store each planned clinic-month once, including months without activity. two clinics may share the same goal amount and still need separate contributions.',
    ],
    [
      'a director compares completion rates by month and region. site volumes differ sharply. how should the measure combine the site results for the selected visits? each eligible visit should carry the same weight.',
      ['average the eligible sites’ percentages', 'weight rates by each site’s completions', 'divide completions by annual eligibility', 'divide completions by eligible visits'],
      3, 'compute completed visits divided by eligible visits in the same selection. a site average weights sites equally and a yearly denominator ignores the selected months.',
    ],
    [
      'a slicer needs a “same day” category for visits booked and attended on the same date, and “later” for the others. the import model has booking and arrival dates for each visit. what can supply the categories directly?',
      ['a measure comparing dates per row', 'a calculated label column on visits', 'a date hierarchy with a day level', 'a measure testing elapsed days'],
      1, 'a slicer needs category values from a field. a calculated column gives each visit a label. a measure can display text but is evaluated after filters are applied.',
    ],
    [
      'a matrix filters the site column to west and year to 2025. a DAX measure uses CALCULATE to sum calls with the same site column set to east, without KEEPFILTERS. what does it return?',
      ['blank from the site intersection', 'east calls across all years', 'east calls in 2025', 'both sites in 2025'],
      2, 'without KEEPFILTERS, the east condition replaces west on the same column. intersecting those two values would return no rows. the year restriction remains.',
    ],
    [
      'a matrix row filters Clinic[Region] to north. slicers select Clinic[Type] and a year. the denominator needs all regions for that type and year. which CALCULATE modifier fits?',
      ['REMOVEFILTERS(Clinic[Region])', 'REMOVEFILTERS(Clinic[Type])', 'REMOVEFILTERS(Clinic)', 'KEEPFILTERS(Clinic[Region] = “north”)'],
      0, 'clearing the region column leaves type and year in place. clearing Clinic would discard the type selection too.',
    ],
    [
      'north completes 9 of 10 visits and south completes 45 of 90. what should a completion measure show for all visits together?',
      ['70%', '50%', '90%', '54%'],
      3, 'sum both numerators and both denominators before division. 54 ÷ 100 = 54%. averaging the site percentages gives a small site too much influence.',
    ],
    [
      'twelve patients use site A and nine use site B. three patients visit both. what should a distinct patient count measure show at the total level?',
      ['21', '18', '15', '12'],
      1, 'the total filter context contains 12 + 9 − 3 unique patients. a distinct count can correctly differ from the sum of the displayed site counts.',
    ],
  ],
  'bi-read': [
    [
      'a reader selects one clinic in a bar chart. monthly columns in another chart keep their original heights, with a darker segment for that clinic. what did the selection trigger?',
      ['cross-highlighting', 'hierarchy expansion', 'cross-filtering', 'drillthrough'],
      0, 'the whole column still shows the monthly total. the dark portion shows the selected contribution. filtering would leave only the selected data.',
    ],
    [
      'a site slicer should affect a table and spare one benchmark card. another chart’s site selection must still affect both. which edit isolates just this exception?',
      ['clear the site filter in the card measure', 'disable the slicer’s effect on the chart', 'set the slicer’s interaction with the card to none', 'set the chart’s interaction with the card to none'],
      2, 'interactions are directional. choose the slicer as the source and disable its effect on the card. ignoring site in the measure would also drop the chart’s selection.',
    ],
    [
      'a reader right-clicks a clinic on a summary chart and opens a second page limited to that clinic. no slicers are synced. which destination setup carries the selected data point?',
      ['clinic in a page filter', 'clinic in drillthrough filters', 'clinic in a hierarchy', 'clinic in a saved bookmark'],
      1, 'a drillthrough field links the source selection to the destination. a fixed page filter or a saved bookmark cannot adapt to whichever chart bar the reader chose.',
    ],
    [
      'a year–quarter chart currently shows 2023, 2024 and 2025. a manager clicks 2024 and sees exactly four columns for its quarters in that chart. which command was active?',
      ['go to the next level', 'expand all down one level', 'drill through to quarters', 'drill down on selection'],
      3, 'drilling down on a single year keeps that year as context. going to the next level across the full visual can pool quarters from multiple years.',
    ],
    [
      'a chart needs to show whether busier clinics also have longer waits. all 75 sites must be individually identifiable. which arrangement preserves both continuous scales?',
      ['x volume, y wait, point per clinic', 'x volume band, y mean wait per band', 'x clinic name, y wait, line for volume', 'x wait, y volume, point per region'],
      0, 'one point per clinic keeps the pair of measurements together. grouping into bands can conceal within-band differences, and regional averages change the unit of analysis.',
    ],
    [
      'a wait-time line rises smoothly. the axis reads Apr 2025, Oct 2024, Feb 2025, Jan 2025. which sort best tests whether waits actually climbed over time?',
      ['month number, then year', 'year, then month name A–Z', 'year, then month number', 'average wait, then month'],
      2, 'sort by a chronological year-month key. month numbers alone mix years, while alphabetical names put April before February. sorting by wait manufactures a climb.',
    ],
    [
      'a director wants the first two bars to show the highest-performing clinics and distinguish 91.6% from 91.9% without tooltips. all 18 clinics have different rates and volumes. which display supports both tasks?',
      ['rank by rate, show whole percents', 'rank by rate, label to one decimal', 'rank by volume, label to one decimal', 'rank by rate, label with counts'],
      1, 'sorting by rate shows the ranking. one decimal preserves the small differences that whole-percent labels would hide.',
    ],
    [
      'all 12 clinics appear in a table until a reader clicks a region on a map. which test isolates whether that click caused nine clinics to disappear?',
      ['restore all report defaults', 'load the saved starting view', 'clear the table’s local filters', 'clear and reselect that point'],
      3, 'change one thing. if the same nine clinics return and disappear with the selection, the map is filtering the table. a general reset changes other filters too.',
    ],
  ],
  'bi-share': [
    [
      'a Power BI import ran at 7 a.m. source rows changed at noon. the report still shows old totals when reopened at 1 p.m. which operation retrieves the new rows?',
      ['refresh the report visuals', 'refresh the semantic model', 'refresh the dashboard tiles', 'republish the existing app'],
      1, 'a visual refresh can issue a fresh query against the 7 a.m. snapshot. a successful model refresh reads the changed source into that snapshot.',
    ],
    [
      'three on-premises imports fail together. they use different database accounts but share a connection host that went silent after a restart. which check comes first?',
      ['account lockout history', 'data source mappings', 'gateway service status', 'source query durations'],
      2, 'a shared gateway outage fits all three failures and the missing heartbeat. credential and mapping checks come next if connectivity is restored and failures persist.',
    ],
    [
      'the gateway is online and other imports work. after a database password change, one scheduled import reports “login failed” for its source account. where does the new password go?',
      ['the service’s source connection', 'the gateway recovery key', 'the report author’s desktop cache', 'the gateway service logon'],
      0, 'the scheduled job uses the source connection configured for the service. changing a local desktop password or the identity running the gateway leaves that login unchanged.',
    ],
    [
      'a test account belongs to the east RLS role. which workspace role still restricts that account to east even with Build permission on the model? assume no other grants.',
      ['Admin', 'Member', 'Contributor', 'Viewer'],
      3, 'Build lets a Viewer create reports over the model while RLS still limits the rows. workspace Admin, Member and Contributor roles can edit content and bypass those row restrictions.',
    ],
    [
      'regional readers can reset filters and create their own reports using the same model. what keeps each reader’s query results limited to the assigned region across reports?',
      ['lock the report’s region filter', 'assign model RLS roles', 'publish regional app audiences', 'hide the region column'],
      1, 'row-level security enforces the restriction in the model for viewers, including those with Build. app audiences control which reports are offered. report filters only configure a view.',
    ],
    [
      'an analyst with Read access must create a personal report against the team’s model. the owner retains control of the model and who can use it. what is the smallest additional grant for the analyst?',
      ['Reshare', 'Write', 'Build', 'Build and Reshare'],
      2, 'Build supports authoring against existing data. Reshare delegates access and Write allows model changes. neither is required for the new report.',
    ],
    [
      'three teams need overlapping report collections from one published app. no team edits reports. the data rows can be identical. where should the publisher choose each team’s report list?',
      ['app audience settings', 'semantic model RLS roles', 'workspace Viewer assignments', 'report page visibility'],
      0, 'audiences define which app content each group sees. RLS changes rows inside a report. check separate grants if a report must also be inaccessible by other routes.',
    ],
    [
      'a regional report passed role preview. before release, which service test could catch both an unintended second role and missing access to allowed rows?',
      ['compare an admin to the regional list', 'preview east and west roles separately', 'compare a reader’s count to the roster', 'match a reader’s IDs against the roster'],
      3, 'use a real Viewer-equivalent account and compare the complete returned set with its authorized roster. extra IDs expose excess access, missing IDs expose gaps. totals can hide both.',
    ],
  ],
} as const;
