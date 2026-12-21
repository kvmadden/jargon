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
            'The team helps order the backlog. Who still answers for the product’s value and the ordering?',
          ],
          [
            'Developers · the plan',
            'People creating the usable result choose how to build it. They size the work and adapt the Sprint Backlog.',
            'Who sizes the work and decides how to deliver a receipt during the Sprint?',
          ],
          [
            'Scrum Master · effectiveness',
            'Helps the team and organization use Scrum, remove impediments and get better at working together.',
            'Who is accountable for the team’s effectiveness when a recurring obstacle slows it down?',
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
            'Which commitment gives the Product Backlog a longer-term direction?',
          ],
          [
            'Sprint Backlog → Sprint Goal',
            'The goal, selected work and plan belong together. The whole team creates the goal. Developers adjust the plan.',
            'What holds the Sprint Backlog together when Developers have to change their plan?',
          ],
          [
            'Increment → Definition of Done',
            'The Increment is the usable result. The Definition of Done sets the quality it must meet. An item that falls short returns to the Product Backlog.',
            'What must a new receipt feature satisfy before it can count as part of an Increment?',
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
        'A Sprint lasts one month or less. These are the time limits for a one-month Sprint. Planning, Review and Retrospective usually take less time in a shorter Sprint. The Daily Scrum stays at 15 minutes.',
        [
          [
            'Planning · 8 hours',
            'Why is this Sprint valuable? What can be done? How will the work get done?',
            'Which event sets the Sprint’s purpose, scope and plan? How long can it take for a one-month Sprint?',
          ],
          [
            'Daily Scrum · 15 minutes',
            'Developers inspect progress toward the Sprint Goal and adapt the plan each working day.',
            'When do Developers check progress toward the Sprint Goal each working day? How much time do they have?',
          ],
          [
            'Review · 4 hours',
            'Team and stakeholders inspect the outcome and decide what to do about new information.',
            'A member can’t find the receipt. Which event lets stakeholders help rethink the product? Give the one-month Sprint time limit for that event.',
          ],
          [
            'Retrospective · 3 hours',
            'The team improves how it works, including quality, interactions and process.',
            'A week was lost waiting for access. Which event looks at improving the team’s process? Give its limit for a one-month Sprint.',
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
            'Which Scrum pillar is missing if the dashboard hides the fact that the receipt is unusable?',
          ],
          [
            'Inspection',
            'Watch a member try it. Compare the actual outcome with the goal.',
            'Which pillar do you use when you watch a member try the receipt and compare the result to the goal?',
          ],
          [
            'Adaptation',
            'Change the work when evidence warrants it. Backlog refinement is ongoing, with no separate required Scrum event.',
            'The team changes its approach after observing members stumble. Which pillar is that?',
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
            'What would you separate before assuming every repeat submission is the same problem?',
          ],
          [
            'Test the assumption',
            'An interview helps explain motives. A prototype tests whether someone finds the receipt. A limited live pilot tests whether behavior changes.',
            'How would you find out whether the receipt actually reduces repeat submissions in real use?',
          ],
          [
            'Define the signal',
            'Agree on the outcome, timeframe and harm to watch before running the experiment.',
            'What should you agree to measure before the pilot, including a possible downside?',
          ],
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
            'Which is the outcome you want from sending receipts? What’s the output?',
          ],
          [
            'Cost of delay',
            '40 calls × 6 minutes = 240 minutes. A one-week delay could cost four staff hours.',
            'A fix could prevent 40 calls a week. Each takes six minutes. What could a one-week delay cost in staff time?',
          ],
          [
            'Opportunity cost',
            'Doing the tracker first consumes capacity that could have delivered the next best alternative.',
            'The tracker takes the only slot that could have gone to a better idea. What do you call the value forgone?',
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
