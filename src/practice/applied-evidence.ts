import type { PracticeCase } from './types';

// The contracts, trial procedures, thresholds and results below are fictional.
export const appliedEvidenceCases: PracticeCase[] = [
  // CMS, description of existing distribution flows, pp. 8–10. The two benefit designs are local examples.
  // https://www.cms.gov/files/document/10-25-2018-cms-5528-anprm.pdf#page=8
  {
    id: 'industry-buy-and-bill',
    title: 'follow the product and the claim',
    topic: 'buy-and-bill · medical and pharmacy benefits',
    programIds: ['pharma-channel', 'payer-pbm'],
    termIds: ['phc-specialty-distribution', 'pbm-specialty-pharmacy'],
    concept: 'In buy-and-bill, a clinic buys stock, administers the product and bills for it. A specialty pharmacy can also supply a patient-specific shipment to the clinic. Check the agreement for who supplies the product, who bills for it and how administration is paid.',
    example: 'Under a fictional pharmacy benefit, the specialty pharmacy submits the product claim and ships to the clinic. A clinic searching only its own medical product claims would miss that visit. The clinic still records administration.',
    evidence: {
      kind: 'table', caption: 'One clinic · one product per completed visit. The clinic bills the medical benefit $40 for administration at every visit. Product charges are separate.',
      headers: ['Route', 'Visits', 'Product biller'],
      rows: [['Clinic stock', '5', 'Clinic · $180 each to medical benefit'], ['Pharmacy shipment', '3', 'Specialty pharmacy · pharmacy benefit']],
    },
    challenges: [
      {
        kind: 'choice', correct: 1,
        prompt: 'A pharmacy shipment arrived for a specific person. After the visit, which billing split matches this agreement?',
        hint: 'Follow the product and the administration service separately.',
        choices: [
          { text: 'The clinic bills medical for both the product and administration.', why: 'That fits a clinic stock visit. It would give the clinic a product charge for an item the pharmacy supplied.' },
          { text: 'The pharmacy bills for the product. The clinic bills for administration.', why: 'The pharmacy submits the pharmacy benefit claim. The clinic performed the service and bills the medical benefit for it.' },
          { text: 'The pharmacy bills the pharmacy benefit for the product and the service.', why: 'The pharmacy supplied the item. The agreement assigns the administration charge to the clinic on both routes.' },
        ],
      },
      {
        kind: 'number', answer: 1220, unit: 'USD',
        prompt: 'How much should appear on the clinic’s medical claims for all eight visits, including administration? Enter the total charges before any payment adjustments.',
        hint: 'Count every service once. Add product charges only for clinic stock.',
        why: 'The clinic bills 5 × $180 = $900 for products and 8 × $40 = $320 for services. The $1,220 total excludes the pharmacy’s product claims. Actual payments may differ.',
      },
      {
        kind: 'choice', correct: 0,
        prompt: 'The clinic shows eight service charges and six product charges for these visits. What should the account lead reconcile first?',
        hint: 'Find the visit behind the extra charge before deciding what to correct.',
        choices: [
          { text: 'Match each product charge to the visit and its stock or shipment record.', why: 'Five clinic product charges are expected. A visit-level match can distinguish a duplicate from a supply record assigned to the wrong visit.' },
          { text: 'Remove the latest product charge and confirm the count falls back to five.', why: 'A plausible total can hide an error on a different visit. The posting order gives no evidence about which charge is correct.' },
          { text: 'Match the six product charges against the total quantity purchased this month.', why: 'Purchases can remain in stock across months. A purchase total cannot establish who supplied each completed visit.' },
        ],
      },
    ],
    takeaway: 'Reconcile the product source, the claim and the service at the same visit before interpreting totals.',
  },
  // FDA, Electronic Systems, Electronic Records, and Electronic Signatures in Clinical Investigations,
  // section E, including 21 CFR 11.50 and 11.70. Reapproval is an explicit procedure in this exercise.
  // https://www.fda.gov/media/166215/download#page=23
  {
    id: 'industry-signed-record',
    title: 'which version did the investigator sign?',
    topic: 'controlled electronic records · 21 CFR Part 11',
    programIds: ['pharma-channel'],
    termIds: [],
    concept: 'This trial uses a controlled system for electronic records and signatures. A reviewer needs to see who signed, when, what the signature meant and which record it covers. An audit trail preserves the history of corrections. The trial requires approval of the released version.',
    example: 'A signature meaning “reviewed for completeness” can establish that a check occurred. If the release procedure calls for investigator approval, a reviewer still needs evidence of that separate decision.',
    evidence: {
      kind: 'table', caption: 'Trial release procedure · an investigator must sign the exact version released. Corrections retain their author, time, reason and prior value.',
      headers: ['Time', 'Version', 'Recorded action'],
      rows: [['09:00', '3', 'Investigator signs approval'], ['09:15', '4', 'Coordinator corrects visit date and logs reason'], ['09:30', '4', 'Release requested']],
    },
    challenges: [
      {
        kind: 'choice', correct: 2,
        prompt: 'A coordinator says the correction is minor. Which action follows the release procedure?',
        hint: 'Look up the version attached to the approval.',
        choices: [
          { text: 'Release version 4 with the prior approval and the logged correction.', why: 'The history explains the edit. The investigator’s existing approval covers version 3 only.' },
          { text: 'Release version 3 and send the new date in a separate correction note.', why: 'That exports a superseded date. The release request concerns the corrected version, whose approval is still missing.' },
          { text: 'Hold version 4 for investigator approval and retain version 3.', why: 'This preserves the earlier approval and the correction history while obtaining a decision on the exact record to be released.' },
        ],
      },
      {
        kind: 'choice', correct: 0,
        evidence: {
          kind: 'table', caption: 'Test export · signature is linked to version 4. Required fields include printed name, date, time and meaning.',
          headers: ['Signature field', 'Export'],
          rows: [['Printed name', 'Present'], ['Date and time', 'May 7, 2025 · 10:05 UTC'], ['Signature meaning', 'Blank']],
        },
        prompt: 'The original system still holds the complete signed record. How should the team repair the export?',
        hint: 'Recover what the signer actually attested to.',
        choices: [
          { text: 'Restore the recorded meaning from the signed source and retest the export.', why: 'Comparing the repaired export with the signed record checks that it conveys the signer’s actual decision.' },
          { text: 'Fill in “approved” because the signer holds the investigator role.', why: 'The same person might acknowledge, review or approve a record. A job role cannot establish which action occurred.' },
          { text: 'Use the release request time to show when the investigator approved.', why: 'The export already has a signing time. A request timestamp describes a separate event and cannot supply the missing meaning.' },
        ],
      },
      {
        kind: 'choice', correct: 1,
        prompt: 'The team is testing the link between electronic signatures and records. Which test would expose a signature that follows the latest version automatically?',
        hint: 'Change one copy under controlled conditions and inspect both versions.',
        choices: [
          { text: 'Compare the signer’s displayed name with the authorized staff list.', why: 'This checks the person’s identity or role. It leaves the version link untested.' },
          { text: 'Edit a signed test record and inspect approval status on both versions.', why: 'The original should retain its approval. An unsigned revision inheriting that approval would expose a broken version link.' },
          { text: 'Compare the time on the signed export with the time in the audit log.', why: 'Timestamps can agree even when a system displays a signature on the wrong version.' },
        ],
      },
    ],
    takeaway: 'Keep the signer, meaning and time linked to the precise record reviewed. Preserve a traceable history when the record changes.',
  },
  // FDA, Digital Health Technologies for Remote Data Acquisition in Clinical Investigations,
  // verification and validation, plus updates during an investigation.
  // https://www.fda.gov/media/155022/download#page=15
  // https://www.fda.gov/media/155022/download#page=28
  {
    id: 'industry-digital-validation',
    title: 'can the trial trust a complete device file?',
    topic: 'digital health technology · trial data validation',
    programIds: ['pharma-channel'],
    termIds: [],
    concept: 'Verification checks whether a device meets its technical specifications. Validation asks whether its measurement works for the intended participants, task and setting. Even a complete upload can carry systematic errors.',
    example: 'A motion sensor records at the promised frequency on a bench. The trial uses an algorithm to count steps at home. Comparing the result with independent observations across relevant walking speeds tests a different claim.',
    evidence: {
      kind: 'table', caption: 'Trial pilot · all 50 walks uploaded. A walk passes if its step count is within 5% of an independent reference. The study requires at least 90% passing in each speed group.',
      headers: ['Walking speed', 'Walks', 'Passed'],
      rows: [['Usual', '40', '39'], ['Slow', '10', '7']],
    },
    challenges: [
      {
        kind: 'number', answer: 92, unit: '%',
        prompt: 'What percentage of all walks met the step-count accuracy criterion? Pool the walks for this calculation.',
        hint: 'Add passing walks before dividing by the total. The two groups have different sizes.',
        why: '46 of 50 walks passed, or 92%. Giving the two group percentages equal weight would answer a different question. Upload completeness was 100%.',
      },
      {
        kind: 'choice', correct: 2,
        prompt: 'The vendor points to the overall pass rate. Which recommendation follows the trial’s acceptance rule?',
        hint: 'Check both speed groups against the threshold independently.',
        choices: [
          { text: 'Accept the device because the pooled accuracy rate exceeds 90%.', why: 'Forty usual-speed walks dominate the pooled rate. The agreement requires both groups to clear the threshold.' },
          { text: 'Accept after repeating the upload test for the ten slow walks.', why: 'Those ten records already arrived. A successful transfer cannot resolve a step-count disagreement with the reference.' },
          { text: 'Hold acceptance and investigate the three slow-walk failures.', why: 'Usual speed passes at 39 of 40. Slow speed passes at 7 of 10, below the required 9 of 10. Examine the conditions and the reference comparisons before retesting.' },
        ],
      },
      {
        kind: 'choice', correct: 0,
        prompt: 'The vendor changes the counting algorithm. The trial wants to combine old and new results. What would best test whether the versions are comparable?',
        hint: 'Keep the walks constant so a change in the algorithm is easier to detect.',
        choices: [
          { text: 'Run both versions on the same recorded walks and compare each with the reference by speed.', why: 'Paired comparisons help isolate the software change. Keep version labels and investigate shifts within each group before deciding whether to pool results.' },
          { text: 'Compare average counts before and after the update across different sets of participants.', why: 'Different participants or walking conditions could explain a shift. An unchanged average could also hide opposite shifts by speed.' },
          { text: 'Confirm that both versions transmit every file and use identical step-count field names.', why: 'A stable format and complete delivery can coexist with changes in the algorithm’s estimates.' },
        ],
      },
    ],
    takeaway: 'Check data arrival, agreement with a reference and performance across the intended conditions separately.',
  },
];
