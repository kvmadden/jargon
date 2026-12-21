import { chapter, page, type Course, type Reference, type Pair, type Fact } from './reader.ts';
import { published, ref } from './course-sources.ts';
import { trackInfo } from './packs.ts';
const outline: Reference = [trackInfo.CPHQ.link, trackInfo.CPHQ.guide];
const Q = (
  id: string,
  title: string,
  anchor: string,
  facts: Fact[],
  example: string,
  keys: [string, keyof typeof published][],
  context?: Pair,
) =>
  page(id, title, anchor, facts, example, [outline, ...keys.map(([label, id]) => ref(label, id))], context);

export const qualityCourse: Course = {
  outline,
  edition: 'NAHQ · US handbook, 2026',
  focus:
    'Follow a clinic’s effort to shorten a wait without hiding any of it. Start with the clock, then connect each decision to the people and rules behind it.',
  chapters: [
    chapter(
      'from a goal to a measure',
      'Quality leadership and integration · 19 scored items',
      Q(
        'clock pdsa spc',
        'which clock did they use?',
        'A patient waited from 9:00 to 9:30. Staff opened the request at 9:20. Move the start time to see what the report misses.',
        [
          [
            'Operational definition',
            'The precise rule for measuring something. Agree on eligible requests, start, stop, exclusions, source and unit.',
            'Two sites report very different wait times. What measurement rules should you compare first?',
          ],
          [
            'Patient’s clock',
            'From request to pickup, 30 minutes. A 15-minute target is missed.',
            'A patient requested a pickup at 9:00, staff opened it at 9:20 and pickup was at 9:30. Did the patient wait less than 15 minutes?',
          ],
          [
            'Staff clock',
            'From opening to pickup, 10 minutes. The report shows the target was met because it leaves out the first 20 minutes.',
            'A 9:00 request was opened at 9:20 and collected at 9:30. What interval would staff report if they start at opening?',
          ],
        ],
        'Start the clock twenty minutes later. The number improves immediately, but the patient still leaves at 9:30. Compare like definitions before comparing sites.',
        [['IHI · measures', 'measures']],
      ),
      Q(
        'identity nahq hqcc cphq',
        'who awards what?',
        'Keep the association, the certifying body and the credential in separate places.',
        [
          [
            'NAHQ · National Association for Healthcare Quality',
            'The professional association. Its US candidate handbook is the source for this outline.',
            'Which professional association publishes the US candidate handbook? Give its initials and full name.',
          ],
          [
            'HQCC · Healthcare Quality Certification Commission',
            'The certifying arm of NAHQ. It establishes certification policies and standards.',
            'Which part of the association sets certification policies and standards? Give its initials and full name.',
          ],
          [
            'CPHQ · Certified Professional in Healthcare Quality',
            'The credential. The 2026 outline distributes 125 scored items across seven areas. Another 15 items are unscored.',
            'What credential does a successful candidate earn? How many items count toward the US score under the 2026 outline?',
          ],
        ],
        'Picture an organization chart. The association contains a certification function. A person earns the credential. The US exam does not identify which 15 items are unscored.',
        [],
      ),
      Q(
        'framework pdsa hro',
        'the setting, the work and the result',
        'Donabedian’s model sorts quality measures by what they describe. A single project can use all three.',
        [
          [
            'Structure · capacity',
            'Resources, staff and systems. Is a working referral queue available on every shift?',
            'A clinic tracks whether every shift has a working referral queue. Which Donabedian category is that?',
          ],
          [
            'Process · action',
            'What people actually do. What share of requests is reviewed within an hour?',
            'A clinic checks the share of requests reviewed within an hour. Which Donabedian category is that?',
          ],
          [
            'Outcome · result',
            'A change in health or function. Did patients report less pain after care?',
            'Patients report less pain after care. Which Donabedian category does that measure?',
          ],
        ],
        'A trained team is structure. Completing a follow-up call is a process. If patients report less pain, that change in their health is an outcome.',
        [
          ['AHRQ · types of quality measures', 'dono'],
          ['National Academies · six aims', 'chasm'],
          ['IHI · measure types', 'measures'],
        ],
        [
          'a second framework',
          'The six widely used aims from Crossing the Quality Chasm are safe, effective, patient-centered, timely, efficient and equitable. They describe the quality sought. Donabedian helps locate the evidence.',
        ],
      ),
      Q(
        'lead raci roi',
        'who can remove the barrier?',
        'A team keeps meeting its own objectives while the organization misses its strategic goal. Start by checking alignment and decision rights.',
        [
          [
            'Governing body',
            'Oversees quality and safety, sets expectations and asks whether results and resources support priorities.',
            'Who oversees quality and safety across the organization and checks alignment with its priorities?',
          ],
          [
            'Executive sponsor',
            'Provides authority, removes obstacles and secures resources. A process owner sustains the change after the project.',
            'Who can resolve a staffing barrier across departments? Who owns the change after the project ends?',
          ],
          [
            'Improvement team',
            'Bring the people doing and receiving the work into design. A charter names the problem, aim, scope, measures, roles and time frame.',
            'Whose experience belongs on the improvement team? What belongs in the charter?',
          ],
        ],
        'A local team can try a handoff within its authority. A cross-department staffing barrier goes to a sponsor who can resolve it.',
        [['IHI · improving a process', 'ihi']],
      ),
    ),
    chapter(
      'testing a change',
      'Performance and process improvement · 27 scored items',
      Q(
        'method pdsa dmaic lean six-sigma',
        'which method fits?',
        'An aim like “reduce median request-to-pickup time from 30 to 20 minutes in this clinic by June” gives you a population, a target and a date.',
        [
          [
            'Model for Improvement',
            'Ask what you want to achieve, how to recognize improvement and what change might help. Test through Plan, Do, Study, Act (PDSA).',
            'Which method begins with three questions and uses a cycle to try changes on a small scale? Name the four steps.',
          ],
          [
            'Lean',
            'Follow the work from the customer’s perspective. Look for unnecessary transport, waiting, inventory, extra steps, defects and rework.',
            'Which approach follows the work from the customer’s perspective to spot waiting and rework?',
          ],
          [
            'Six Sigma',
            'Reduce variation and defects. DMAIC means Define, Measure, Analyze, Improve, Control. Start with an existing process.',
            'Which approach uses DMAIC to reduce defects in an existing process? Spell out the five steps.',
          ],
        ],
        'To test a new handoff tomorrow, try a small PDSA cycle. To study persistent variation across 50 sites, a structured DMAIC project may be a better fit.',
        [
          ['IHI · improvement model', 'ihi'],
          ['ASQ · DMAIC', 'dmaic'],
          ['Deming Institute · PDSA', 'pdsa'],
        ],
        [
          'the Study step',
          'Make a prediction before testing. Compare what happened with that prediction. Use the learning to adapt, adopt or abandon the change. A test can teach you something even when it fails.',
        ],
      ),
      Q(
        'tools process-map fishbone',
        'map the work or rank the problems?',
        'A clinic has 80 late orders. The first question determines which tool to use.',
        [
          [
            'Flowchart or process map',
            'Trace actual steps, decisions and handoffs. A swimlane shows who owns each step.',
            'You need to see who handles an order at each step. What would you draw?',
          ],
          [
            'Cause-and-effect diagram',
            'A fishbone organizes possible causes. Those branches are hypotheses to verify.',
            'Which diagram groups possible causes of late orders? What still has to be established?',
          ],
          [
            'Pareto chart',
            'Order categories by contribution. Read the bars for counts or cost and the rising line for the cumulative share.',
            'Which chart ranks the sources of delay? What do its bars and rising line represent?',
          ],
        ],
        'Three causes account for 60 of 80 delays. That is 75%. The chart helps prioritize. A rare, serious safety problem can still deserve immediate attention.',
        [
          ['ASQ · quality tools', 'tools'],
          ['IHI · toolkit', 'toolkit'],
        ],
      ),
      Q(
        'balance pdsa pdc',
        'did the fix create another problem?',
        'Choose a small family of measures. The same definition must survive the test.',
        [
          [
            'Outcome measure',
            'Did the result improve? Compare request-to-pickup time using the patient’s clock.',
            'If the aim is a shorter patient wait, which measure tells you whether you achieved it?',
          ],
          [
            'Process measure',
            'Did the team make the intended change? Count eligible requests receiving the new handoff.',
            'What would you count to check whether staff actually used a new handoff?',
          ],
          [
            'Balancing measure',
            'Did another part of the system suffer? Monitor rework or time spent away from another service.',
            'How would you check if a faster handoff shifted work or harm elsewhere?',
          ],
        ],
        'A faster queue with more repeat calls can shift the burden to members. Plot both measures over time and mark when the change began.',
        [['IHI · balancing measures', 'measures']],
      ),
      Q(
        'sustain pdsa dmaic',
        'test, implement, spread',
        'Scale depends on evidence under different conditions. A one-day success can depend on the champion who was present.',
        [
          [
            'Test',
            'Try the change on a small scale with a prediction. Adapt it on another shift.',
            'A change worked once on a quiet morning. What should you try before making it routine?',
          ],
          [
            'Implement',
            'Build a proven change into standard work, ownership, orientation and an ongoing measurement plan.',
            'What makes a successful change routine after special project support ends?',
          ],
          [
            'Spread',
            'Adapt the approach to other units. Identify which elements must stay consistent and which may vary locally.',
            'When other units begin using the change, what should stay fixed and what might vary?',
          ],
        ],
        'A pilot during a quiet morning tells you little about weekends. Test under load and check results after special project support ends.',
        [
          ['IHI · tests of change', 'change'],
          ['IHI · improvement model', 'ihi'],
        ],
      ),
    ),
    chapter(
      'who is included',
      'Population health and care transitions · 11 scored items',
      Q(
        'population sdoh',
        'what does the average hide?',
        'Start with a defined population. Decide who is eligible and who is missing from the data before comparing groups.',
        [
          [
            'SDOH · social determinants of health',
            'Conditions where people live, learn and work can affect health and access. Transportation or language barriers can change who is reached.',
            'What term covers the conditions where people live, learn and work that can affect access to care?',
          ],
          [
            'Stratification',
            'Show rates separately for meaningful groups. Use the same measure definition and show group sizes.',
            'How would you display a reach rate so the overall average doesn’t hide the offline group?',
          ],
          [
            'Risk adjustment',
            'Account for relevant differences in risk for a particular comparison. Check subgroup outcomes too, because adjustment can conceal a disparity.',
            'What technique accounts for different starting risks, and what can it hide?',
          ],
        ],
        'A program reaches 90 of 100 online members and 5 of 25 offline members. Overall reach is 76%. The two rates are 90% and 20%.',
        [['Healthy People 2030 · SDOH', 'sdoh']],
      ),
      Q(
        'prevention sdoh',
        'when is the intervention happening?',
        'Place the intervention relative to the condition you want to prevent. One program may operate at several levels.',
        [
          [
            'Primary · before onset',
            'Reduce the chance of the condition occurring.',
            'Which level of prevention aims to prevent the condition from starting?',
          ],
          [
            'Secondary · identify early',
            'Screen for an existing condition before symptoms bring it to attention.',
            'Which level finds disease before symptoms bring someone in?',
          ],
          [
            'Tertiary · reduce consequences',
            'Limit complications or restore function once the condition is established.',
            'Which level aims to limit complications or restore function after a condition is established?',
          ],
        ],
        'Vaccination, early detection through screening and rehabilitation illustrate three different points in a disease course.',
        [['CDC · prevention', 'prevent']],
      ),
      Q(
        'handoff sbar pdc',
        'the message arrived. did the handoff work?',
        'A transition is a change of setting or responsibility. Identify who should do what next and how the sender will know it happened.',
        [
          [
            'Medication reconciliation',
            'Build an accurate medication list, compare it with current orders, address differences and communicate changes across the transition.',
            'Which process compares an accurate medication list with current orders? What happens to discrepancies?',
          ],
          [
            'SBAR',
            'Situation, Background, Assessment, Recommendation. Start with the immediate issue, add context and say what you need.',
            'How would you organize a handoff using the four parts of SBAR?',
          ],
          [
            'Closed loop',
            'Confirm receipt, ownership and completion. A teach-back asks someone to explain the plan in their own words so the explanation can be improved.',
            'A document reached an inbox. What else would you check to confirm the handoff is complete?',
          ],
        ],
        'A delivery confirmation shows that a document reached an inbox. A named reviewer acknowledging the next task tells you more. Completion still requires a follow-up check.',
        [
          ['AHRQ · medication reconciliation', 'med'],
          ['AHRQ · communication', 'sbar'],
          ['AHRQ · teach-back', 'qr'],
        ],
      ),
    ),

    chapter(
      'how to read the chart',
      'Health data analytics · 26 scored items',
      Q(
        'denominator p-chart u-chart',
        'patients, visits or defects?',
        'There were 100 visits. Eight had an error and two of those had a second error. Count the unit the question actually names.',
        [
          [
            'Proportion of visits affected',
            '8 ÷ 100 = 8%. Each visit contributes at most once to the numerator.',
            'Eight of 100 visits had errors. Two of those had a second error. What percentage of visits were affected?',
          ],
          [
            'Defects per visit',
            '10 ÷ 100 = 0.10. A visit may contribute several defects. This is 10 defects per 100 visits.',
            'Eight of 100 visits had errors. Two of those had a second error. What’s the number of defects per visit?',
          ],
          [
            'Incidence and prevalence',
            'Incidence concerns new cases over time among those at risk. Prevalence concerns all existing cases in the defined population at a point or during a period.',
            'Which measure counts new cases among those at risk? Which includes cases that already existed?',
          ],
        ],
        'Eight people calling twice would generate sixteen calls. Count people for reach and calls for staffing. Keep units in the label.',
        [
          ['CDC · measures of frequency', 'epi'],
          ['IHI · measure definitions', 'measures'],
        ],
      ),
      Q(
        'sample spc',
        'can you trust the data?',
        'A perfectly calculated answer can describe the wrong population. Check the source, definitions, time window, missing records and duplicate units.',
        [
          [
            'Random or stratified',
            'Draw randomly from the eligible population. If small groups matter, sample within each stratum and weight appropriately for a combined estimate.',
            'You need enough records from a small subgroup. What sampling approach helps, and what needs care when combining estimates?',
          ],
          [
            'Systematic or convenience',
            'Every tenth case after a random start can work unless a repeating pattern interferes. Grabbing the nearest records invites selection bias.',
            'What can go wrong when selecting every tenth case? Why might selecting the nearest charts be worse?',
          ],
          [
            'Reliability and validity',
            'Reliability is consistency. Validity asks whether the measure captures what it claims. Agreement beyond chance for categories can be summarized by kappa.',
            'Two reviewers consistently use the wrong start time. Which property is strong and which is weak?',
          ],
        ],
        'Two reviewers agree on every timestamp but both use staff opening time. Their readings are reliable and still miss part of the patient’s wait.',
        [
          ['Agreement beyond chance', 'qka'],
          ['Statistical concepts', 'stats'],
        ],
      ),
      Q(
        'describe sd ci',
        'what happened to the typical wait?',
        'Take five waits of 2, 3, 3, 4 and 38 minutes. Sort first. The last wait tells a different story from the middle one.',
        [
          [
            'Mean, median, mode',
            'Mean = (2 + 3 + 3 + 4 + 38) ÷ 5 = 10. The middle value (median) is 3. The most frequent value (mode) is also 3.',
            'Waits are 2, 3, 3, 4 and 38 minutes. What are the mean, median and mode?',
          ],
          [
            'Spread',
            'Range is 38 − 2 = 36. The interquartile range spans the middle half. Standard deviation (SD) summarizes spread around the mean.',
            'For waits of 2, 3, 3, 4 and 38 minutes, what is the range? Which measure spans the middle half?',
          ],
          [
            'Histogram or scatterplot',
            'A histogram groups one numeric variable into bins. A scatterplot pairs two numbers per observation. Correlation describes association. A regression estimates a relationship under a model.',
            'Which graph shows the distribution of one wait time variable? Which pairs wait with staffing?',
          ],
        ],
        'One extreme delay pulls the mean up. The median barely moves. Report a measure of the long waits as well as the center.',
        [
          ['Penn State · statistics', 'stats'],
          ['ASQ · graphical tools', 'tools'],
        ],
      ),
      Q(
        'interval ci sd t-test',
        'what does the interval cross?',
        'A pilot estimates 3 minutes saved with a 95% confidence interval from 1 to 5 minutes. The minimum useful saving is 4 minutes.',
        [
          [
            'Zero for differences',
            'No difference means zero. This interval excludes zero, yet it includes savings below 4. Evidence for improvement leaves practical value uncertain.',
            'A 95% confidence interval for minutes saved is 1 to 5. What does it say about any improvement? Can you count on the required 4 minutes?',
          ],
          [
            'One for ratios',
            'Equal risks give a risk ratio of 1. A ratio interval from 0.8 to 1.2 is compatible with no difference.',
            'Which value means equal risks? What does a risk ratio interval of 0.8 to 1.2 imply?',
          ],
          [
            'Uncertainty',
            'Standard error describes variability of an estimate. A 95% confidence procedure captures the true parameter in about 95% of repetitions under its assumptions.',
            'What does 95% refer to when you repeat a confidence interval procedure under its assumptions?',
          ],
        ],
        'An interval is a range for an estimate. It does not describe where 95% of individual patient waits fall.',
        [['Penn State · estimation', 'qci']],
      ),
      Q(
        'testing t-test ci',
        'are these the same people twice?',
        'Name the outcome and identify whether observations are paired. Check the assumptions before choosing a test.',
        [
          [
            'Numeric outcome',
            'For two independent groups consider a two-sample t test such as Welch’s. For matched pairs consider a paired t test on within-pair differences.',
            'For average wait times, which t test could compare independent groups? What changes for the same people twice?',
          ],
          [
            'Categorical outcome',
            'For independent counts consider chi-square when expected counts permit. For paired yes/no data consider McNemar’s test. It uses discordant pairs.',
            'Which test might compare independent yes/no counts? Which uses disagreement within matched pairs?',
          ],
          [
            'p-value',
            'Under the null hypothesis and model assumptions, how likely is a result at least as extreme as this one? The p-value alone gives neither effect size nor the probability that the null is true.',
            'What does a p-value assume about the null hypothesis? What probability does it actually report?',
          ],
        ],
        'Thirty people answering twice give thirty pairs. Sixty different people split between two sites give two independent samples if there is no other clustering.',
        [
          ['Penn State · inference', 'stats'],
          ['Penn State · chi-square', 'chi'],
          ['Penn State · paired designs', 'qci'],
          ['Paired binary outcomes', 'qmc'],
        ],
      ),
      Q(
        'variation spc p-chart',
        'a steady process can miss its goal',
        'In a time chart, start on the left and move right. The vertical position tells you the value. Read the center, the limits and the target separately.',
        [
          [
            'Run chart',
            'Plot observations in time order, usually against a median. Runs are consecutive points on one side. Apply the chosen published rules consistently.',
            'Which chart shows observations in time order around a median? What makes a run?',
          ],
          [
            'Control chart',
            'Uses a center line and limits calculated for the process. A point outside a limit or a qualifying nonrandom sequence warrants investigation.',
            'Which chart adds process limits? What signals would you investigate?',
          ],
          [
            'Goal',
            'A target describes what you want. Control limits describe expected variation for a stable process. Common causes call for work on the system. A special signal calls for investigating what changed.',
            'Why could a process meet its control limits over time and still consistently miss its target?',
          ],
        ],
        'A stable average of 30 minutes against a 15-minute goal is predictably poor. Adjusting staffing after every tiny rise can add variation.',
        [
          ['IHI · run chart', 'run'],
          ['NIST · process control', 'spc'],
        ],
      ),
      Q(
        'charts p-chart np-chart c-chart u-chart',
        'count bad orders or count errors?',
        'Two choices narrow the chart. Can a unit have multiple counted defects? Does the number of inspected units or the opportunity for defects change?',
        [
          [
            'p and np · affected units',
            'p charts the proportion affected and can handle changing sample sizes. np charts the number affected for a fixed sample size.',
            'Each order counts at most once. Which chart handles changing sample sizes? Which tracks a count with a fixed sample size?',
          ],
          [
            'c and u · defects',
            'c tracks a count with constant opportunity. u tracks defects per unit when opportunity can vary. Use comparable units.',
            'One order can contain several errors. Which chart tracks their count under constant opportunity? Which handles changing volume?',
          ],
          [
            'Measured values',
            'For individual numeric observations such as waiting minutes, consider an individuals and moving range chart. For rational subgroups, consider charts for the mean and range or standard deviation.',
            'Which chart might fit a series of individual wait times? What changes when you collect rational subgroups?',
          ],
        ],
        'One order can contain three wrong fields. If you count the order once and weekly volume changes, think p. Count all three per order with varying volume and think u.',
        [['NIST · control charts', 'spc']],
      ),
      Q(
        'effect nnt ci',
        'two ways to report the same fall',
        'A comparable risk falls from 10% to 6% over one year. Keep the comparison group and time period attached.',
        [
          [
            'Absolute reduction',
            '10% − 6% = 4 percentage points. Express that as 0.04 in the next formula.',
            'Risk fell from 10% to 6%. What’s the absolute drop in percentage points and as a proportion?',
          ],
          [
            'Relative reduction',
            '4 divided by the starting 10 = 40%. The risk ratio is 6 ÷ 10 = 0.60.',
            'Risk fell from 10% to 6%. What are the relative reduction and the risk ratio?',
          ],
          [
            'Number needed to treat · NNT',
            'For a beneficial causal difference, take one divided by the absolute reduction as a proportion. Round up to a whole person. Here 1 ÷ 0.04 = 25 over one year.',
            'A treatment causes one-year risk to fall from 10% to 6%. How many people need treatment over that year to prevent one event?',
          ],
        ],
        'A fall from 1% to 0.6% also gives a 40% relative reduction. Its absolute reduction is only 0.4 percentage points and the corresponding NNT is 250.',
        [
          ['CDC · measures of risk', 'epi'],
          ['Cochrane · interpreting treatment effects', 'qnnt'],
        ],
      ),
    ),
    chapter(
      'how the system failed',
      'Patient safety · 18 scored items',
      Q(
        'safety fmea rca rpn',
        'before or after the incident?',
        'A referral can get lost between teams. Which direction should the investigation take?',
        [
          [
            'FMEA · failure modes and effects analysis',
            'Look forward. Map where the process could fail, the effects and existing controls. Prioritize prevention.',
            'A new referral system hasn’t launched. Which analysis would map how it could fail?',
          ],
          [
            'RCA · root cause analysis',
            'Look back at an event or near miss. Reconstruct the sequence and the system conditions that enabled it. Assign actions and check whether they worked.',
            'A referral was lost last week. Which analysis would reconstruct what happened? What comes after identifying causes?',
          ],
          [
            'RPN · risk priority number',
            'In a conventional scoring scheme, multiply severity × occurrence × difficulty of detection. Confirm the local scale. A high-severity danger may need action even with a modest product.',
            'Which three factors form a conventional risk priority number? Why can a modest score be misleading?',
          ],
        ],
        'A shared inbox has no backup owner. FMEA can anticipate the gap during design. RCA can uncover the same gap after an actual delay.',
        [
          ['IHI · prospective analysis', 'rpn'],
          ['AHRQ · root cause analysis', 'rca'],
        ],
      ),
      Q(
        'culture just-culture hro',
        'look at behavior before outcome',
        'Two identical errors can have very different consequences. A fair response examines the behavior and the surrounding conditions.',
        [
          [
            'Human error',
            'An unintended slip. Support the person and redesign the conditions that made the slip likely.',
            'A person accidentally clicks a similar-looking name. How should a fair review respond to an unintended slip?',
          ],
          [
            'At-risk behavior',
            'A shortcut whose risk has been underestimated or normalized. Coach and remove incentives for the shortcut.',
            'A team normalizes a shortcut because it underestimates the danger. What kind of behavior is that and how should leaders respond?',
          ],
          [
            'Reckless behavior',
            'Conscious disregard of a substantial unjustifiable risk can warrant accountability under the organization’s fair process.',
            'Which kind of behavior involves conscious disregard of a substantial, unjustifiable risk?',
          ],
        ],
        'A slip caught before harm still reveals a weak safeguard. A severe outcome alone cannot tell you which behavior occurred.',
        [
          ['AHRQ · safety culture', 'culture'],
          ['AHRQ · human factors', 'factors'],
        ],
      ),
      Q(
        'events hro rca',
        'did it reach someone, and was there harm?',
        'Separate a hazardous condition, an intercepted error, an event that reaches a patient without harm and a harmful event. Use the definitions supplied for the reporting system.',
        [
          [
            'Adverse event',
            'Harm associated with care. Harm can occur even when no error has been established.',
            'If care caused harm, must an error be proven before the event can be described as adverse?',
          ],
          [
            'Near miss',
            'An error was intercepted or harm was narrowly avoided. Some systems reserve the term for events that never reached a patient.',
            'An incorrect referral is caught before it reaches the patient. What is the usual term? Why check the local definition?',
          ],
          [
            'Sentinel event',
            'A specific Joint Commission category. Check the event list, scope and harm criteria in force for that year. The local response and external reporting duties are separate decisions.',
            'Which Joint Commission event category requires checking the current list and harm criteria before classifying an incident?',
          ],
        ],
        'An intercepted routing mistake and a delay that caused harm deserve different classifications. Both can reveal the same design problem.',
        [
          ['AHRQ · event terminology', 'near'],
          ['Joint Commission · sentinel events', 'sentinel'],
          ['Joint Commission · changes for 2027', 'sentFAQ'],
        ],
        [
          'date boundary',
          'Joint Commission describes a revised sentinel event list effective in January 2027. Use the version relevant to the question. Check applicable reporting requirements separately.',
        ],
      ),
      Q(
        'reliability hro fishbone',
        'when a reminder is too weak',
        'A high reliability organization (HRO) pays attention to small signs of trouble. It values expertise near the work when an unexpected situation develops.',
        [
          [
            'Notice',
            'Preoccupation with failure and reluctance to simplify. Treat a good outcome after a close call as a chance to learn.',
            'Which two high reliability principles push a team to investigate a near miss even when the outcome was good?',
          ],
          [
            'Respond',
            'Sensitivity to operations, commitment to resilience and deference to expertise. Notice real work and build recovery capacity.',
            'Which principles keep leaders aware of daily work, prepared to recover and willing to listen to frontline expertise?',
          ],
          [
            'Design',
            'A prompt can be dismissed. A constraint can prevent a specific wrong action. Test the constraint for new hazards, workarounds and necessary exceptions.',
            'How is requiring a named queue owner different from sending a reminder? What should you watch for after launch?',
          ],
        ],
        'A reminder to name a backup relies on memory. A queue that requires a named owner changes the available actions. Monitor bypasses after launch.',
        [
          ['AHRQ · high reliability', 'hro'],
          ['AHRQ · design', 'factors'],
        ],
      ),
    ),
    chapter(
      'who is responsible',
      'Quality review and accountability · 16 scored items',
      Q(
        'program ncqa hedis cms cahps hcahps',
        'who owns the measure?',
        'Separate a steward, a set of measures, a patient survey and a payment program.',
        [
          [
            'NCQA · National Committee for Quality Assurance',
            'Stewards HEDIS, the Healthcare Effectiveness Data and Information Set. Follow the measure’s official population and calculation rules for the reporting year.',
            'Which organization stewards HEDIS? What do both names stand for?',
          ],
          [
            'CAHPS · Consumer Assessment of Healthcare Providers and Systems',
            'A family of surveys about experiences of care. The H in HCAHPS identifies the hospital survey.',
            'Which survey family captures care experiences? What does the first H in HCAHPS indicate?',
          ],
          [
            'CMS · Centers for Medicare & Medicaid Services',
            'Runs federal quality reporting and payment programs. The Medicare Star Ratings combine multiple measures under year-specific methods.',
            'Which federal agency runs Medicare quality and payment programs? Why check the rating year?',
          ],
        ],
        'A plan can report a HEDIS result, collect member experience through CAHPS and receive a program rating. Check who specifies each measure and where the result goes.',
        [
          ['NCQA · HEDIS', 'hedis'],
          ['CMS · hospital experience', 'hca'],
          ['CMS · Medicare ratings', 'star'],
        ],
      ),
      Q(
        'coverage pdc hedis',
        'medication in hand or taken?',
        'Proportion of days covered (PDC) uses the days a person has medication available under a defined measure. It does not directly observe swallowing.',
        [
          [
            'One person',
            'Divide covered days by eligible days. Count a covered date once for the included class. Use the specification for overlaps, hospital days, eligibility and exclusions.',
            'How do you calculate PDC for one person? How many times can the same covered date count for a given class?',
          ],
          [
            'A plan',
            'For a threshold measure, first work out each eligible person’s PDC. Then count the share who meet the specified threshold.',
            'How would you calculate a plan’s percentage of people meeting a PDC threshold?',
          ],
          [
            'Watch the version',
            'An 80% threshold appears in several Pharmacy Quality Alliance measures. Read the measure and reporting year before using it.',
            'Before using 80% as an adherence cutoff, which specification details should you verify?',
          ],
        ],
        'Two people have PDCs of 90% and 70%. Their average is 80%. At an 80% cutoff only one of the two meets it. The threshold rate is 50%.',
        [
          ['Pharmacy Quality Alliance · example measure', 'pdc'],
          ['CMS · technical notes', 'star'],
        ],
      ),
      Q(
        'review fppe oppe just-culture',
        'a new privilege or routine monitoring?',
        'The setting here is a hospital using Joint Commission standards. Match the review to the clinical privilege and question.',
        [
          [
            'FPPE · focused professional practice evaluation',
            'A defined evaluation for new privileges, or for a concern about particular performance. Identify what evidence would establish competence.',
            'In a hospital using Joint Commission standards, what review fits a new clinical privilege or a specific performance concern?',
          ],
          [
            'OPPE · ongoing professional practice evaluation',
            'Ongoing information about performance helps inform continuing privilege decisions. A pattern can prompt focused investigation.',
            'Which hospital review uses ongoing performance information to inform continuing privilege decisions?',
          ],
          [
            'Peer review',
            'Follow the authorized review process. Protect confidential information, assess data quality, consider case mix and avoid judging from a single unverified comparison.',
            'Before judging a practitioner by one unfavorable comparison, what should a peer reviewer check and protect?',
          ],
        ],
        'A practitioner with a long service history still needs focused evaluation for a newly requested privilege. Routine performance monitoring serves a different purpose.',
        [
          ['Joint Commission · focused evaluation', 'fppe'],
          ['Joint Commission · ongoing evaluation', 'qoppe'],
        ],
      ),
      Q(
        'payment cms pmpm roi',
        'what does the contract reward?',
        'A rate can describe utilization, cost or quality. Check the unit of payment before identifying the incentive.',
        [
          [
            'Service or episode',
            'Fee for service pays per covered service. A bundled arrangement ties designated services to a defined episode. Check its time window.',
            'How does paying per covered service differ from paying for a defined episode?',
          ],
          [
            'PMPM · per member per month',
            'Divide costs by member-months. Capitation can use a prospective rate per member for defined services. A cost report expressed in PMPM need not imply such a contract.',
            'What does PMPM mean? How do you calculate it, and does it prove a contract is capitated?',
          ],
          [
            'Value-based payment',
            'Quality or cost performance can change payment under the rules of a particular program. Check benchmarks, attribution, exclusions and risk models.',
            'Under which payment approach can quality performance change reimbursement? What program details matter?',
          ],
        ],
        'One hundred members enrolled for a full year contribute 1,200 member-months. At $120,000 total cost the average is $100 PMPM.',
        [['CMS · value programs', 'pay']],
      ),
    ),
    chapter(
      'what a survey can show',
      'Regulatory and accreditation · 8 scored items',
      Q(
        'oversight cms joint-commission tracer',
        'who sets the requirement?',
        'A licensing authority, an accreditor and a payer can ask for similar evidence for different reasons.',
        [
          [
            'Licensure',
            'Government authorization under the applicable jurisdiction. Check the setting and scope.',
            'Which form of authorization comes from government and is limited to a jurisdiction and scope?',
          ],
          [
            'Accreditation',
            'An external organization evaluates compliance with its standards. A contract or participation program may make accreditation consequential.',
            'What do you call an external organization’s evaluation against its own standards?',
          ],
          [
            'Deemed status',
            'For approved programs, CMS may recognize accreditation through an approved organization as showing compliance with specified participation requirements. Scope matters.',
            'When can accreditation demonstrate compliance with specified CMS participation requirements? What is that called?',
          ],
        ],
        'A hospital’s accreditation is evidence within that program’s scope. It does not give every practitioner a license or remove unrelated regulatory obligations.',
        [['CMS · approved accreditation programs', 'deem']],
      ),
      Q(
        'trace tracer joint-commission pdsa',
        'follow one case all the way through',
        'A tracer starts with actual care or a process. Follow the handoffs across services, compare work with policy and verify what people describe.',
        [
          [
            'Evidence',
            'Triangulate records, observation and interviews. A complete policy alone cannot establish reliable practice.',
            'Which three sources of evidence could you cross-check to see whether the referral policy is followed?',
          ],
          [
            'Finding',
            'Compare the evidence with the applicable standard. Check whether the gap is isolated or systemic.',
            'Once you find a gap, what should you compare it with? How do you establish its extent?',
          ],
          [
            'Corrective action',
            'Address immediate exposure. Assign a durable fix, an owner, a deadline and a measure. Verify effectiveness over time.',
            'What should a corrective action plan include, and how will you know it worked?',
          ],
        ],
        'The written policy says every referral has an owner. Follow one through an overnight shift, check the record and ask the receiving team who was accountable.',
        [['Joint Commission · tracers', 'qt']],
      ),
      Q(
        'rights hipaa pso',
        'which rule governs the record?',
        'Use the US setting and the facts given. Separate protected health information, patient safety work product and ordinary source records.',
        [
          [
            'HIPAA · Health Insurance Portability and Accountability Act',
            'Determine the covered entity or business associate, the information involved and the basis for use or disclosure. The minimum necessary rule has exceptions.',
            'What does HIPAA stand for? What facts matter when evaluating a proposed disclosure of health information?',
          ],
          [
            'PSO · patient safety organization',
            'The Patient Safety and Quality Improvement Act provides protections for qualifying patient safety work product under defined conditions.',
            'What does PSO stand for? Which federal law protects qualifying patient safety work product?',
          ],
          [
            'Reporting',
            'Check which authority requires a report and the applicable deadline. An internal learning process can coexist with an external obligation.',
            'A safety review is in progress. What should you check before assuming all reporting duties have been met?',
          ],
        ],
        'Copying an existing clinical record into a safety review does not erase the original record or remove separate reporting duties. Use the governing rule for each record.',
        [
          ['HHS · patient safety framework', 'pso'],
          ['HHS · minimum necessary', 'min'],
        ],
      ),
    ),
  ],
};
