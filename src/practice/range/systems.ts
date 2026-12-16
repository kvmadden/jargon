// All deadlines, budgets, approval policies, site names and scores in these exercises are fictional.
// Method references
// https://csrc.nist.gov/glossary/term/recovery_point_objective
// https://csrc.nist.gov/glossary/term/recovery_time_objective
// https://www.pmi.org/about/what-is-project-management
// https://healthit.gov/wp-content/uploads/2026/01/ehr-system-testing-plan.pdf
// https://www.hhs.gov/hipaa/for-professionals/security/laws-regulations/index.html
// https://csrc.nist.gov/glossary/term/separation_of_duty
// https://openid.net/specs/openid-connect-core-1_0.html
// https://docs.oasis-open.org/security/saml/v2.0/saml-core-2.0-os.pdf
// https://cds-hooks.hl7.org/
// https://hl7.org/fhir/us/davinci-crd/
// https://www.ihi.org/library/model-for-improvement/testing-changes

export const systems = {
  'exam-health-it': [
    [
      'the queue stops at 09:00 and works again at 09:24. the restored data are current through 08:42. targets are RTO 30 minutes and RPO 15 minutes. which did the team meet?',
      ['both targets', 'RTO only', 'RPO only', 'neither target'],
      1, 'the outage lasts 24 minutes. the restored data trail the outage by 18 minutes. getting back online quickly still leaves a gap larger than 15 minutes.',
    ],
    [
      'a scheduling outage begins at 00:07. which is the oldest recovery point that satisfies a 20-minute RPO?',
      ['00:27 the same day', '23:27 the prior day', '00:00 the same day', '23:47 the prior day'],
      3, 'work backward from the outage. seven minutes reach midnight and another thirteen reach 23:47. midnight also passes but is more recent.',
    ],
    [
      'a drill restores every transaction but staff lose two hours of service. the targets are RPO 5 minutes and RTO 45 minutes. which gap remains?',
      ['75 minutes over RTO', '75 minutes over RPO', '115 minutes over RPO', '115 minutes over RTO'],
      0, 'the team recovered all the records. the remaining problem is the 75 minutes beyond the outage allowance.',
    ],
    [
      'a system fails at 13:00. the server responds at 13:12, staff sign in at 13:20 and a test order routes at 13:38. RTO here ends at the first verified order. how far over a 30-minute target is the team?',
      ['18 minutes', '10 minutes', '8 minutes', 'zero minutes'],
      2, 'the agreed service is order routing. that took 38 minutes. server availability and sign-in are earlier milestones.',
    ],
    [
      'after a 40-minute outage, a team reports a 50-minute gap between the last recovered entry and service restoration. assume steady arrivals up to the outage. what pre-outage interval needs reconciliation?',
      ['10 minutes', '40 minutes', '50 minutes', '90 minutes'],
      0, 'the 50 minutes include 40 minutes of downtime. the other 10 precede the outage. work recorded during downtime needs a separate check.',
    ],
    [
      'a service must recover within 25 minutes and restore data no older than 10 minutes at failure. which drill meets both limits? each pair gives downtime then data age, in minutes.',
      ['18 and 11', '27 and 2', '25 and 8', '22 and 10.5'],
      2, 'the 25-minute outage uses the entire allowed downtime, and the recovered data are within the 10-minute loss limit. an early restoration cannot offset stale data.',
    ],
    [
      'an outage starts at 10:00. service resumes at 10:12. the team knows when restoration finished. which extra timestamp lets it assess a five-minute RPO?',
      ['when the last backup job finished', 'when the last recovered file was copied', 'the first successful post-outage order', 'the cutoff for restored transactions'],
      3, 'a restore timestamp describes the recovery job. to evaluate potential data loss, compare the recovered data cutoff with the outage start.',
    ],
    [
      'two services use the same recovery plan. one can tolerate four hours offline but only a minute of lost changes. the other allows ten minutes offline and an hour of lost changes. which service needs the tighter RPO?',
      ['the second, by 230 minutes', 'the first, by 59 minutes', 'the first, by 230 minutes', 'the second, by 59 minutes'],
      1, 'compare one minute of tolerable data loss with 60 minutes. the 230-minute difference belongs to the recovery time objectives.',
    ],
  ],
  'systems-delivery': [
    [
      'users are testing two intake designs that share one file layout. the vendor’s conversion date is fixed. which plan keeps learning possible without tying conversion to the screen choice?',
      ['approve the screens before file testing', 'freeze file and screen designs together', 'lock file milestones and iterate intake', 'pair each prototype with a file revision'],
      2, 'a stable interface gives the conversion team a target. short user tests can continue while the team assesses any proposed change to that interface.',
    ],
    [
      'a two-day mapping task comes first. validation takes five days and training takes three, both starting after mapping. release needs both, plus a one-day check. with separate staff, how many days to finish?',
      ['8', '7', '10', '11'],
      0, 'the parallel work takes the longer of five or three days. add two for mapping and one for the check. summing every task would double count the overlap.',
    ],
    [
      'a portfolio counts a month once if any project was active in it. project A ran January through April, B March through June and C August through September. how many months count?',
      ['6', '7', '10', '8'],
      3, 'January through June gives six distinct months. August and September add two. March and April each count once, and July stays out.',
    ],
    [
      'an interface freeze is tomorrow. a user test today uncovers a new required field. the team has no estimate of the effect on the receiving system. what should precede a change decision?',
      ['reserve a later slot before estimating', 'estimate the work at both ends and in QA', 'approve the field pending vendor review', 'defer the field until after the freeze'],
      1, 'trace what sends, stores and reads the field. the decision owner needs the impact on scope, testing and timing before approving or deferring it.',
    ],
    [
      'two independent tracks must finish before launch. data conversion takes nine days and training seven. training needs three extra days. with no other constraints, what happens to launch?',
      ['it moves three days', 'it moves one day', 'it moves two days', 'it stays on schedule'],
      1, 'training had two days of schedule flexibility. it now takes ten days, one longer than conversion, and controls the finish date.',
    ],
    [
      'a project board shows 95% of referral tickets complete. executives want evidence that the entire path works for one case this week. what should the team bring?',
      ['a successful transmission and its payload', 'passing intake and receiving tests', 'a manually created destination receipt', 'one case ID traced through final receipt'],
      3, 'a complete transaction exercises the handoffs between components. finished tickets can conceal a gap between two otherwise working screens.',
    ],
    [
      'a data extract and staff rehearsal each take two days. the plan puts them in parallel, but both require the same analyst full time. with one analyst, what is the earliest finish?',
      ['four days', 'two days', 'three days', 'six days'],
      0, 'independent tasks can still compete for one person. four analyst-days at one analyst-day per day require four days.',
    ],
    [
      'a queue redesign is expensive to change once built. one referral can go to two teams, but nobody knows whether the design supports that. which prototype tests the structural risk?',
      ['filtering the queue by receiving team', 'showing both teams in the intake form', 'routing and tracking a split referral', 'summarizing referral counts per team'],
      2, 'if split referrals break the design, the team may have to rebuild the queue. test high-impact uncertainty while the design can still change.',
    ],
  ],
  'systems-cutover': [
    [
      'a clinic requires every urgency flag intact. vendor A scores 95 but loses one urgent flag. B scores 87 and passes all mandatory checks. how should they enter the optional-feature ranking?',
      ['rank A alone on total points', 'rank both after deducting for the flag', 'hold both until the next vendor run', 'rank B alone among eligible bids'],
      3, 'a mandatory criterion is a gate. rank optional features only among candidates that clear it. a high average can hide a consequential failure.',
    ],
    [
      'a pilot requires a second person to witness the repair under the exact settings intended for launch. the supplier fixed the defect in build 8. which test qualifies for a launch on build 9?',
      ['supplier pass alone on 9, live settings', 'witnessed pass on 9, live settings', 'witnessed pass on 8, live settings', 'witnessed pass on 9, lab settings'],
      1, 'the clinic needs evidence for the version it will use. replay the failed case, check affected routes and record who witnessed the result.',
    ],
    [
      'at peak load, the clinic permits five chart openings per hundred to exceed two seconds. which acceptance criterion captures the requirement directly?',
      ['at least 95 of 100 within 2 seconds', 'average time below 2 seconds for 100', 'at least 95 of 100 within 2.1 seconds', 'median time below 2 seconds for 100'],
      0, 'a count, timing limit and load condition make the criterion testable. define the test records and timing points before running it.',
    ],
    [
      'a workaround cuts the expected impact of a defect by half. the launch lead can approve workarounds, but only the steering group can accept outstanding exposure. which record lets the project proceed with the defect still open?',
      ['supplier commitment to a repair date', 'launch lead approval of interim routing', 'steering vote to accept the reduced risk', 'steering approval of the repair schedule'],
      2, 'a workaround informs the risk decision. the group holding acceptance authority must weigh it against the remaining exposure.',
    ],
    [
      'both migration totals are 2,000. a reviewer suspects duplicate copies replaced some missing records. which check would identify the specific losses?',
      ['compare counts within each source site', 'compare record IDs across the two files', 'count distinct IDs on the destination', 'list repeated IDs on the destination'],
      1, 'compare the ID sets and multiplicities. a duplicate can offset a missing row in a total. matching IDs still leaves field values to validate.',
    ],
    [
      'critical intake fails at 09:04. repair starts at 09:12. at 09:15 a screen loads, but a test referral still cannot enter the queue. policy requires rollback after more than ten uninterrupted minutes of failed intake. what does the policy call for?',
      ['start the rollback now', 'restart the clock at 09:12', 'restart the clock at 09:15', 'wait for one more failed check'],
      0, 'the defined trigger has been crossed. the release owner should follow the recovery plan and account for work created during the attempt.',
    ],
    [
      'four systems pass their component tests. the concern is that a referral may appear twice after the receiving service reconnects. what test most directly addresses the concern?',
      ['replay the sender’s normal volume test', 'verify a clean reconnect without traffic', 'interrupt active sends and trace receipts', 'count duplicates during steady operation'],
      2, 'the failure could occur at the boundary. send a known set of synthetic records through the interruption and reconcile the resulting work at the receiver.',
    ],
    [
      'two days after cutover, the support desk reports a growing queue of unresolved referrals. what most directly tests whether the backlog reflects a routing failure?',
      ['compare send volume with staffing levels', 'check the time until staff open each case', 'audit a sample of completed referrals', 'compare pending IDs at both endpoints'],
      3, 'follow unresolved records across handoffs. a missing destination suggests a routing loss. an assigned record waiting for action suggests a different bottleneck.',
    ],
  ],
  'systems-access': [
    [
      'a reviewer needs to inspect assigned records and document findings. which permission set lets the reviewer finish without editing the underlying record or reaching other cases?',
      ['assigned charts plus review annotation', 'assigned charts plus report export', 'assigned charts plus order editing', 'unit charts plus review annotation'],
      0, 'the reviewer needs a narrow write capability as well as read access. wider record reach or unrelated editing adds exposure without helping the assignment.',
    ],
    [
      'a team needs one count per clinic at the daily huddle. a validated dashboard already computes the metric. which added access is sufficient with the smallest increase in exposure?',
      ['read access to the clinic encounter table', 'export of deidentified encounter rows', 'read access to the aggregate view', 'editing privileges on the aggregate view'],
      2, 'the requested output already exists. the analyst can complete the assignment without individual records or permission to alter the data.',
    ],
    [
      'a clinic uses a badge reader at the server room. in HIPAA Security Rule terms, what category covers the restriction on entering that room?',
      ['administrative safeguard', 'physical safeguard', 'technical audit control', 'transmission security'],
      1, 'the object being protected is access to the room and equipment. an electronic badge can implement a physical access restriction.',
    ],
    [
      'a clinic adds workforce security training and software that restricts record access by role. which HIPAA safeguard categories apply, in that order?',
      ['physical then technical', 'technical then administrative', 'administrative then physical', 'administrative then technical'],
      3, 'workforce training is administrative. the application’s enforcement of permitted actions is a technical access control.',
    ],
    [
      'a pilot reviewer should see only assigned records. which pair of synthetic cases would catch a role that is either too broad or unusable?',
      ['a successful login and a permitted record', 'two permitted records at different sites', 'a permitted and a restricted record', 'two restricted records at different sites'],
      2, 'test a permitted action and a prohibited action with synthetic records. testing denials alone could make an unusable role appear correct.',
    ],
    [
      'a visitor’s assignment ends Friday. other reviewers still need their role. which action removes the visitor’s authorization on schedule with the narrowest impact?',
      ['deactivate the shared reviewer role', 'expire the visitor’s role assignment', 'defer removal to the next role review', 'end the visitor’s session on Friday'],
      1, 'the assignment is temporary, while the role remains useful. an end date on this person’s grant matches the authorization window.',
    ],
    [
      'a worker moves to intake. the new role lacks export privileges, yet billing exports remain available. what should a manager compare with the new duties?',
      ['permissions in the intake template', 'the latest assignment request', 'the worker’s recent export history', 'direct and inherited permissions'],
      3, 'effective access can come from several grants. compare the full set with current duties and remove obsolete permissions.',
    ],
    [
      'a lead wants to distinguish staff who opened a file from those who could have opened it. which evidence is most useful?',
      ['successful record-level read events', 'historical role assignments', 'application login events', 'user access review reports'],
      0, 'role lists describe who could view a record. activity logs can show actual views when they capture the person, record, event and time.',
    ],
  ],
  'systems-sign-in': [
    [
      'a clinician schedules visits in app A. app B recognizes the same identity through the shared sign-in service, yet limits the clinician to viewing visits. which explanation accounts for the difference?',
      ['federated identity and identical grants', 'independent identities and shared grants', 'federated identity and local grants', 'local identities with separate sign-ins'],
      2, 'single sign-on can establish identity across apps. each app can still make different decisions about the actions available to that person.',
    ],
    [
      'an identity provider sends an XML document containing an authentication statement. which artifact is the app likely reading?',
      ['a SAML assertion', 'an OIDC ID token', 'an OAuth access token', 'an OIDC UserInfo response'],
      0, 'SAML defines XML assertions that can describe authentication. an OpenID Connect ID token represents identity claims in a JSON Web Token.',
    ],
    [
      'a portal uses OpenID Connect. which item is intended to convey claims about the user’s authentication to the client?',
      ['a refresh token', 'an authorization code', 'an API access token', 'an ID token'],
      3, 'the ID token carries claims about the sign-in. an access token is for access to a resource, and a code can be exchanged for tokens.',
    ],
    [
      'a portal recognizes an employee and opens the claim. signing it is unavailable. which comparison most directly tests whether permissions explain the gap?',
      ['the account name against directory entries', 'effective grants against signing rules', 'the session age against expiry settings', 'the title against the training roster'],
      1, 'identity is already established. compare the permission required for this action with the user’s effective role and any case-specific rules.',
    ],
    [
      'a portal accepts OIDC sign-ins from two issuers. the same subject value appears once under each issuer. which key should identify each account within this portal?',
      ['issuer plus subject', 'subject by itself', 'verified email alone', 'display name plus email'],
      0, 'OIDC subject identifiers are scoped to the issuer. the issuer and subject together distinguish the identities. email can change or be reused.',
    ],
    [
      'the directory updates an employee’s email. the portal finds two profiles with similar names. which pair of OIDC values should the same client compare to link a new sign-in to the original account?',
      ['issuer and email', 'subject and name', 'issuer and subject', 'client and email'],
      2, 'the issuer and subject provide the stable identity key in this client. display and contact fields can change without creating a new identity.',
    ],
    [
      'the first portal works. opening the second produces “access unavailable” before its home page appears. which question best separates a sign-in failure from a permissions problem?',
      ['did both portals get the expected roles?', 'did the second portal recognize the user?', 'did the first portal allow that action?', 'did the second portal list a current role?'],
      1, 'first establish whether the second app recognized the identity. then compare the permissions for the requested action. success in the first app settles neither question for the second.',
    ],
    [
      'a sign-in pilot promises one authentication across two portals while keeping different permissions. which acceptance test measures both promises?',
      ['after one login, compare both display names', 'after two logins, test access limits by role', 'after one login, compare both role lists', 'after one login, try allowed and denied actions'],
      3, 'observe one sign-in serving both portals. then exercise allowed and restricted actions in each with test accounts. a shared identity alone cannot demonstrate correct access.',
    ],
  ],
  'systems-authorization': [
    [
      'as a clinician enters an order, the clinic needs to know whether the payer requires authorization at all. where should the Da Vinci workflow begin?',
      ['DTR', 'CRD', 'PAS', 'SMART launch'],
      1, 'CRD discovers coverage requirements. DTR helps collect supporting documentation, and PAS supports exchanging a request and response.',
    ],
    [
      'the payer has specified the documentation needed. the team wants a questionnaire that reuses chart data and asks for missing details. which function fits?',
      ['CRD guidance', 'PAS submission', 'SMART app launch', 'DTR collection'],
      3, 'Documentation Templates and Rules supports structured collection using questionnaires and rules. a completed form still needs the appropriate downstream workflow.',
    ],
    [
      'all supporting records are ready. the clinic wants to exchange the formal request and payer response. which Da Vinci component handles that step?',
      ['DTR', 'SMART', 'PAS', 'CRD'],
      2, 'PAS supports prior authorization request and response exchange. a card can present guidance without sending a request.',
    ],
    [
      'a workflow event should display a short message with a link to a separate data-entry app. which pairing best matches those two jobs?',
      ['CDS Hooks card and SMART launch', 'SMART launch and CDS Hooks card', 'DTR form and PAS submission', 'CRD guidance and PAS submission'],
      0, 'the card offers guidance at the workflow event. a link can launch a SMART app with the authorized context for the next task.',
    ],
    [
      'a clinic completes the forms Monday and sends the request Tuesday. the payer returns an intake receipt without a determination. at Tuesday close, which two counters should include this request?',
      ['submitted and approved', 'documented and unsent', 'submitted and denied', 'submitted and open'],
      3, 'acceptance establishes that the request reached the next stage. pending leaves the decision open. a final disposition requires its own evidence.',
    ],
    [
      'of 80 cases requiring authorization, 72 have completed forms, 60 were submitted and 48 received final decisions. all counts are nested. what fraction of submitted cases still await a decision?',
      ['15%', '20%', '25%', '40%'],
      1, '12 of the 60 submitted cases are waiting. dividing 12 by all 80 would describe the share of the original group instead.',
    ],
    [
      'a patient has two similar requests, A and B, for different service dates. both questionnaires are complete. which evidence justifies moving B to “approved”?',
      ['a favorable determination linked to B', 'a favorable determination linked to A', 'payment on a similar earlier service', 'a successful intake receipt linked to B'],
      0, 'only the matching approval establishes the requested outcome. the other events show progress through earlier steps.',
    ],
    [
      'a payer response reaches the order system before the clinician finishes, but an interface delay can postpone its display. the quality team needs evidence that advice was visible at decision time. which timestamps should it compare per order?',
      ['guidance lookup and order signature', 'card display and payer submission', 'card display and order signature', 'guidance lookup and form completion'],
      2, 'the question is about timing at the point of work. compare display and signature timestamps for the same order and account separately for missing cards.',
    ],
  ],
  'interop-site-pilot': [
    [
      'a rollout has two common designs, a shared queue and separate queues by language. two sites can pilot. which selection best detects problems specific to one design?',
      ['two shared sites with different volumes', 'two split sites with different languages', 'two high-volume sites regardless of design', 'one site per design with similar volume'],
      3, 'vary the condition likely to change the result. matching the sites on convenience could leave a whole routing design untested.',
    ],
    [
      'a pilot runs at two sites for a week. staff compare results from old and new systems. which feature distinguishes a parallel test from a phased rollout?',
      ['both systems process the same cases', 'both sites start on the same date', 'each site runs a different system', 'the new system handles a sample alone'],
      0, 'parallel testing compares outputs while both systems handle the same inputs. choosing a small number of sites describes pilot scope.',
    ],
    [
      'two of twelve clinics switch on Monday. the others stay on the old process until first-week results guide the next decision. no case runs twice. which deployment is this?',
      ['network cutover with staged training', 'parallel operation across the network', 'limited pilot with a review gate', 'shadow testing at two clinics'],
      2, 'limited deployment creates a chance to adjust before expanding. having different sites on different systems alone does not mean each transaction runs twice.',
    ],
    [
      'two schedules disagree during a parallel rollout. which decision gives staff a consistent way to resolve conflicts before accepting new bookings?',
      ['how often to refresh both schedules', 'which record governs and who reconciles', 'which entries receive automatic alerts', 'when to compare totals across systems'],
      1, 'a team needs one agreed source of truth and a way to resolve discrepancies. the latest timestamp alone cannot establish which value is correct.',
    ],
    [
      'a small pilot must route at least 98% correctly at each site. north routes 99 of 100 and south 19 of 20. what does the release rule imply?',
      ['expand on the combined 98.3%', 'expand on equal error counts', 'hold on the south site’s 95%', 'hold until both reach 100%'],
      2, 'the combined 98.3% masks one site below its own gate. south needs investigation and a repeat test under the agreed rule.',
    ],
    [
      'the day pilot passed. a night shift has fewer staff and a different escalation chain. what would most directly reduce uncertainty about round-the-clock rollout?',
      ['sample twice as many day referrals', 'test with the usual overnight roster', 'test nights with extra day staff', 'simulate overnight volume by day'],
      1, 'test the conditions that change. a larger day sample gives more information about the same daytime process.',
    ],
    [
      'shared orders cross clinic boundaries continuously. the old and new systems cannot exchange live orders. which deployment avoids a period of incompatible routing?',
      ['release by clinic over a weekend', 'start with a regional pilot', 'switch as local shifts end', 'coordinate a network-wide cutover'],
      3, 'the shared order constraint rules out a mixed live state. rehearse in a separate environment and define recovery responsibilities before switching.',
    ],
    [
      'the rollout team can support two clinics per wave. six remain. each wave needs three working days and a one-day review before the next wave. how long through the end of the last wave, excluding its review?',
      ['11 working days', '9 working days', '12 working days', '18 working days'],
      0, 'three waves take nine working days. there are two reviews between them. the final review falls outside this question’s time window.',
    ],
  ],
  'interop-access-review': [
    [
      'one worker prepares a request as staff and signs it as manager. policy forbids self-approval. what should the auditor compare to detect this violation across all requests?',
      ['login names on the two actions', 'account owners on each request', 'roles active at each timestamp', 'session ids on each request'],
      1, 'the policy applies to the person behind each action. a second account changes the recorded identity label without adding an independent reviewer.',
    ],
    [
      'a site allows staff to prepare requests and approve a colleague’s requests, but never their own. which design preserves that flexibility?',
      ['exclude all preparers from approval', 'compare the two roles per request', 'require a separate login per action', 'check the two people per request'],
      3, 'the conflict depends on the transaction. check the people on that specific request. a permanent ban would also remove permitted work.',
    ],
    [
      'a local rule forbids anyone from holding purchasing and payment approval roles at the same time, even on unrelated transactions. which check enforces the rule at the earliest opportunity?',
      ['check role pairs at assignment', 'compare people on each invoice', 'split the roles across two logins', 'audit approvals after payment'],
      0, 'the conflict exists as soon as the same person holds both roles. checking only individual purchases would allow a prohibited assignment.',
    ],
    [
      'a temporary exception started Tuesday at 15:00 with a recorded reason. policy requires a different person to assess that use within 24 hours. which follow-up satisfies the rule?',
      ['requester assessment Tuesday at 18:00', 'peer assessment Wednesday at 15:15', 'peer assessment Wednesday at 14:30', 'requester assessment Wednesday at 09:00'],
      2, 'a reason explains why the user acted. a separate timely review shows that another person evaluated that specific use.',
    ],
    [
      'nine of 15 temporary grants expired automatically and four were manually disabled. the remaining grants still work. all assignments ended yesterday. what fraction of the original grants need removal?',
      ['2 of 15', '2 of 6', '6 of 15', '4 of 15'],
      0, 'all 15 grants were due to end. thirteen are already inactive. using only the six that did not expire automatically answers a narrower question.',
    ],
    [
      'exception logs show 28 events across 23 accounts. three staff used two accounts each. all other accounts have separate owners. how many people used the exception?',
      ['28', '23', '20', '17'],
      2, 'count people, then reconcile their accounts. each of three people contributes one extra login identity. 23 − 3 gives 20 people, regardless of repeat visits.',
    ],
    [
      'a request needs a preparer, a separate approver and a reviewer independent of both. the reviewer may also file the result. what is the minimum headcount for all four tasks?',
      ['one', 'two', 'four', 'three'],
      3, 'preparation and approval require two people. independent review adds a third person who performed neither earlier action.',
    ],
    [
      'a manager certifies that every current employee has an appropriate role. an auditor asks whether access held by former staff persists. where should the auditor start?',
      ['current staff versus their assigned roles', 'active accounts versus employment status', 'departure notices versus exit interviews', 'disabled accounts versus closure tickets'],
      1, 'starting from current employees excludes the people of interest. start from active accounts and verify each owner’s current authorization, including any valid nonemployee arrangements.',
    ],
  ],
  'interop-decision-clock': [
    [
      'a fictional service counts six continuous hours from payer receipt to final decision. a request is created at 08:00, sent at 09:10 and received at 09:25. when is it due?',
      ['14:00', '15:10', '15:25', '16:25'],
      2, 'start at the event named in the rule. six hours after 09:25 is 15:25. creation and transmission are earlier events.',
    ],
    [
      'a local 12-hour clock runs from receipt without pauses. a case arrives at 19:40 Monday. an interim reply comes at 23:00. when is the final decision due?',
      ['07:40 Tuesday', '11:00 Tuesday', '19:40 Tuesday', '07:40 Wednesday'],
      0, 'the clock crosses midnight and keeps running through the interim reply. adding twelve hours to the reply would restart the clock.',
    ],
    [
      'the service counts a decision at the exact deadline as timely. a request arrives at 10:16 with a four-hour limit. the decision is recorded at 14:16 and communicated at 14:22. the rule measures recording. how late is it?',
      ['6 minutes', 'zero minutes', '16 minutes', '22 minutes'],
      1, 'the final decision was recorded at the inclusive deadline. communication followed six minutes later and would need its own measure.',
    ],
    [
      'one local queue counts only 09:00–17:00 Monday through Friday. a case arrives Friday at 15:30. no holiday intervenes. when do four working hours elapse?',
      ['Friday 19:30', 'Monday 10:30', 'Monday 13:00', 'Monday 11:30'],
      3, 'Friday contributes 90 minutes. the remaining 150 minutes start Monday at 09:00. continuous time would give a different result.',
    ],
    [
      'at noon, three unresolved requests have 20, 35 and 50 minutes left. each review takes 15 minutes and one reviewer works continuously. how much spare time remains before the last deadline if the earliest due goes first?',
      ['15 minutes', '10 minutes', 'zero minutes', '5 minutes'],
      3, 'the reviews finish at 12:15, 12:30 and 12:45. each beats its deadline by five minutes. adding those margins would count the same spare capacity repeatedly.',
    ],
    [
      'a pilot pauses its ten-hour clock only while waiting for requested records. receipt is 07:00, the pause lasts from 11:00 to 13:30 and the final decision comes at 19:00. how much counted time elapsed?',
      ['12 hours', '9 hours 30 minutes', '10 hours 30 minutes', '7 hours 30 minutes'],
      1, 'twelve wall-clock hours passed. subtract the two and a half hours the local rule excludes. a pending status by itself would not establish a pause.',
    ],
    [
      'a dashboard counts cases due today. of 45 due, 32 were decided on time, eight late and five are still open after cutoff. what is the on-time rate, rounded to one decimal place?',
      ['71.1%', '80.0%', '82.2%', '88.9%'],
      0, '32 ÷ 45 is 71.1%. restricting the denominator to the 40 closed cases would erase five missed deadlines and raise the displayed rate to 80%.',
    ],
    [
      'two units each allow eight hours from receipt. a corrected receipt timestamp moves one case from 08:30 back to 07:45. the final decision stays at 16:00. how should its status change?',
      ['from 30 minutes late to 15 minutes early', 'from 30 minutes early to 45 minutes late', 'from 30 minutes early to 15 minutes late', 'from 15 minutes early to 30 minutes late'],
      2, 'the original deadline was 16:30. the corrected deadline is 15:45. moving receipt 45 minutes earlier consumes the original 30-minute cushion and adds a 15-minute delay.',
    ],
  ],
  delivery: [
    [
      'at 12:10 the noon translation has not arrived. a reserve translator can start as soon as funding clears and needs four hours, followed by 30 minutes of review before the 5 p.m. rehearsal. the vendor promises an update at 1. which decision protects the rehearsal?',
      ['release reserve funds at the 1 p.m. update', 'request a vendor checkpoint at 12:45', 'start reserve work at 1 and review at 5', 'release funds for immediate work at 12:20'],
      3, 'work backward from 5 p.m. reserve translation must finish by 4:30 for review, so starting at 12:20 leaves ten minutes. waiting for the vendor update loses the recovery window.',
    ],
    [
      'a sender reports 120 records delivered. the receiving queue shows 117 unique records and three duplicate entries. which check best resolves the discrepancy?',
      ['compare the two file-level record totals', 'reconcile stable record IDs at both ends', 'compare sender and receiver time windows', 'count duplicate payloads on arrival'],
      1, 'a duplicate can hide a missing record. reconcile stable IDs at both ends and trace unmatched items before accepting the handoff.',
    ],
    [
      'the vendor finishes configuration Monday. integration testing takes two full days starting Tuesday, and sign-off takes one full day after testing. which is the earliest end-of-day handoff?',
      ['Thursday', 'Wednesday', 'Friday', 'Tuesday'],
      0, 'testing uses Tuesday and Wednesday. the reviewer needs Thursday. a finish date for the upstream task cannot stand in for the downstream handoff.',
    ],
    [
      'a project lists “operations” as owner of an overdue reconciliation. three supervisors each assumed another was responsible. which change makes the next handoff verifiable?',
      ['name a lead to confirm dispatch by noon', 'assign receipt checks to the whole group', 'name a lead to verify receipt by noon', 'schedule a rotating daily dispatch report'],
      2, 'a named lead owns delivery. the receiving team needs an observable check and an agreed due time so a missed transfer becomes visible.',
    ],
    [
      'ten test routes have equal standing in the signed release agreement. nine pass, accounting for 99.8% of volume. the last route still misdirects a case. the threshold is 100% of routes. which recommendation follows the agreement?',
      ['accept using the rounded traffic rate', 'hold for a successful retest of the tenth', 'accept once the supplier commits to a fix', 'hold for one more run of the top nine'],
      1, 'route frequency does not change the agreed gate. resolve the remaining defect, retest and have the receiver confirm what reached the correct destination.',
    ],
    [
      'a planner records “the vendor may miss its date.” the date passes without delivery. what changed in the project record?',
      ['a dependency became a milestone', 'an issue became a future risk', 'an assumption became a dependency', 'a risk materialized as an issue'],
      3, 'the event has occurred. the team now needs an owner, an assessment of downstream impact and a recovery action alongside any remaining future risks.',
    ],
    [
      'one delayed export supports reports and callbacks. only the reporting team has a validated substitute. which escalation reflects the remaining impact?',
      ['suspend both teams until recovery', 'authorize the substitute for both teams', 'seek a fallback for callbacks only', 'seek separate substitutes for each team'],
      2, 'a workaround changes the impact only where it has been validated. identify the team still blocked and the action required to unblock it.',
    ],
    [
      'a supplier delivers 48 of 50 files on time. two of the 48 fail the receiving check. the other two arrive late and pass. what share met both the deadline and acceptance rule?',
      ['92%', '96%', '94%', '100%'],
      0, '46 files met both conditions. use all 50 due as the denominator. the two acceptable late arrivals cannot repair the original on-time count.',
    ],
  ],
  decision: [
    [
      'a sponsor can fund one extra test week. the only open question is whether referrals reach the right team when the on-call roster takes over. which proposal gives the sponsor the most direct launch evidence?',
      ['trace test referrals to the outbound queue', 'measure completion of night staff training', 'match receipt to assignment at changeover', 'audit the night roster against routing rules'],
      2, 'match each referral’s actual recipient with the expected on-call team just before and after handoff. a roster check or outbound log alone cannot verify who received it.',
    ],
    [
      'a pilot costs $1,200 per month and returns $30 per additional pickup after variable costs. the team projects 35 extra pickups. how far is the estimate from break-even?',
      ['five pickups short', 'five pickups above', 'ten pickups short', 'fifteen pickups above'],
      0, 'break-even is 1,200 ÷ 30 = 40 pickups. the forecast misses by five, or $150. ask what evidence could close that gap.',
    ],
    [
      'a pilot site improves from 60% to 72%. a comparison site rises from 61% to 70%. what descriptive result belongs in a cautious recommendation?',
      ['a 12-point advantage in change', 'a two-point advantage in change', 'a nine-point advantage in change', 'a three-point advantage in change'],
      3, 'the pilot gained 12 points and the comparison gained nine. the difference in changes is three points. alternative explanations still need consideration.',
    ],
    [
      'a sponsor requires evidence of at least $8 average savings per case. the estimate is $11 and the 95% interval is $4 to $18. which reading fits?',
      ['savings meet the threshold with confidence', 'savings are positive, $8 remains uncertain', 'the interval includes a possible average loss', 'all individual cases save between $4 and $18'],
      1, 'the interval excludes zero but includes average savings below $8. an interval for an average also cannot guarantee an individual result.',
    ],
    [
      'a pilot doubled callbacks. the board wants fewer requests left open at the deadline, despite changes in volume. which rate best measures success?',
      ['calls attempted per 100 requests', 'repeat calls per 100 first calls', 'requests still open per 100 due', 'closures per 100 completed calls'],
      2, 'the board’s goal concerns what remains unresolved. callback volume describes effort. use the same eligible population and cutoff before and after.',
    ],
    [
      'a handoff failed at two sites. the repair is now available. the sponsor wants to reconsider expansion Friday only if the original failure cannot be reproduced in either site’s release test. which evidence should trigger that meeting?',
      ['signed installation logs from both sites', 'supplier replay of both failures in the lab', 'combined test pass rate above 95%', 'successful local retests of both failures'],
      3, 'a date and observable threshold tell the sponsor when another decision is possible. name the person responsible for bringing the results.',
    ],
    [
      'monthly benefit is estimated at $3,000 and recurring cost at $2,400. launch requires $4,800 upfront. assuming steady cash flows and no discounting, when does the project recover the launch cost?',
      ['eight months', 'two months', 'six months', 'ten months'],
      0, 'monthly net benefit is $600. the initial $4,800 takes eight months to recover. using gross benefit would ignore ongoing costs.',
    ],
    [
      'overall wait fell five minutes. urban wait fell seven minutes and wait at the only rural site rose eight. expansion requires improvement in both settings. which response follows the rule?',
      ['expand using the pooled improvement', 'hold and retest the rural workflow', 'hold until every urban site improves', 'expand with a rural follow-up audit'],
      1, 'the average can improve while a subgroup worsens. show both results, identify the rural bottleneck and specify the evidence needed to reconsider.',
    ],
  ],
} as const;
