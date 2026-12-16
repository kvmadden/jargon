import type { PracticeCase } from './types';

// Synthetic records and stated local policies. Each question stands alone for missed-question review.
export const transferCases: PracticeCase[] = [
  // https://hl7.org/fhir/R4/search.html
  // https://hl7.org/fhir/R4/observation.html
  // https://hl7.org/fhir/R4/patient.html
  {
    id: 'interop-find-and-fetch',
    title: 'find the right results and bring their subjects along',
    topic: 'FHIR R4 chaining, exact search and _include',
    programIds: [],
    termIds: [],
    concept: 'A chained search tests a property on a referenced record to decide which results qualify. An include asks the server to return related records alongside those results. The string modifier :exact checks the entire value, including case.',
    example: 'Two observations for one patient satisfy a filter. A server that includes the patient once can return three entries for those two matches.',
    evidence: {
      kind: 'table',
      caption: 'Training server · every subject is a Patient with one family name. This server supports all the search options below.',
      headers: ['Observation', 'Subject', 'Family name'],
      rows: [['O1', 'P1', 'Li'], ['O2', 'P1', 'Li'], ['O3', 'P2', 'Lin'], ['O4', 'P3', 'LI'], ['O5', 'P4', 'Li']],
    },
    challenges: [
      {
        kind: 'choice', correct: 2,
        prompt: 'The report needs observations whose patient has the exact family name Li, plus those patient records. Which plan meets both requirements?',
        hint: 'Separate what selects an observation from what adds more entries to the response.',
        choices: [
          { text: 'Search observations with _include=Observation:subject and count every match returned.', why: 'The include can bring the subjects along for all five results. No condition tests the family name.' },
          { text: 'Search Patient with family:exact=Li and return that list of matching patient records.', why: 'The filter identifies the right patients. The requested report also needs their observations.' },
          { text: 'Search Observation with subject:Patient.family:exact=Li and _include=Observation:subject.', why: 'The chain checks the patient’s family name. The include requests the referenced patient records for the matching observations.' },
        ],
      },
      {
        kind: 'number', answer: 3, unit: 'observations',
        prompt: 'How many observation matches survive the exact family-name filter Li? Count observations even if a patient has several.',
        hint: 'Check spelling, length and capitalization before counting observation IDs.',
        why: 'O1, O2 and O5 qualify. Lin adds a letter and LI changes the case. P1 accounts for two separate observations.',
      },
      {
        kind: 'number', answer: 5, unit: 'entries',
        prompt: 'For the exact Li search, the response includes each distinct matching patient once and has no other entries. How many entries appear on the complete page?',
        hint: 'Add the qualifying observations to the number of distinct subjects behind them.',
        why: 'Three observations plus P1 and P4 give five entries. Count only the three matches when reporting observations.',
      },
    ],
    takeaway: 'Specify the records that count, the records you need for context, and the search features the server supports.',
  },
  // https://hl7.org/fhir/R4/bundle.html
  // https://hl7.org/fhir/R4/http.html
  {
    id: 'interop-envelope',
    title: 'accept a message and a document on the same day',
    topic: 'FHIR R4 bundles and CapabilityStatement',
    programIds: [],
    termIds: [],
    concept: 'A document bundle carries a clinical document headed by a Composition. A message bundle carries an event headed by a MessageHeader. The server’s CapabilityStatement describes supported interactions and formats. A sample response checks one path through that contract.',
    example: 'A signed summary can reference its author and observations. Its Composition must still be the first resource in the document bundle.',
    evidence: {
      kind: 'table', caption: 'Four fictional deliveries · check the type and first entry only.',
      headers: ['File', 'Bundle type', 'First resource'],
      rows: [['A', 'document', 'Patient'], ['B', 'message', 'MessageHeader'], ['C', 'message', 'Composition'], ['D', 'document', 'Composition']],
    },
    challenges: [
      {
        kind: 'choice', correct: 1,
        prompt: 'Which files pass the first-entry check and can move on to full validation?',
        hint: 'Test the first resource against the declared bundle type for each file.',
        choices: [
          { text: 'A and B', why: 'A Patient may appear in a document, but A must begin with its Composition.' },
          { text: 'B and D', why: 'B starts with a MessageHeader and D starts with a Composition. Other validation rules still apply to both files.' },
          { text: 'C and D', why: 'The Composition is right for D. C declares a message, so its first resource must be a MessageHeader.' },
        ],
      },
      {
        kind: 'choice', correct: 0,
        prompt: 'The partner says its R4 REST service can return XML and JSON. What would you consult first to check the server’s advertised capabilities?',
        hint: 'Look for a description of the service itself.',
        choices: [
          { text: 'Read the CapabilityStatement at GET [base]/metadata.', why: 'The capabilities interaction describes what the service advertises. A test can then confirm the specific workflow.' },
          { text: 'Read the meta field on the latest document bundle.', why: 'That field describes the individual resource. It cannot establish the formats supported across the service.' },
          { text: 'Inspect one JSON response and infer support for both formats.', why: 'A successful JSON response gives no evidence about the XML path.' },
        ],
      },
    ],
    takeaway: 'Check the bundle’s declared purpose, validate its structure and test the service capabilities your workflow depends on.',
  },
  // https://hl7.org/fhir/R4/profiling.html
  // https://hl7.org/fhir/R4/json.html
  // https://hl7.org/fhir/R4/extensibility.html
  {
    id: 'interop-preserve-meaning',
    title: 'protect meaning when a profile tightens a rule',
    topic: 'FHIR R4 profile constraints, JSON and modifier extensions',
    programIds: [],
    termIds: [],
    concept: 'A profile may narrow what the base standard permits. JSON fields that repeat in the base resource keep their array form. Metadata on a primitive value uses a companion property beginning with an underscore. An unrecognized modifier can change how a record should be interpreted.',
    example: 'A profile requires one name. A sender still writes Patient.name as an array containing one HumanName. The receiving system can read that array even before it knows the profile.',
    evidence: {
      kind: 'table', caption: 'A proposed R4 intake profile · 0..1 means zero or one, and * allows many.',
      headers: ['Patient field', 'Base', 'Proposed'],
      rows: [['name', '0..*', '1..1'], ['birthDate', '0..1', '0..2'], ['active', '0..1', '1..1']],
    },
    challenges: [
      {
        kind: 'choice', correct: 1,
        prompt: 'Which proposal violates the base cardinality?',
        hint: 'A new rule may permit fewer possibilities than the parent allows.',
        choices: [
          { text: 'Require exactly one name.', why: 'One is within the range allowed by 0..*. Preserve the array in JSON.' },
          { text: 'Allow a second birthDate.', why: 'The maximum in the base resource is one. The profile cannot raise it to two.' },
          { text: 'Require the active flag.', why: 'The new minimum of one fits within the original 0..1 range.' },
        ],
      },
      {
        kind: 'choice', correct: 2,
        prompt: 'A sender has a birth date value and an approved extension about that value. Where do they belong in R4 JSON?',
        hint: 'The value is a primitive. Keep it readable by software expecting a date string.',
        choices: [
          { text: 'Put the date and extension in a single object named birthDate.', why: 'For this primitive, an object in the value field would replace the expected date string.' },
          { text: 'Put the date and extension in two entries of a birthDate array.', why: 'The field allows one date. An array mixes the value and its metadata.' },
          { text: 'Put the date in birthDate and its extension in _birthDate.', why: 'This preserves the primitive value and attaches its metadata in the corresponding JSON property.' },
        ],
      },
      {
        kind: 'choice', correct: 0,
        prompt: 'An automated report consumes a field carrying an unfamiliar modifierExtension that could reverse its meaning. No reviewer has established its effect. What should happen?',
        hint: 'Which action prevents an unsupported interpretation from entering the report?',
        choices: [
          { text: 'Hold the item for qualified review of the modifier before counting it.', why: 'R4 permits review before processing. The team can reject the item if it cannot establish a safe interpretation.' },
          { text: 'Strip the modifier after checking the base value against the profile.', why: 'A valid base value can have a different meaning once the modifier is considered.' },
          { text: 'Count the base value now and archive the original for a later review.', why: 'Archiving preserves the input but still lets the unresolved interpretation affect the report.' },
        ],
      },
    ],
    takeaway: 'Validate both structure and meaning before a value contributes to a decision.',
  },
  // https://hl7.org/fhir/R4/provenance.html
  // https://hl7.org/fhir/R4/auditevent.html
  {
    id: 'interop-source-and-access',
    title: 'separate an edit from a later read',
    topic: 'FHIR Provenance and AuditEvent',
    programIds: [],
    termIds: [],
    concept: 'Provenance can link a version to its sources and the people or systems involved in creating it. AuditEvent can record a read, query or change for an access review. A single action may leave multiple audit records.',
    example: 'An import and a correction produce two versions of the same result. A reviewer opening the corrected version can leave an audit trail even when the record stays unchanged.',
    evidence: {
      kind: 'table', caption: 'Synthetic chart history · each row points to an available record.',
      headers: ['Time', 'Record', 'Details'],
      rows: [['08:00', 'Provenance', 'v1 from file A'], ['08:15', 'Provenance', 'v2 corrected by team B'], ['09:00', 'AuditEvent', 'Read R7 logged by app'], ['09:00', 'AuditEvent', 'Read R7 logged by server']],
    },
    challenges: [
      {
        kind: 'choice', correct: 1,
        prompt: 'A supervisor asks which team produced the version visible after the correction. Where would you begin?',
        hint: 'Follow the record linked to the exact version under discussion.',
        choices: [
          { text: 'Trace the source file recorded in Provenance for v1.', why: 'That source helps reconstruct v1. The question concerns responsibility for v2.' },
          { text: 'Check the agents in Provenance for v2.', why: 'The entry for v2 links the correction to team B. Earlier sources can then be followed if needed.' },
          { text: 'Check the reader recorded in AuditEvent at 09:00.', why: 'A reader can view a result without participating in its creation.' },
        ],
      },
      {
        kind: 'number', answer: 1, unit: 'read actions',
        prompt: 'The log contract assigns one unique correlation ID per read action across systems. How many distinct read actions do the audit rows establish?',
        hint: 'Group the entries by the shared action identifier.',
        why: 'The app and server recorded the same R7 action. A reviewer can now check the actor, authorization and outcome without counting the action twice.',
      },
    ],
    takeaway: 'Ask who created this version, who later accessed it, and whether separate logs describe the same action.',
  },
  // https://modelcontextprotocol.io/specification/2025-11-25/basic/transports
  {
    id: 'applied-mcp-transport',
    title: 'find the line that broke the connection',
    topic: 'MCP stdio and Streamable HTTP',
    programIds: ['agentic-era-operator', 'ai-agent-evals'],
    termIds: ['era-tool-use', 'eva-trace'],
    concept: 'Under the November 2025 MCP specification, a local stdio server reserves standard output for protocol messages. It can write diagnostics to standard error. Streamable HTTP carries client messages to one endpoint using POST. A server may also offer a stream through GET.',
    example: 'An inventory lookup completes, yet the client reports a parse error. One progress update printed to the message stream can explain both observations.',
    evidence: {
      kind: 'table', caption: 'A local test run · trace entries are descriptions of the actual lines.',
      headers: ['Line', 'Channel', 'Content'],
      rows: [['1', 'stderr', 'Starting'], ['2', 'stdout', 'Valid MCP reply'], ['3', 'stdout', 'Cache warm'], ['4', 'stdout', 'Valid MCP reply']],
    },
    challenges: [
      {
        kind: 'choice', correct: 2,
        prompt: 'Which change directly addresses this parse error while preserving the diagnostics?',
        hint: 'Follow the stream the client reads as MCP messages.',
        choices: [
          { text: 'Move the startup log on line 1 to a separate file and replay.', why: 'A diagnostic on standard error is permitted. The stray text on the protocol channel would remain.' },
          { text: 'Quote the text on line 3 as JSON and replay the lookup.', why: 'A JSON string can be valid JSON without being an MCP message. The protocol still requires a valid message.' },
          { text: 'Route the line 3 diagnostic to stderr and replay the lookup.', why: 'This keeps the diagnostic visible to the logger and leaves only protocol replies on stdout. Replaying checks the fix.' },
        ],
      },
      {
        kind: 'choice', correct: 0,
        evidence: { kind: 'flow', caption: 'Separate remote test · November 2025 Streamable HTTP', steps: ['POST to the MCP endpoint', 'Valid JSON reply', 'Optional GET at the same endpoint', '405 Method Not Allowed'] },
        prompt: 'The remote test needs only request and response. What conclusion fits the trace?',
        hint: 'Check whether the remote service is required to open an unsolicited event stream.',
        choices: [
          { text: 'POST worked in this test. The endpoint can decline the optional GET stream.', why: 'The specified transport permits a 405 for that optional stream. Test the interactions the workflow actually needs.' },
          { text: 'Every remote request requires a separate long-lived GET before POST.', why: 'A client can send a request by POST and receive a JSON response directly.' },
          { text: 'The GET response shows that the earlier JSON reply was malformed.', why: 'The response describes support for the GET interaction. The POST already returned a valid reply.' },
        ],
      },
    ],
    takeaway: 'Identify the transport, inspect the relevant channel and reproduce the exact exchange after the change.',
  },
  // https://code.claude.com/docs/en/memory
  // https://code.claude.com/docs/en/cli-reference
  // https://platform.claude.com/docs/en/api/messages/create
  {
    id: 'applied-instruction-scope',
    title: 'keep one developer’s settings out of a shared test',
    topic: 'Claude Code instructions and Messages API',
    programIds: ['agentic-era-operator'],
    termIds: ['era-context-window', 'era-delegation-brief', 'era-verification-workflow'],
    concept: 'Claude Code loads project instructions and can also load private project preferences. Its print mode returns a response without opening an interactive session. A separate client that calls the Messages API builds its own request.',
    example: 'A team agrees to run a short test suite. One teammate prefers an extra synthetic example on their machine. Everyone needs the suite instructions. Only the teammate needs the extra preference.',
    evidence: {
      kind: 'table', caption: 'A project already uses a shared CLAUDE.md. The local preferences file is untracked and ignored by Git.',
      headers: ['Location', 'Who uses it'],
      rows: [['CLAUDE.md', 'Everyone in this project'], ['CLAUDE.local.md', 'One developer in this project'], ['User instructions', 'One developer across projects']],
    },
    challenges: [
      {
        kind: 'choice', correct: 1,
        prompt: 'One developer wants local runs of this project to prefer a fictional west-region sample. Which location best fits?',
        hint: 'Two dimensions matter here. Who should inherit it, and in which projects?',
        choices: [
          { text: 'The project’s shared CLAUDE.md', why: 'Checking in the preference would affect the rest of the team.' },
          { text: 'The ignored CLAUDE.local.md in this project', why: 'That location scopes the preference to one checkout. Keep shared test requirements in the project instructions.' },
          { text: 'The developer’s instructions for every project', why: 'That scope includes unrelated projects that may have no regional sample.' },
        ],
      },
      {
        kind: 'choice', correct: 2,
        prompt: 'A scheduled check should print one response without opening an interactive session. Which Claude Code option directly selects that behavior?',
        hint: 'Distinguish how a run starts from what the run is allowed to do.',
        choices: [
          { text: 'A local instruction to be concise', why: 'A style preference changes the requested response. The program can still enter an interactive session.' },
          { text: 'A separate subagent for the check', why: 'Delegation changes who performs work. The calling program still needs a noninteractive mode.' },
          { text: 'The --print option, also written -p', why: 'Print mode returns the response directly. Permissions and the checks used to assess the result are separate decisions.' },
        ],
      },
      {
        kind: 'choice', correct: 0,
        prompt: 'Another application calls the Claude Messages API directly. Its instruction should apply to the whole request. Where should the client put the system prompt?',
        hint: 'The direct API client is responsible for the content of its request.',
        choices: [
          { text: 'In the top-level system field of the request', why: 'The API accepts system instructions there. The conversation carries the user and assistant turns.' },
          { text: 'As a message with the role system in the messages list', why: 'The Messages API uses user and assistant roles in that list. System instructions have a separate field.' },
          { text: 'In a project file on the developer’s laptop only', why: 'A direct request from another application cannot inherit a local project file unless the application deliberately loads it.' },
        ],
      },
    ],
    takeaway: 'Separate shared conventions, local preferences, launch options and the request sent to a model.',
  },
  // https://developers.openai.com/api/docs/guides/evaluation-best-practices
  // https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets
  {
    id: 'applied-holdout',
    title: 'decide whether a rewritten prompt is ready',
    topic: 'AI evaluation, held-out examples and regression',
    programIds: ['ai-agent-evals', 'agentic-era-operator'],
    termIds: ['eva-eval-set', 'eva-experiment', 'eva-regression', 'eva-router-eval', 'era-measurable-delta'],
    concept: 'Set the acceptance rule before opening a held-out set. Compare versions on the same unseen examples and inspect important subgroups. An overall gain can conceal a regression in a small group.',
    example: 'A scheduling assistant correctly routes 92 of 100 requests after a change, up from 89. If all three new errors concern cancellations, the cancellation workflow still needs investigation.',
    evidence: {
      kind: 'table', caption: 'Correctly routed requests · identical examples for both versions. The last two rows are disjoint and held out from tuning.',
      headers: ['Requests', 'Original', 'Revision'],
      rows: [['Tuning set', '60 of 80', '76 of 80'], ['Routine', '72 of 90', '81 of 90'], ['Escalations', '10 of 10', '7 of 10']],
    },
    challenges: [
      {
        kind: 'number', answer: 6, unit: 'percentage points',
        prompt: 'How much did overall accuracy change on the held-out examples? Give the gain in percentage points.',
        hint: 'Exclude tuning examples. Sum correct responses across the two groups before dividing by the total.',
        why: 'The original routed 82 of 100 correctly. The revision routed 88 of 100 correctly. The observed gain is six percentage points.',
      },
      {
        kind: 'choice', correct: 1,
        prompt: 'This team requires an overall improvement and zero new missed escalations on this test. What does the evidence support?',
        hint: 'Both parts of the agreed rule must hold.',
        choices: [
          { text: 'Adopt the change based on the larger routine group’s accuracy gain.', why: 'A large routine group makes its gains influential, but the team also set a separate escalation requirement.' },
          { text: 'Hold the change and add the three misses to regression tests.', why: 'All ten escalations were previously correct. Three now fail, which breaks the rule even with the overall gain.' },
          { text: 'Adopt the change if tuning gains outweigh the three misses.', why: 'The team used those examples to improve the prompt, so they cannot provide an independent estimate of performance.' },
        ],
      },
      {
        kind: 'choice', correct: 2,
        prompt: 'After repeatedly adjusting the prompt against the three misses, how can the team estimate performance on fresh requests?',
        hint: 'A previously unseen example becomes part of development as soon as the team tunes to it.',
        choices: [
          { text: 'Shuffle the same requests and score both versions again in the new order.', why: 'A new order leaves the content familiar to the team that revised the prompt.' },
          { text: 'Compare both versions on a sample drawn only from previous failures.', why: 'That checks the repair but gives little evidence about other requests or regressions.' },
          { text: 'Compare both versions on a fresh set that represents each request type.', why: 'The old failures still test the fix. A separate set restores an independent comparison and makes subgroup results visible.' },
        ],
      },
    ],
    takeaway: 'Report the aggregate change, inspect critical errors and preserve independent evidence for the decision.',
  },

  // https://www.hhs.gov/hipaa/for-professionals/special-topics/de-identification/index.html
  // https://www.law.cornell.edu/cfr/text/45/164.514
  {
    id: 'industry-research-export',
    title: 'review a hub research export',
    topic: 'HIPAA de-identification',
    programIds: ['pharma-channel'], termIds: ['phc-hub-services'],
    concept: 'A covered pharmacy wants to share support hub data for research. Its release plan requires HIPAA Safe Harbor de-identification unless its privacy office approves another route. Review every part of the export, including free text.',
    example: 'A column called “notes” can contain a callback number. A check that only scans column names would miss it. Safe Harbor also requires the covered entity to have no actual knowledge that the remaining information could identify someone.',
    evidence: {
      kind: 'table', caption: 'Fictional preflight review of the outbound file',
      headers: ['Field', 'Proposed export'],
      rows: [
        ['Names and street addresses', 'Removed'],
        ['Service date for each person', 'Month, day and year'],
        ['Disposition', 'Open or closed'],
        ['Notes', 'Some contain personal phone numbers'],
      ],
    },
    challenges: [
      {
        kind: 'choice', correct: 0,
        prompt: 'The pharmacy requires HIPAA Safe Harbor de-identification for this export. What should the analyst do before release?',
        hint: 'Check the precision of individual dates and look for identifiers inside prose.',
        choices: [
          { text: 'Keep service years only, remove phone numbers and complete the Safe Harbor review.', why: 'Dates tied to individuals must lose elements finer than year here. Personal phone numbers also need removal wherever they appear. These fixes address the visible problems and the full review checks for others.' },
          { text: 'Remove all notes, retain full service dates and document why the research needs them.', why: 'Research usefulness does not exempt the service month and day under this method.' },
          { text: 'Code names, retain the notes and send the encrypted file to the research team.', why: 'Secure transport protects the file in transit. The recipient could still see the phone numbers and detailed dates.' },
        ],
      },
      {
        kind: 'choice', correct: 2,
        prompt: 'Researchers need exact dates. If the privacy office considers HIPAA Expert Determination, what evidence should it request?',
        hint: 'This method considers the risk of identification by an anticipated recipient using reasonably available information.',
        choices: [
          { text: 'An analyst’s signed audit confirming no names remain in any field or free-text note.', why: 'Combinations of remaining details can still identify someone. This check cannot establish the required risk assessment.' },
          { text: 'A research partner’s signed data use agreement covering all recipients of the export.', why: 'An agreement can govern a limited data set. On its own it does not establish the risk finding for Expert Determination.' },
          { text: 'A qualified expert’s methods and results documenting a very small identification risk.', why: 'The expert must evaluate the proposed data and recipient context. This review can support a different release design if the expert makes the required finding.' },
        ],
      },
      {
        kind: 'choice', correct: 1,
        prompt: 'The privacy office instead proposes a HIPAA limited data set for research. Which handoff belongs in that plan?',
        hint: 'Consider the status of the remaining data and what the recipient must agree to.',
        choices: [
          { text: 'Keep personal phone numbers and require a confidentiality pledge before providing access.', why: 'Telephone numbers are among the direct identifiers that must be excluded from a limited data set.' },
          { text: 'Exclude direct identifiers, require a data use agreement and protect the remaining data.', why: 'A limited data set can retain dates for this permitted purpose and remains protected. The agreement must limit uses and require appropriate safeguards.' },
          { text: 'Remove direct identifiers and mark the file de-identified once the agreement is signed.', why: 'The limited data set route permits a specific use of protected information. Its agreement alone cannot change that status.' },
        ],
      },
    ],
    takeaway: 'Name the release method, inspect the actual fields and get the required review before sharing.',
  },

  // https://www.fda.gov/regulatory-information/search-fda-guidance-documents/e6r3-good-clinical-practice-gcp
  // https://www.fda.gov/media/169090/download (ICH E6(R3), sections 3.6, 3.9 and 3.13)
  {
    id: 'industry-safety-handoff',
    title: 'find the missing safety handoffs',
    topic: 'Clinical trial oversight',
    programIds: ['pharma-channel'], termIds: [],
    concept: 'A trial sponsor uses a vendor to route possible safety notices to its qualified safety team. The sponsor retains oversight. In this fictional trial, the operating procedure requires immediate escalation of any unique notice without a team acknowledgment at reconciliation.',
    example: 'If two uploads carry the same notice ID and the second is a confirmed resend with no new information, one matched acknowledgment covers that notice. A follow-up containing new information needs its own review.',
    evidence: {
      kind: 'table', caption: 'End of the intake session • confirmed resends carry no new information',
      headers: ['Checkpoint', 'Count'],
      rows: [
        ['Vendor uploads', '12'],
        ['Confirmed resends within those uploads', '2'],
        ['Unique notice IDs acknowledged by the safety team', '8'],
        ['Acknowledged IDs outside this batch', '0'],
      ],
    },
    challenges: [
      {
        kind: 'number', answer: 2, unit: 'unique notices',
        prompt: 'How many unique notices lack acknowledgment?',
        hint: 'Remove confirmed resends once, then compare unique notices with matched acknowledgments.',
        why: 'Twelve uploads represent ten unique notices. Eight have matching acknowledgments, leaving two that require escalation.',
      },
      {
        kind: 'choice', correct: 1,
        prompt: 'The vendor dashboard shows successful uploads. What should the sponsor’s operations lead do now?',
        hint: 'The procedure names a receiving team and a trigger for escalation.',
        choices: [
          { text: 'Close the batch against the upload log and file the vendor’s delivery receipts.', why: 'An upload receipt establishes what the vendor sent. The missing acknowledgments leave receipt by the safety team unresolved.' },
          { text: 'Escalate both IDs now, verify safety-team receipt and document the outcome.', why: 'This gets the exceptions to qualified reviewers and leaves the sponsor evidence of the handoff. Clinical review and any required reporting still need tracking.' },
          { text: 'Have the operations analyst rate seriousness before routing the unmatched notices.', why: 'The trigger here is a missing acknowledgment. Delaying the handoff for an operational judgment risks delaying qualified review.' },
        ],
      },
      {
        kind: 'choice', correct: 0,
        prompt: 'Which control would give the sponsor the strongest ongoing evidence that the vendor process works?',
        hint: 'Look for an independent record at each end and a named owner for exceptions.',
        choices: [
          { text: 'Match intake IDs to safety records, flag overdue reviews and verify owner follow-up.', why: 'The sponsor can trace the work across organizations, detect delays and check whether corrective actions held.' },
          { text: 'Compare monthly upload totals with the previous month and review unusual changes.', why: 'Two similar totals can hide different missing notices or late reviews.' },
          { text: 'Assign all oversight to the vendor and rely on its signed completion reports.', why: 'The agreement assigns activities. The sponsor retains responsibility for appropriate oversight of those activities.' },
        ],
      },
    ],
    takeaway: 'Track transmission, acknowledgment and qualified review separately. Resolve gaps against the study procedure.',
  },

  // https://www.fda.gov/regulatory-information/search-fda-guidance-documents/real-world-data-assessing-electronic-health-records-and-medical-claims-data-support-regulatory
  {
    id: 'industry-claims-history',
    title: 'rebuild a pharmacy claims measure',
    topic: 'Real-world data and evidence',
    programIds: ['pharma-channel'], termIds: ['phc-pharmacy-kpi-review'],
    concept: 'A specialty pharmacy report counts distinct fill keys with a final paid status at the reporting cutoff. In this fictional feed all updates share the original fill key. Remove confirmed duplicate events and use the last status in each ordered history.',
    example: 'A paid event followed by a reversal contributes zero at cutoff. A later successful resubmission under that same key would restore one qualifying fill.',
    evidence: {
      kind: 'table', caption: 'One row per fill key • oldest event first • all events before cutoff',
      headers: ['Fill key', 'Event history'],
      rows: [
        ['A', 'Paid → reversed'],
        ['B', 'Rejected → paid'],
        ['C', 'Paid → duplicate copy of that payment'],
        ['D', 'Paid → reversed → paid'],
      ],
    },
    challenges: [
      {
        kind: 'number', answer: 3, unit: 'fill keys',
        prompt: 'How many distinct fill keys have a final paid status at cutoff?',
        hint: 'Give each key either zero or one after resolving its event history.',
        why: 'A ends reversed. B ends paid, C has one actual payment and D ends paid after resubmission. B, C and D each contribute one.',
      },
      {
        kind: 'choice', correct: 2,
        prompt: 'Which sentence can go into the report using this feed alone?',
        hint: 'Identify exactly what a fill key represents and which behavior the feed actually observes.',
        choices: [
          { text: 'Three distinct people picked up medication during the reporting period.', why: 'Several keys could belong to one person. The feed also lacks direct confirmation of pickup.' },
          { text: 'Three of four fill keys represent completed courses of medication.', why: 'Claims processing cannot establish how the medication was taken or a clinical outcome.' },
          { text: 'Three of four fill keys ended the reporting period with paid status.', why: 'The sentence states the observed unit, denominator and time boundary. It makes no inference about pickup or use.' },
        ],
      },
      {
        kind: 'choice', correct: 0,
        prompt: 'The next study asks whether final paid status predicts pickup. Which validation would most improve the evidence?',
        hint: 'Find an independent source that directly records the event of interest.',
        choices: [
          { text: 'Link paid and unpaid keys to verified pickups over the same approved study window.', why: 'Define a valid match, examine missing links and measure mismatches in both directions. This directly tests the proposed proxy in the intended population.' },
          { text: 'Compare the count with a second dashboard built from the same transaction feed.', why: 'Agreement can check implementation. Both dashboards still lack independent pickup evidence.' },
          { text: 'Repeat the study with ten times as many paid claims from the same pharmacy.', why: 'Extra claims leave the pickup outcome unobserved and exclude the comparison group.' },
        ],
      },
    ],
    takeaway: 'State what the data capture, reconstruct the unit being counted and validate any step from transaction to behavior.',
  },

  // https://www.fda.gov/drugs/risk-evaluation-and-mitigation-strategies-rems/whats-rems
  {
    id: 'industry-launch-gates',
    title: 'clear the right sites for launch',
    topic: 'REMS and limited distribution',
    programIds: ['pharma-channel'], termIds: ['phc-limited-distribution', 'phc-launch-readiness'],
    concept: 'A fictional launch requires two separate site checks. The manufacturer must activate a distribution agreement. The product’s Risk Evaluation and Mitigation Strategy (REMS) also requires current pharmacy certification as an element to assure safe use (ETASU). Requirements vary by product.',
    example: 'A signed network agreement can put a pharmacy on the commercial roster while certification is still pending. For this exercise both checks must be verified for the same location before it enters the launch roster.',
    evidence: {
      kind: 'table', caption: 'Site readiness today • each row represents one location',
      headers: ['Site', 'Distribution agreement', 'REMS certification'],
      rows: [
        ['Alder', 'Active', 'Expired'],
        ['Birch', 'Active', 'Current'],
        ['Cedar', 'Pending', 'Current'],
        ['Elm', 'Active', 'Unverified'],
      ],
    },
    challenges: [
      {
        kind: 'choice', correct: 1,
        prompt: 'Which sites meet both roster conditions today?',
        hint: 'Check each row for both an active agreement and verified current certification.',
        choices: [
          { text: 'Alder, Birch and Elm', why: 'These sites have active commercial agreements. Alder has expired certification and Elm still needs verification.' },
          { text: 'Birch only', why: 'Only Birch has both records in the required state. This result applies to the two roster checks in the exercise.' },
          { text: 'Birch and Cedar', why: 'Both have current certification. Cedar still lacks an active agreement for this launch.' },
        ],
      },
      {
        kind: 'choice', correct: 2,
        prompt: 'Elm sends a screenshot showing its wholesaler account is active. What would resolve the remaining gap?',
        hint: 'Identify which organization can verify the missing condition for this location.',
        choices: [
          { text: 'Verify that the wholesaler lists Elm as active and record the screenshot as certification.', why: 'A commercial account record cannot establish the site’s certification status under this REMS.' },
          { text: 'Confirm common ownership and use a current certificate from the other location.', why: 'This fictional program requires verification for the same location. A shared owner leaves that requirement unresolved.' },
          { text: 'Match Elm’s site ID to its certification in the REMS record and log the result.', why: 'That source addresses the unresolved site condition. A current match would clear the second roster check. Any separate dispensing requirements still apply.' },
        ],
      },
    ],
    takeaway: 'Verify each launch condition against its own authoritative record and keep the decision tied to the correct site.',
  },
];
