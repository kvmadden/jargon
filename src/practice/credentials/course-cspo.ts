import { chapter, page, type Course, type Reference } from './reader.ts';
import { ref } from './course-sources.ts';
import { trackInfo } from './packs.ts';
const guide: Reference = ['Scrum Guide · 2020', trackInfo.CSPO.guide];
const goals = ref('Scrum Alliance · course objectives', 'cspo');
export const cspoCourse: Course = {
  outline: goals,
  edition: 'Scrum Alliance objectives and the 2020 Scrum Guide',
  focus:
    'One missing document. One frustrated member. Learn whose decision it is, what counts as done and when to change direction. CSPO is a course with no certification exam.',
  chapters: [
    chapter(
      'the request',
      'objectives 1–2 · ownership and goals',
      page(
        'the-call po sm cspo',
        'the fax went through. now what?',
        'A member sent the same form three times. The director wants a fax tracker. Try both options.',
        [
          [
            'Product Owner · value',
            'One person owns the value decision and effective Product Backlog management. They can delegate work and remain accountable.',
          ],
          [
            'Developers · the plan',
            'People creating the usable result choose how to build it. They size the work and adapt the Sprint Backlog.',
          ],
          [
            'Scrum Master · effectiveness',
            'Helps the team and organization use Scrum, remove impediments and get better at working together.',
          ],
        ],
        'The director can request a tracker. The Product Owner can pursue fewer repeat submissions. Developers may find that a receipt solves the problem more cheaply.',
        [guide, goals, ref('CSPO · no test', 'noexam')],
        [
          'the team',
          'A Scrum Team typically has ten or fewer people. Several teams working on the same product share a Product Owner, Product Goal and Product Backlog.',
        ],
      ),
      page(
        'commitment pb product-goal sb sprint-goal increment dod pbi',
        'three artifacts, three commitments',
        'An artifact is something people can inspect. Its commitment tells them what to inspect it against.',
        [
          [
            'Product Backlog → Product Goal',
            'The evolving ordered list of needed work points toward one future state. A broader vision can span several goals.',
          ],
          [
            'Sprint Backlog → Sprint Goal',
            'The goal, selected work and plan belong together. The whole team creates the goal. Developers adjust the plan.',
          ],
          [
            'Increment → Definition of Done',
            'Each usable addition must meet the agreed quality standard. Unfinished work returns to the Product Backlog.',
          ],
        ],
        'The product goal is fewer repeat submissions. The sprint goal is letting a member confirm receipt independently. The increment is a working, tested confirmation.',
        [guide, goals],
        [
          'a useful distinction',
          'An item’s acceptance criteria describe its specific behavior. The Definition of Done applies to the quality of the increment. A Sprint Review is not a release gate.',
        ],
      ),
    ),
    chapter(
      'the calendar',
      'objectives 1–2 · events and authority',
      page(
        'events sprint po sb',
        'what happens inside a Sprint?',
        'A Sprint lasts one month or less. The other four events happen inside it. The numbers below are maxima for a one-month Sprint.',
        [
          ['Planning · 8 hours', 'Why is this Sprint valuable? What can be done? How will the work get done?'],
          [
            'Daily Scrum · 15 minutes',
            'Developers inspect progress toward the Sprint Goal and adapt the plan each working day.',
          ],
          [
            'Review · 4 hours',
            'Team and stakeholders inspect the outcome and decide what to do about new information.',
          ],
          [
            'Retrospective · 3 hours',
            'The team improves how it works, including quality, interactions and process.',
          ],
        ],
        'A member struggles to find the receipt during Review. That changes the product discussion. A week lost waiting for access belongs in the Retrospective.',
        [guide],
        [
          'which parts can change',
          'Scope can be renegotiated with the Product Owner while protecting the goal and quality. Only the Product Owner can cancel the Sprint when its goal becomes obsolete.',
        ],
      ),
      page(
        'empirical sprint sm pb',
        'how Scrum learns',
        'Empiricism means deciding from observation. Scrum gives three words to the cycle.',
        [
          [
            'Transparency',
            'Make the actual work and results visible. A green progress report can hide an unusable receipt.',
          ],
          ['Inspection', 'Watch a member try it. Compare the actual outcome with the goal.'],
          [
            'Adaptation',
            'Change the work when evidence warrants it. Backlog refinement is ongoing, with no separate required Scrum event.',
          ],
        ],
        'A sprint can end with every ticket complete and the underlying problem untouched. Count repeat submissions after release.',
        [guide],
        [
          'the history in one breath',
          'Ken Schwaber and Jeff Sutherland developed Scrum in the early 1990s and published the first guide in 2010. Its five values are commitment, focus, openness, respect and courage.',
        ],
      ),
    ),
    chapter(
      'the smaller bet',
      'objectives 3–5 · customers, assumptions and ordering',
      page(
        'discover po mvp',
        'who keeps sending the same form?',
        'The person buying a service, the person using it and the person doing the work may need different things.',
        [
          [
            'Find the segment',
            'Separate first submissions from corrections. Observe the workflow, interview members and inspect repeat-contact logs. Let Developers hear the evidence.',
          ],
          [
            'Test the assumption',
            'An interview helps explain motives. A prototype tests whether someone finds the receipt. A limited live pilot tests whether behavior changes.',
          ],
          ['Define the signal', 'Agree on the outcome, timeframe and harm to watch before running the experiment.'],
        ],
        'Observation reveals that a family helper often sends the form. A receipt shown only to the member may never reach the sender. Investigate permission before showing anything to a helper.',
        [goals],
        [
          'a practical shortcut',
          'A minimum viable product is a way to learn with limited investment. A prototype can answer a usability question even when it cannot deliver a live service. These techniques are optional in Scrum.',
        ],
      ),
      page(
        'economics pb mvp',
        'the cost of making them wait',
        'Order work by the value and information it can produce. Separate the thing shipped from the change it produces.',
        [
          [
            'Output → outcome',
            'Receipts sent → fewer repeat submissions. Also track successful completion and misdirected notices.',
          ],
          [
            'Cost of delay',
            'If 40 avoidable calls each take 6 minutes, delaying an effective fix by a week of 40 calls costs up to 4 staff hours.',
          ],
          [
            'Opportunity cost',
            'Doing the tracker first consumes capacity that could have delivered the next best alternative.',
          ],
        ],
        'Start with a usable receipt for one supported form type. Expand when the evidence supports it. A database table by itself gives the member nothing to use.',
        [goals, guide],
        [
          'forecasting',
          'Share the outcome, assumptions, likely scope, range of dates and uncertainty. Story points, velocity, user stories and roadmaps are common practices. The Scrum Guide mandates none of them.',
        ],
      ),
    ),
  ],
};
