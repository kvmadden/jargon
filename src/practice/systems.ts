import type { PracticeCase } from './types';

// Synthetic records, local policies and project exercises. FHIR examples assume R4.
export const systemsCases: PracticeCase[] = [
  // https://hl7.org/fhir/R4/http.html and https://hl7.org/fhir/R4/search.html
  {
    id: 'systems-fhir-versions',
    title: 'count search matches and protect a newer edit',
    topic: 'FHIR search and versioning',
    programIds: [],
    termIds: [],
    concept: 'A logical id identifies a resource within its type on one server. An ETag identifies a version. A search can return matching resources alongside related records fetched with _include.',
    example: 'A team searches for observations with _include=Observation:subject. Both results point to the same patient. The server returns the patient once, so the three rows represent two matching observations.',
    evidence: {
      kind: 'table',
      caption: 'One complete search response at 9 am',
      headers: ['Resource', 'Search mode', 'ETag'],
      rows: [
        ['Observation/a7', 'match', 'W/"3"'],
        ['Observation/b5', 'match', 'W/"1"'],
        ['Patient/p8', 'include', 'W/"9"'],
      ],
    },
    challenges: [
      {
        kind: 'number',
        prompt: 'A second complete search returns 12 entries, including four related patient records. All others are matching observations. How many observations go in the report?',
        hint: 'Subtract the entries marked include.',
        answer: 8, unit: 'observations',
        why: '12 − 4 = 8. Count rows marked match when reporting search results.',
      },
      {
        kind: 'choice',
        prompt: 'Another editor saves version 4 of Observation/a7. The server rejects your update using If-Match W/"3". What should you do?',
        hint: 'Keep the logical id and reconcile the content that changed.',
        choices: [
          { text: 'Create a new observation to preserve both versions', why: 'A new id would duplicate the observation. Continue with a7.' },
          { text: 'Change the header to version 4 and resend the old draft', why: 'The draft lacks the other edit. Read that version before updating.' },
          { text: 'Reread a7, merge edits and retry with its current ETag', why: 'This preserves the other edit and checks for another change before saving.' },
        ],
        correct: 2,
      },
    ],
    takeaway: 'Count matches for reporting. Keep the resource id stable and reconcile version conflicts before saving.',
  },
  // https://hl7.org/fhir/R4/http.html#transaction
  {
    id: 'systems-bundles',
    title: 'decide which changes must succeed together',
    topic: 'FHIR batch and transaction',
    programIds: [],
    termIds: [],
    concept: 'A FHIR batch processes independent requests separately. A transaction commits the whole set together or leaves every change in it unapplied.',
    example: 'Three unrelated test records need updates. A batch response shows two successes and one rejected edit. The team corrects the rejected record and retries that update alone.',
    evidence: {
      kind: 'table',
      caption: 'The server accepted the batch. Each entry has its own result.',
      headers: ['Update', 'Status', 'Outcome'],
      rows: [['A', '200', 'Saved'], ['B', '422', 'Invalid value'], ['C', '200', 'Saved']],
    },
    challenges: [
      {
        kind: 'choice',
        prompt: 'Two new records must reference each other and neither may appear alone. The server supports both bundle types. Which design meets that rule?',
        hint: 'Decide what should remain if one entry fails.',
        choices: [
          { text: 'Send both in one transaction', why: 'The server must accept both changes together or commit neither.' },
          { text: 'Put both entries in one batch', why: 'Sharing a batch still permits partial success. Use a transaction for coupled changes.' },
          { text: 'Send two updates in sequence', why: 'The first could remain saved after the second fails. Group the writes atomically.' },
        ],
        correct: 0,
      },
      {
        kind: 'number',
        prompt: 'A transaction attempts six new records. One entry fails validation and the transaction is rejected. How many new records did this transaction commit?',
        hint: 'The failure applies to the entire transaction.',
        answer: 0, unit: 'records',
        why: 'All six writes were rejected together. Fix the invalid entry and resubmit the complete set.',
      },
    ],
    takeaway: 'Check individual results for a batch. Choose a transaction when partial success would violate the workflow.',
  },
  // https://hl7.org/fhir/R4/terminologies.html and https://hl7.org/fhir/R4/conformance-rules.html
  // https://hl7.org/fhir/R4/profiling.html#slicing
  {
    id: 'systems-profiles',
    title: 'read a profile before rejecting a record',
    topic: 'FHIR terminology and profiles',
    programIds: [],
    termIds: [],
    concept: 'A binding defines allowed terminology. Cardinality sets how many values may appear. Slicing gives named subsets of a repeating field their own rules. The implementation guide defines what Must Support means for each role.',
    example: 'A local Patient profile allows zero or one birth date. Its Must Support rule says the receiver must display a date when supplied. An absent date can pass validation, but a receiver that silently drops a supplied date fails the display test.',
    evidence: {
      kind: 'table',
      caption: 'Rules for this fictional Patient profile',
      headers: ['Field', 'Rule'],
      rows: [
        ['birthDate', '0..1 • display if supplied'],
        ['identifier', 'Open slices by system'],
        ['Clinic identifier slice', '1..1 • clinic system'],
        ['gender', 'Required binding to administrative gender codes'],
      ],
    },
    challenges: [
      {
        kind: 'choice',
        prompt: 'A record has a member identifier and a billing identifier, each from a different external system. Why does the identifier check fail?',
        hint: 'Look at which system determines membership in the required slice.',
        choices: [
          { text: 'Open slicing forbids two external identifiers', why: 'Open slicing allows other identifiers. Check the required clinic slice separately.' },
          { text: 'Neither identifier comes from the clinic system', why: 'The clinic slice needs exactly one matching system. Request that identifier from the source.' },
          { text: 'Every identifier must use the clinic system', why: 'Only the clinic slice requires that system. Other slices may coexist.' },
        ],
        correct: 1,
      },
      {
        kind: 'choice',
        prompt: 'The source supplies a local gender code outside the required value set. What should the interface team do?',
        hint: 'Required binding constrains the code when the field is present.',
        choices: [
          { text: 'Verify a valid mapping or flag the value for review', why: 'Use a supported equivalent only when the mapping preserves meaning. Escalate unresolved values.' },
          { text: 'Send the local code with a display label', why: 'A readable label cannot make an invalid code a member of the value set.' },
          { text: 'Pick the closest code based on spelling', why: 'Spelling can hide semantic differences. Have the mapping reviewed.' },
        ],
        correct: 0,
      },
    ],
    takeaway: 'Test whether the field is needed, which values are valid and what each receiving system must do with them.',
  },
  // https://www.pmi.org/-/media/pmi/documents/public/pdf/learning/thought-leadership/pmi-pulse-of-the-profession-2024-report.pdf
  {
    id: 'systems-delivery',
    title: 'plan a fixed migration and a changing workflow',
    topic: 'PMP project judgment',
    programIds: ['pmp-exam'],
    termIds: ['pmp-hybrid-approach'],
    concept: 'Predictive planning suits stable work with known dependencies. A hybrid approach can preserve fixed milestones while using short feedback cycles for uncertain work.',
    example: 'A migration needs a scheduled validation window. Staff are still trying different queue views. The lead books the window, tests a prototype weekly and checks each proposed change against the migration plan.',
    evidence: {
      kind: 'table',
      caption: 'A fictional portfolio counts each active calendar month once. Dates are inclusive in one year.',
      headers: ['Project', 'Start', 'End'],
      rows: [['Migration', 'January', 'April'], ['Queue redesign', 'March', 'June'], ['Reporting', 'August', 'September']],
    },
    challenges: [
      {
        kind: 'choice',
        prompt: 'A new queue design may change a field used in migration testing. What should the project lead do first?',
        hint: 'Find out which commitments the change would affect before deciding.',
        choices: [
          { text: 'Freeze queue design until the migration release is complete', why: 'A freeze may be unnecessary. Check whether the field actually affects the test.' },
          { text: 'Add the field to the next release and inform the test lead', why: 'The field may break a fixed dependency. Assess its impact before committing.' },
          { text: 'Review the dependency with both leads and test a prototype first', why: 'Use the results to decide whether to update the plan or defer the change through the agreed process.' },
        ],
        correct: 2,
      },
      {
        kind: 'number',
        prompt: 'How many active months does the portfolio record under its local rule?',
        hint: 'Count March and April once each. July has no project.',
        answer: 8, unit: 'months',
        why: 'January through June accounts for six distinct months. August and September add two. This exercise uses a fictional reporting rule.',
      },
    ],
    takeaway: 'Plan dependencies explicitly, test uncertain work early and check overlaps before reporting time.',
  },
  // https://playbook.healthit.gov/playbook/full/ and https://healthit.gov/wp-content/uploads/2026/01/ehr-system-testing-plan.pdf
  {
    id: 'systems-cutover',
    title: 'make a defensible go-live decision',
    topic: 'CPHIMS governance and system selection',
    programIds: ['pmp-exam'],
    termIds: [],
    concept: 'The systems development life cycle (SDLC) connects requirements, selection, configuration, testing, cutover and ongoing support. Governance assigns decision rights at each step.',
    example: 'A clinic makes referral routing a mandatory requirement. Both vendors run the same synthetic referral. Only one routes it to the correct queue. The team records the observed result before comparing optional features.',
    evidence: {
      kind: 'table',
      caption: 'The clinic requires every critical test to pass before cutover.',
      headers: ['Decision or test', 'Owner', 'Status'],
      rows: [
        ['Workflow acceptance', 'Operations lead', 'Passed'],
        ['Interface reconciliation', 'IT lead', '2 records missing'],
        ['Rollback rehearsal', 'IT lead', 'Passed'],
        ['Release decision', 'Steering group', 'Pending'],
      ],
    },
    challenges: [
      {
        kind: 'choice',
        prompt: 'The missing records are part of a critical test. The vendor says the fix is ready. What should the project manager recommend?',
        hint: 'Use the clinic’s release criteria and the named decision owner.',
        choices: [
          { text: 'Have the vendor verify the repair and authorize release after installing it', why: 'The vendor can repair the defect. The steering group owns the release decision.' },
          { text: 'Hold release for an IT retest and a steering group decision', why: 'A documented retest gives the decision owner evidence that the release criterion is met.' },
          { text: 'Proceed with release and use the rehearsed rollback if records go missing', why: 'A rollback plan limits damage. The unresolved critical test still blocks this release.' },
        ],
        correct: 1,
      },
      {
        kind: 'choice',
        prompt: 'For the next purchase, two vendors claim their product handles duplicate referrals. Which evidence best supports selection?',
        hint: 'Keep the inputs and definition of success constant.',
        choices: [
          { text: 'A scored demonstration of the same duplicate case by both vendors', why: 'Record which actions occur and compare them with the agreed workflow.' },
          { text: 'A customer case study chosen by each vendor to document its best result', why: 'Customer examples may use different workflows. Test the clinic’s requirements directly.' },
          { text: 'A count of duplicate prevention features available in each product', why: 'A feature count cannot show whether duplicate referrals reach the right queue.' },
        ],
        correct: 0,
      },
    ],
    takeaway: 'Carry mandatory requirements into acceptance tests and give the release owner the actual results.',
  },
  // https://www.hhs.gov/hipaa/for-professionals/security/laws-regulations/index.html
  // https://csrc.nist.gov/glossary/term/least_privilege
  {
    id: 'systems-access',
    title: 'match access to the assigned task',
    topic: 'Health IT roles and HIPAA safeguards',
    programIds: [],
    termIds: [],
    concept: 'Least privilege limits permissions to the work assigned. HIPAA Security Rule safeguards include administrative measures such as workforce training, physical protections such as facility controls and technical controls such as software access restrictions.',
    example: 'A reviewer checks assigned cases and records a disposition. The reviewer role provides both capabilities. The team verifies that billing exports remain unavailable and schedules an access review.',
    evidence: {
      kind: 'table',
      caption: 'Permissions in a fictional review system',
      headers: ['Role', 'View', 'Change'],
      rows: [['Observer', 'Assigned cases', 'None'], ['Reviewer', 'Assigned cases', 'Disposition'], ['Supervisor', 'All cases', 'Disposition and assignment']],
    },
    challenges: [
      {
        kind: 'choice',
        prompt: 'A temporary auditor only needs to read assigned cases for one week. Which grant fits?',
        hint: 'Check the records, allowed actions and duration.',
        choices: [
          { text: 'Reviewer for one week', why: 'This also lets the auditor change dispositions. Choose a read-only role.' },
          { text: 'Supervisor for one day', why: 'A shorter grant still exposes every case and permits edits.' },
          { text: 'Observer for one week', why: 'This limits the grant to assigned records, read access and the approved period.' },
        ],
        correct: 2,
      },
      {
        kind: 'choice',
        prompt: 'A clinic introduces staff training, a locked equipment room and software that blocks unauthorized exports. Which classification fits that order?',
        hint: 'Identify the workforce process, the physical space and the software rule.',
        choices: [
          { text: 'Physical, administrative, technical', why: 'Training is administrative. The lock controls a physical space.' },
          { text: 'Administrative, physical, technical', why: 'Training guides people, the lock protects equipment and software enforces permissions.' },
          { text: 'Administrative, technical, physical', why: 'Classify the room lock by what it protects. Export restrictions operate in software.' },
        ],
        correct: 1,
      },
    ],
    takeaway: 'Select the smallest role that covers the task, set an end date and test which actions are allowed.',
  },
  // https://learn.microsoft.com/en-us/azure/active-directory/architecture/auth-saml
  // https://openid.net/specs/openid-connect-core-1_0.html
  {
    id: 'systems-sign-in',
    title: 'separate sign-in from permission to act',
    topic: 'Single sign-on, SAML and OIDC',
    programIds: [],
    termIds: [],
    concept: 'Single sign-on (SSO) lets a person use an existing sign-in session across apps. SAML can carry an XML assertion. OpenID Connect (OIDC) supplies an ID token for sign-in. Each app still checks permissions.',
    example: 'A reviewer signs in once and opens both portals. The claims portal recognizes the reviewer but hides the approval button because the assigned role allows viewing only.',
    evidence: {
      kind: 'table',
      caption: 'Two apps trust the same identity provider.',
      headers: ['App', 'Sign-in evidence', 'Role'],
      rows: [['Reports', 'SAML XML assertion', 'Editor'], ['Claims', 'OIDC ID token', 'Viewer']],
    },
    challenges: [
      {
        kind: 'choice',
        prompt: 'The claims portal recognizes the correct user. Where should a manager first check why the user cannot approve a claim?',
        hint: 'The sign-in succeeded. Check the action the user is allowed to perform.',
        choices: [
          { text: 'Review the claims role against approved duties', why: 'Viewer access explains the missing action. Confirm the duty before requesting any change.' },
          { text: 'Request another SSO sign-in', why: 'Repeating a successful sign-in does not expand the viewer role.' },
          { text: 'Copy the reports editor role into claims', why: 'Editing reports and approving claims are separate responsibilities. Verify authorization for each.' },
        ],
        correct: 0,
      },
      {
        kind: 'choice',
        prompt: 'A third app supports OIDC sign-in. Which artifact should its sign-in integration validate to identify the user?',
        hint: 'Choose the identity statement defined by OIDC.',
        choices: [
          { text: 'A SAML assertion', why: 'That format belongs to the SAML integration used by Reports.' },
          { text: 'An access token issued for a reporting API', why: 'That token authorizes API access. Use the identity statement intended for this app.' },
          { text: 'The ID token issued for this app', why: 'A validated OIDC ID token gives the app claims about the authenticated user.' },
        ],
        correct: 2,
      },
    ],
    takeaway: 'Confirm identity through the app’s sign-in protocol, then check the role for the specific action.',
  },
  // https://hl7.org/fhir/us/davinci-pas/en/background.html
  // https://cds-hooks.hl7.org/ and https://hl7.org/fhir/smart-app-launch/
  {
    id: 'systems-authorization',
    title: 'trace a prior authorization through the workflow',
    topic: 'SMART on FHIR, CDS Hooks and Da Vinci',
    programIds: ['payer-pbm'],
    termIds: ['pbm-prior-authorization'],
    concept: 'CDS Hooks lets a clinical system call a service at a workflow event and display guidance cards. SMART on FHIR lets an app launch with authorized data access. The two can work together.',
    example: 'At order signing, a coverage service returns a card explaining that documentation is needed. The user opens a SMART app from the card to complete a questionnaire. The request still awaits submission.',
    evidence: {
      kind: 'flow',
      caption: 'One possible Da Vinci workflow for a medical service',
      steps: ['CRD discovers coverage requirements', 'DTR gathers documentation using templates and rules', 'PAS submits the prior authorization request and supports a response'],
    },
    challenges: [
      {
        kind: 'choice',
        prompt: 'The team needs guidance to appear when a clinician signs an order. Which component handles that event?',
        hint: 'Choose the mechanism triggered by a workflow step.',
        choices: [
          { text: 'A standalone SMART app launch', why: 'A user can open an app independently. Use the order event to trigger guidance automatically.' },
          { text: 'A CDS Hooks order-sign service', why: 'The signing event triggers a service call that can return a guidance card.' },
          { text: 'A PAS prior authorization request', why: 'PAS handles the request exchange. The team first wants guidance while signing.' },
        ],
        correct: 1,
      },
      {
        kind: 'choice',
        prompt: 'The DTR questionnaire is complete. The tracker has no submission or payer response. Which status fits this workflow?',
        hint: 'Document completion, transmission and payer decisions are separate events.',
        choices: [
          { text: 'Documentation complete, submission unconfirmed', why: 'Check the PAS submission record and response before advancing the status.' },
          { text: 'Submitted and pending payer review', why: 'A complete questionnaire alone gives no evidence of transmission. Verify submission first.' },
          { text: 'Approved because all questions were answered', why: 'Approval requires a payer decision. Look for the actual response.' },
        ],
        correct: 0,
      },
    ],
    takeaway: 'Track discovery, documentation, submission and decision separately so a finished form cannot stand in for approval.',
  },
  // https://hl7.org/fhir/R4/provenance.html and https://healthit.gov/tefca/
  // https://isp.healthit.gov/united-states-core-data-interoperability-uscdi
  {
    id: 'systems-provenance',
    title: 'trace the source of a changed result',
    topic: 'Provenance, TEFCA and USCDI',
    programIds: [],
    termIds: [],
    concept: 'USCDI defines standardized health data classes and elements. TEFCA provides a nationwide framework for exchange. FHIR Provenance can identify the activity, agents and source records behind a particular version.',
    example: 'A receiving system shows a different unit after import. The team follows the version’s Provenance record to the conversion service, then compares the original result with the transformed value before deciding whether a correction is needed.',
    evidence: {
      kind: 'table',
      caption: 'A synthetic result passes through two systems.',
      headers: ['Target', 'Activity', 'Agent', 'Source'],
      rows: [['Result A v1', 'Create', 'Lab system', 'Instrument file'], ['Result B v1', 'Convert units', 'Import service', 'Result A v1'], ['Result B v2', 'Edit label', 'Review team', 'Result B v1']],
    },
    challenges: [
      {
        kind: 'choice',
        prompt: 'Which comparison isolates the unit conversion from the later label edit?',
        hint: 'Find the transformation row and compare its input and output.',
        choices: [
          { text: 'Result B v1 against Result B v2', why: 'Both versions follow conversion. This comparison isolates the label edit.' },
          { text: 'Result A v1 against Result B v2', why: 'That spans two activities. Compare each step separately to isolate the conversion.' },
          { text: 'Result A v1 against Result B v1', why: 'These are the source and target of the conversion. Check the values and units together.' },
        ],
        correct: 2,
      },
      {
        kind: 'choice',
        prompt: 'A partner wants to map standardized data elements and separately review the national exchange framework. Which references fit, in that order?',
        hint: 'Distinguish the content of the data from the framework for sharing it.',
        choices: [
          { text: 'TEFCA, then FHIR Provenance', why: 'TEFCA addresses exchange. Provenance traces a record’s history. Start the data map with USCDI.' },
          { text: 'USCDI, then TEFCA', why: 'Map the elements with USCDI and use TEFCA to review exchange arrangements.' },
          { text: 'FHIR Provenance, then USCDI', why: 'Provenance describes how a result came to be. USCDI defines data elements. The framework question belongs with TEFCA.' },
        ],
        correct: 1,
      },
    ],
    takeaway: 'Identify the data element, the exchange framework and the history of the particular record as three separate questions.',
  },
];
