import { dueDay, localDay, type Round } from '../recall';
import type { Track } from './packs';
import type { Mark } from './saves';
import { courses, studyTracks } from './catalog';

// Three separate prompts per chapter, using a new context. The key at the
// start of a prompt locates the page that teaches the explanation.
type Card = readonly [page: string, prompt: string, explanation: string];
type Trio = readonly [Card, Card, Card];
export const questions: Record<Track, Record<string, Trio>> = {
  AIGP: {
    label: [
      [
        'the-numbers',
        'An auditor wants the rules for how a whole company governs its AI. Which document would you hand over, and why?',
        'ISO/IEC 42001 sets requirements for the management system. The risk guide, 23894, helps you handle risks. It cannot replace an audit standard.',
      ],
      [
        'label',
        'Read ISO/IEC 22989:2022 aloud. Name both organizations. What do the slash and the last four digits tell you?',
        'ISO is the International Organization for Standardization. IEC is the International Electrotechnical Commission. They published this together. The document is 22989, and the edition is from 2022.',
      ],
      [
        'the-numbers',
        'A city is mapping how a new housing algorithm affects families. A second team needs a definition of “AI system.” Which number goes to which team?',
        '42005 for the impact on families. 22989 for shared concepts and terms. Both are ISO/IEC standards.',
      ],
    ],
    'privacy-owner': [
      [
        'privacy-owner',
        'A clinic chooses the purpose of a prediction. A vendor only computes it on documented instructions. Who is the controller for this work?',
        'The clinic decides the purpose and essential means. The vendor acts as processor for this task. Check its role again if it reuses the data.',
      ],
      [
        'lawful-basis',
        'Which two GDPR articles would you check first for a lawful basis and a separate condition for using health data?',
        'Article 6 for the legal basis and Article 9 for the special category condition. One alone does not settle both questions.',
      ],
      [
        'credit-courts',
        'Which credit case asked whether a score effectively made the decision? Which addressed the explanation someone could understand?',
        'SCHUFA concerned the determining role of the score. Dun & Bradstreet Austria concerned an intelligible explanation of the decision process.',
      ],
    ],
    classify: [
      [
        'classify',
        'Before asking if an EU use is high risk, which earlier screening question matters? Name its article.',
        'Check Article 5 for a prohibited practice. Article 6 deals with high risk, which is a different inquiry.',
      ],
      [
        'operator',
        'One company develops a system and sells it under its own name. An employer uses it as instructed. What are their usual EU AI Act roles?',
        'The first is the provider. The employer using the system under its authority is the deployer. A changed purpose can alter that analysis.',
      ],
      [
        'assessments',
        'A review team is assessing effects on fundamental rights. Give the abbreviation and contrast it with a privacy impact review.',
        'FRIA means fundamental rights impact assessment. A DPIA is a data protection impact assessment. Check each scope independently.',
      ],
    ],
    korea: [
      [
        'hiring',
        'A hiring screen penalizes a candidate using assistive technology. Which US disability law should the team investigate first?',
        'The Americans with Disabilities Act (ADA). Examine accessibility and whether the interface measures something unrelated to the work. The ADEA concerns age.',
      ],
      [
        'health-data',
        'A company says every wellness app falls under HIPAA because it contains health information. What is missing?',
        'Start with the entity and its role. Ask whether it is a covered entity or handles the information on behalf of one as a business associate.',
      ],
      [
        'decisions',
        'A company advertises legal expertise from an AI product without adequate evidence. Which US agency and case illustrate the issue?',
        'The Federal Trade Commission’s DoNotPay action concerned unsupported claims. This is a consumer protection issue.',
      ],
    ],
    model: [
      [
        'learning',
        'A team groups stores by purchasing patterns with no target labels. What kind of learning is that?',
        'Unsupervised learning. In supervised learning, the examples include target labels.',
      ],
      [
        'retrieval',
        'A chatbot searches the current handbook before writing an answer. What is this called? Did the search itself retrain the model?',
        'Retrieval-augmented generation (RAG). Search supplies context at use time. It does not by itself update model weights.',
      ],
      [
        'explain',
        'A company publishes where AI is used. Has it explained the reason for a particular rejection?',
        'It has improved transparency about use. Explaining a particular outcome requires additional information about how it was reached.',
      ],
    ],
    before: [
      [
        'measure',
        'Of 50 flagged invoices, 40 had errors. Reviewers found another 14 errors outside the flagged group. What share of flags were right? Name it.',
        'Precision is 40 ÷ 50 = 80%. The denominator is the flags. The 14 misses count toward recall. They never entered the flagged group.',
      ],
      [
        'measure',
        'A screening system catches 48 cases and misses 12. It also raises 32 false alarms. What fraction of actual cases did it find?',
        'Recall is 48 ÷ (48 + 12) = 80%. Precision would use all 80 alerts and equal 60%.',
      ],
      [
        'split',
        'Analysts keep adjusting a model after seeing results on its final test set. What evidence is now missing?',
        'An independent final evaluation. Treat the repeatedly consulted set as development evidence and use a fresh, untouched test set.',
      ],
    ],
    roles: [
      [
        'buy',
        'A vendor offers its corporate AI management certificate as proof of performance on your population. What evidence is still missing?',
        'Ask for validation on the intended use and population, including important subgroups. A management certificate cannot supply those results.',
      ],
      [
        'drift',
        'An input distribution is stable. The same input values now lead to different real outcomes. What kind of drift should you investigate?',
        'Concept drift. The relationship between inputs and the outcome has changed. Watching only how often each input appears can miss it.',
      ],
      [
        'retire',
        'An automated workflow is causing harm right now. What comes before a complete investigation?',
        'Contain the harm using the agreed pause, fallback or rollback process. Preserve evidence and involve the responsible owners.',
      ],
    ],
  },
  CSPO: {
    'the-call': [
      [
        'the-call',
        'An executive wants a new screen. Who is accountable for maximizing the value of the work, and who sizes it?',
        'The Product Owner is accountable for value. The Developers doing the work are responsible for sizing it.',
      ],
      [
        'commitment',
        'What commitment goes with each of the Product Backlog, Sprint Backlog and Increment?',
        'Product Goal, Sprint Goal and Definition of Done, respectively. The commitments help people inspect the work.',
      ],
      [
        'commitment',
        'A feature meets one customer’s acceptance criteria and fails the shared quality standard. Can it count as a finished Increment?',
        'No. It must meet the Definition of Done. A feature’s acceptance criteria do not replace that shared quality commitment.',
      ],
    ],
    events: [
      [
        'events',
        'Which Scrum event helps Developers adjust their plan for the next day in pursuit of the Sprint Goal?',
        'The Daily Scrum. It focuses on progress toward the goal and adaptation of the plan.',
      ],
      [
        'events',
        'You want to hear how buyers experienced the result. You also want the team to improve how it works. Which event fits each?',
        'Sprint Review for the result and what to do next with stakeholders. Sprint Retrospective for improvements in how the team works.',
      ],
      [
        'empirical',
        'List the three pillars that let a Scrum Team learn from actual work.',
        'Transparency, inspection and adaptation. Make the work visible, examine it and change course when needed.',
      ],
    ],
    discover: [
      [
        'discover',
        'Before building a new dashboard, how could you test whether anyone can make the intended decision from it?',
        'Try a small prototype with the people facing that decision. Observe whether they can act before committing to a full build.',
      ],
      [
        'economics',
        'One team shipped five reminders. Missed appointments fell by one fifth. Which fact describes an outcome?',
        'The drop in missed appointments is an outcome. Five reminders is the output. Check what else changed before attributing the effect.',
      ],
      [
        'economics',
        'Two ideas cost the same. One loses value every week it waits. Which economic idea captures the difference?',
        'Cost of delay. The value lost while waiting can affect order even when the implementation costs match.',
      ],
    ],
  },
  CPHQ: {
    clock: [
      [
        'clock',
        'Site A measures from the first call. Site B measures from when a nurse answers it. What has to match before you rank sites?',
        'Use the same operational definition. Agree on start, stop, eligible calls and exclusions. A shorter measurement window can hide real waiting.',
      ],
      [
        'framework',
        'A hospital has a pharmacist, completes a medication review and reduces errors. Map these to the three Donabedian categories.',
        'The pharmacist is structure. The review is process. The change in errors is outcome.',
      ],
      [
        'identity',
        'A colleague asks which organization is the association and which commission oversees CPHQ certification. Name both.',
        'NAHQ is the National Association for Healthcare Quality. HQCC is the Healthcare Quality Certification Commission.',
      ],
    ],
    method: [
      [
        'balance',
        'A faster intake improves wait times. Staff overtime doubles. What kind of measure would track that unintended effect?',
        'A balancing measure. It checks a possible cost of the change alongside your main outcome.',
      ],
      [
        'tools',
        'A team needs to see exactly where a referral changes hands. Which diagram would you start with?',
        'A process map or flowchart shows the steps and handoffs. A fishbone diagram organizes possible causes.',
      ],
      [
        'method',
        'What are the four letters in the cycle for testing a small change, and which step interprets the results?',
        'Plan, Do, Study, Act (PDSA). During Study, compare observations with your prediction and decide what you learned.',
      ],
    ],
    population: [
      [
        'population',
        'A network’s overall follow-up rate improves. How could you check whether one language group was left behind?',
        'Stratify the result by language group, keeping definitions consistent. Check group sizes and compare the rates over time.',
      ],
      [
        'prevention',
        'A program screens people with no symptoms to find disease early. Which level of prevention is that?',
        'Secondary prevention aims to detect disease early. Primary prevention aims to prevent its onset.',
      ],
      [
        'handoff',
        'What does SBAR stand for? Which part says what you want the receiver to do next?',
        'Situation, Background, Assessment, Recommendation. The last part makes the requested action explicit.',
      ],
    ],
    denominator: [
      [
        'denominator',
        'Ten visits had 14 defects. Six visits had at least one. Give defects per visit and the percentage of visits affected.',
        '14 ÷ 10 = 1.4 defects per visit. Six of ten visits were affected, or 60%. The first measure can exceed one.',
      ],
      [
        'interval',
        'Which value represents no difference between groups? Which represents no effect for a risk ratio?',
        'Zero for a difference and one for a ratio. Check the scale before interpreting a confidence interval.',
      ],
      [
        'describe',
        'One extremely long wait pulls the average up. Which summary locates the middle observation with less sensitivity to that extreme?',
        'The median. It uses the ordered middle of the data. The arithmetic mean responds to the size of the extreme value.',
      ],
    ],
    safety: [
      [
        'safety',
        'A team anticipates failures before installing a new dispenser. Which analysis fits? Which would fit after an incident?',
        'FMEA looks forward at failure modes and effects. Root cause analysis (RCA) looks back at what happened and why.',
      ],
      [
        'events',
        'A reviewer catches the wrong dose before it reaches the patient. Which safety event label fits?',
        'A near miss. The event could have caused harm and was intercepted before reaching the patient.',
      ],
      [
        'culture',
        'In a just culture, an accidental slip and knowingly disregarding a substantial, unjustifiable risk call for different responses. Why?',
        'The behavior and circumstances matter. Human error and reckless behavior are distinct, even if their outcomes happen to look the same.',
      ],
    ],
    program: [
      [
        'program',
        'A team wants the hospital patient experience survey. Which term names the survey family, and which one is specific to hospitals?',
        'CAHPS is the survey family. HCAHPS is the hospital survey. The initial H identifies the hospital setting.',
      ],
      [
        'review',
        'Which review routinely follows professional performance? Which is focused on a particular privilege or concern?',
        'OPPE is ongoing professional practice evaluation. FPPE is focused professional practice evaluation.',
      ],
      [
        'payment',
        'A program costs $36,000 across 12,000 member-months. What is the PMPM cost?',
        'Per member per month (PMPM) equals $36,000 ÷ 12,000 = $3. Use membership time rather than the number of visits.',
      ],
    ],
    oversight: [
      [
        'oversight',
        'Which term means legal permission to operate? Which describes an external assessment against an accreditor’s standards?',
        'Licensure supplies legal permission. Accreditation assesses compliance with the accreditor’s standards.',
      ],
      [
        'trace',
        'A surveyor follows an actual patient’s referral through intake, scheduling, care and discharge. What is this method?',
        'A tracer. Following real work across departments reveals gaps a written policy may miss.',
      ],
      [
        'rights',
        'Can a hospital automatically protect an existing medical record by sending a copy to a patient safety organization?',
        'No. A patient safety organization does not turn an original medical record into protected patient safety work product.',
      ],
    ],
  },
  PMP: {
    map: [
      [
        'authorize',
        'A business case explains why a project is worthwhile. Which document formally authorizes the project?',
        'The project charter. It gives the project manager authority to apply resources to project activities.',
      ],
      [
        'organization',
        'Several projects must be coordinated to secure shared benefits. Which level fits?',
        'A program manages related efforts for combined benefits. A portfolio groups investments to pursue strategic objectives.',
      ],
      [
        'who',
        'On a RACI chart, who does the work and who owns the result?',
        'Responsible does the work. Accountable owns the result. Consulted and Informed describe how others are involved.',
      ],
    ],
    delivery: [
      [
        'network',
        'The evening shift cannot end until the relief worker starts. What is the dependency, and which letter describes the relief worker?',
        'Start to finish (SF). S describes the predecessor starting. F describes the outgoing shift finishing.',
      ],
      [
        'compression',
        'You overlap work that normally runs in sequence. Name the technique and the main tradeoff.',
        'Fast tracking can shorten the schedule at the cost of coordination or rework risk. Crashing adds resources where they can help.',
      ],
      [
        'estimate',
        'The optimistic, most likely and pessimistic durations are 4, 6 and 14 days. How does classic PERT weight the middle value?',
        'Four times. The estimate is (4 + 4 × 6 + 14) ÷ 6 = 7 days. The simple triangular mean weights each estimate once.',
      ],
    ],
    earned: [
      [
        'earned',
        'Four upgrades are done at a budget of $3,000 each. They actually cost $14,000. Which amount is earned value?',
        'Earned value is $12,000, the budget for completed work. $14,000 is actual cost.',
      ],
      [
        'efficiency',
        'Earned value is 90, actual cost is 100 and planned value is 75. Give both performance indices.',
        'CPI = 90 ÷ 100 = 0.90, over budget. SPI = 90 ÷ 75 = 1.20, ahead of plan by earned value.',
      ],
      [
        'contracts',
        'A buyer has precise specifications and wants to compare quoted prices. Which request type fits?',
        'A request for quotation (RFQ). Use an RFI to gather information or an RFP to compare proposed approaches.',
      ],
    ],
    change: [
      [
        'change',
        'A sponsor requests a change to an approved baseline. What should you establish before promising a new date?',
        'Document and analyze the impact, then follow the agreed decision authority. Update the relevant plans once the change is approved.',
      ],
      [
        'risk-work',
        'A supplier delay has a 25% chance of adding $12,000 in cost. What is its expected monetary cost?',
        '0.25 × $12,000 = $3,000 of expected cost. The actual outcome could still be a full $12,000 overrun or no overrun.',
      ],
      [
        'responses',
        'The team changes the plan so a threat can no longer occur. Which response is that?',
        'Avoidance removes the threat. Mitigation reduces its probability or impact while some risk remains.',
      ],
    ],
  },
};

export type Rounds = Record<string, Round>;
export function assignReviews(track: Track, existing: Rounds, seen: string[], now: number, retry: boolean) {
  const scheduled = { ...existing };
  for (const { cards } of courses[track].chapters) {
    const key = cards[0]!.id;
    if (scheduled[key] || !cards.every((c) => seen.includes(c.id))) continue;
    scheduled[key] = {
      base: now,
      day: localDay(now),
      left: [0, 1, 2],
      retry: retry && track === 'AIGP' && key === 'label',
    };
  }
  return scheduled;
}
export type Review = { track: Track; key: string; state: Round; due: number; card: Card };
export function nextReview(marks: Partial<Record<Track, Mark>>, now: number): Review | undefined {
  const list: Review[] = [];
  for (const track of studyTracks) {
    for (const [key, state] of Object.entries(marks[track]?.rounds ?? {})) {
      const i = state.left[0];
      if (i === undefined) continue;
      const card = questions[track][key]?.[i];
      if (card && dueDay(state) <= localDay(now)) list.push({ track, key, state, due: dueDay(state), card });
    }
  }
  return list.sort(
    (a, b) => a.due - b.due || Number(b.state.retry) - Number(a.state.retry) || a.state.base - b.state.base,
  )[0];
}
