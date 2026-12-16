import type { Item } from './session';

export const domain3: (Item & {form:number})[] = [
  {
    "domain": 3,
    "form": 0,
    "topic": "orders",
    "prompt": "The equipment team used to plot the number of carts needing repair in each batch of 60. A new dashboard must show broken casters per cart across batches of 40 to 90 identical carts. One cart may have several broken casters. Which chart change preserves both definitions?",
    "choices": [
      "From a c chart to a p chart",
      "From an np chart to a p chart",
      "From an np chart to a u chart",
      "From a c chart to a u chart"
    ],
    "correct": 2,
    "why": [
      "A c chart counts all faults under fixed exposure. A p chart would count each affected cart once in the new measure.",
      "The original count does suit an np chart. A p chart would lose every additional broken caster on the same cart.",
      "The np chart counts affected carts out of 60. The u chart divides the total number of broken casters by carts inspected.",
      "The new rate suits a u chart. The original measure counted carts once each, whereas a c chart would count individual faults."
    ]
  },
  {
    "domain": 3,
    "form": 0,
    "topic": "limits",
    "prompt": "A c chart for transcription errors averages 36 per standard audit. The team uses Poisson limits at three standard deviations and investigates any point strictly beyond either limit. Five audits yield 17, 18, 52, 54 and 55 errors in that order. Which audits warrant investigation under this rule?",
    "choices": [
      "Audits 1, 2, 4 and 5",
      "Audits 1 and 5 only",
      "Audits 4 and 5 only",
      "Audits 1, 2, 3, 4 and 5"
    ],
    "correct": 1,
    "why": [
      "This includes both boundary points. Counts of 18 and 54 would qualify under an inclusive rule, but neither crosses a limit.",
      "The standard deviation is √36 = 6. Subtracting and adding 18 gives an LCL of 18 and a UCL of 54. Only 17 and 55 cross.",
      "This treats the upper limit as inclusive and overlooks the low signal. A sharp drop can reveal improvement or missed reporting.",
      "Two standard deviations would give limits of 24 and 48 and flag all five. The team specified three standard deviations."
    ],
    "figure": {
      "labels": [
        "Audit 1",
        "Audit 2",
        "Audit 3",
        "Audit 4",
        "Audit 5"
      ],
      "values": [
        17,
        18,
        52,
        54,
        55
      ],
      "unit": "errors",
      "caption": "Errors per standard audit, in time order"
    }
  },
  {
    "domain": 3,
    "form": 0,
    "topic": "studies",
    "prompt": "All 18 rehabilitation units begin with paper handoffs. A lottery determines which three units adopt an electronic handoff each month. Once a unit switches, it keeps the new method. Analysts collect weekly outcomes from every unit throughout the rollout. Which design describes this evaluation most precisely?",
    "choices": [
      "A stepped-wedge cluster randomized trial",
      "A parallel-group cluster randomized trial",
      "A two-period cluster crossover trial",
      "A controlled interrupted time series"
    ],
    "correct": 0,
    "why": [
      "The lottery assigns whole units to different start times. Each unit contributes observations under both methods as the rollout progresses.",
      "Parallel clusters would remain in their assigned groups throughout follow-up. Every rehabilitation unit eventually moves to the electronic method.",
      "A two-period crossover would assign some units electronic handoffs first and paper second. All units here move in the same direction.",
      "A controlled time series could compare trends around a policy change with an unaffected service. The lottery here explicitly randomizes implementation dates."
    ]
  },
  {
    "domain": 3,
    "form": 0,
    "topic": "tests",
    "prompt": "A scheduling trial uses a two-sided test at a 5% significance level. Its planned sample gives 90% power to detect a six-point change in completion. Assume the true change is exactly six points and all design assumptions hold. How often would repeated trials miss that change?",
    "choices": [
      "About 5 in 100 trials",
      "About 90 in 100 trials",
      "About 95 in 100 trials",
      "About 10 in 100 trials"
    ],
    "correct": 3,
    "why": [
      "Five percent is the false alarm rate when there is no true change. These trials have a real six-point change.",
      "Power describes how often the test detects the specified change. The question asks how often it fails to detect it.",
      "The 95% complement of the significance level concerns retaining a true null hypothesis. The null hypothesis here is false.",
      "Missing a real effect is a Type II error. At this effect size, its probability is 1 − 0.90 = 0.10."
    ]
  },
  {
    "domain": 3,
    "form": 0,
    "topic": "risk",
    "prompt": "Routine transfers made up 80% of the baseline caseload and 30% during a pilot. Delays fell from 2% to 1% for routine transfers and from 12% to 10% for complex transfers. Using the baseline mix for both periods, how did the overall risk change?",
    "choices": [
      "It rose by 3.3 percentage points.",
      "It fell by 1.2 percentage points.",
      "It fell by 1.5 percentage points.",
      "It fell by 1.7 percentage points."
    ],
    "correct": 1,
    "why": [
      "The observed rates are 4% and 7.3%. That crude increase reflects the larger share of complex transfers during the pilot.",
      "Weight each decline by its baseline share. Routine transfers contribute 0.80 × 1 point and complex transfers contribute 0.20 × 2 points, totaling 1.2.",
      "The simple average of the one-point and two-point declines is 1.5 points. That assumes equal numbers of routine and complex transfers.",
      "Weighting the declines by 30% and 70% gives 1.7 points. Those weights describe the pilot caseload, whereas the requested standard is the baseline."
    ],
    "figure": {
      "labels": [
        "Routine A",
        "Routine B",
        "Complex A",
        "Complex B"
      ],
      "values": [
        2,
        1,
        12,
        10
      ],
      "unit": "%",
      "caption": "Delayed transfers by type. A is baseline and B is the pilot."
    }
  },
  {
    "domain": 3,
    "form": 0,
    "topic": "alerts",
    "prompt": "An independent review finds 100 genuine scheduling conflicts. One rule detected 76, a second detected 65, and both detected the same 54. If either rule can send a conflict for review, what percentage of genuine conflicts would still escape detection?",
    "choices": [
      "24% of genuine conflicts",
      "35% of genuine conflicts",
      "13% of genuine conflicts",
      "46% of genuine conflicts"
    ],
    "correct": 2,
    "why": [
      "The first rule alone misses 100 − 76 = 24 conflicts. The second rule catches 11 of those misses.",
      "The second rule alone misses 35 conflicts. Counting the first rule as well recovers 22 conflicts unique to that rule.",
      "Subtract the overlap once. The rules detect 76 + 65 − 54 = 87 distinct conflicts, leaving 13 of 100 undetected.",
      "Requiring both rules to agree would identify only the shared 54 and miss 46. Here either rule can trigger review."
    ]
  },
  {
    "domain": 3,
    "form": 0,
    "topic": "95% CI",
    "prompt": "A trial compares missed visits under automated calls versus staff calls. The risk ratio is 1.02 with a 95% confidence interval of 0.96 to 1.09. The protocol requires the entire interval below a 10% relative increase for noninferiority and uses the same interval to assess superiority. Which conclusion fits?",
    "choices": [
      "The interval establishes superiority for automated calls.",
      "The interval establishes superiority for staff calls.",
      "The interval leaves both trial criteria unresolved.",
      "The interval establishes noninferiority alone for automation."
    ],
    "correct": 3,
    "why": [
      "Fewer misses would favor automated calls. Demonstrating superiority would require the entire interval to fall below a risk ratio of 1.",
      "The estimate favors staff calls slightly. An interval entirely above 1 would support their superiority, but this one reaches down to 0.96.",
      "Noninferiority would remain unresolved if the interval reached the margin of 1.10. Its upper endpoint is 1.09.",
      "The upper bound of 1.09 clears the 1.10 margin. The interval includes equal risk at 1, leaving the direction of any difference uncertain."
    ]
  },
  {
    "domain": 3,
    "form": 0,
    "topic": "waits",
    "prompt": "A clinic groups 125 check-in waits by duration. There are 60 under 5 minutes, 39 from 5 to under 10, 16 from 10 to under 20 and 10 at least 20. The target is 88% under 10 minutes. At minimum, how many visits must move below 10 if all other waits stay unchanged?",
    "choices": [
      "11 visits must move.",
      "16 visits must move.",
      "26 visits must move.",
      "10 visits must move."
    ],
    "correct": 0,
    "why": [
      "The first two groups contribute 60 + 39 = 99 qualifying visits. Reaching 88% of 125 requires 110, leaving a shortfall of 11.",
      "Sixteen visits sit just above the cutoff. Moving that entire group below 10 would reach 115 of 125 visits, or 92%.",
      "All 26 longer waits would need to improve for a 100% target. The stated target permits 15 longer waits.",
      "Ten visits took at least 20 minutes. Moving just those ten below the cutoff would bring the clinic to 109 of 125, or 87.2%."
    ],
    "figure": {
      "labels": [
        "<5",
        "5 to <10",
        "10 to <20",
        "20+"
      ],
      "values": [
        60,
        39,
        16,
        10
      ],
      "unit": "visits",
      "caption": "Visits grouped by check-in time in minutes"
    }
  },
  {
    "domain": 3,
    "form": 1,
    "topic": "orders",
    "prompt": "Nutrition services inspects exactly 120 comparable meal trays daily. Yesterday, 12 trays had a total of 18 missing items. The patient council wants the percentage of incomplete trays. The kitchen wants the total count of missing items per daily batch. Which pair of charts and points answers both requests?",
    "choices": [
      "Council p at 15% and kitchen np at 12",
      "Council u at 0.15 and kitchen c at 18",
      "Council p at 10% and kitchen c at 18",
      "Council p at 10% and kitchen np at 12"
    ],
    "correct": 2,
    "why": [
      "Dividing 18 missing items by 120 trays counts some trays repeatedly. The np count of 12 measures affected trays rather than individual items.",
      "The kitchen count is correct. A u value of 0.15 measures missing items per tray, allowing several omissions on one tray.",
      "The p chart counts each incomplete tray once, giving 12 ÷ 120 = 10%. The c chart counts all 18 omissions under fixed exposure.",
      "The council percentage is correct. An np chart at 12 would suit a kitchen counting trays to replace as whole units."
    ]
  },
  {
    "domain": 3,
    "form": 1,
    "topic": "limits",
    "prompt": "An np chart tracks how many of 225 independent referrals each week need clarification. The stable baseline is 36%. Use three standard deviations and the binomial variance np(1 − p). Which pair gives the lowest and highest whole counts still inside the control limits?",
    "choices": [
      "60 and 102 referrals",
      "54 and 108 referrals",
      "59 and 103 referrals",
      "67 and 95 referrals"
    ],
    "correct": 0,
    "why": [
      "The expected count is 225 × 0.36 = 81. The standard deviation is √(81 × 0.64) = 7.2. Limits of 59.4 and 102.6 enclose counts 60 through 102.",
      "Using √81 gives limits of 54 and 108. That Poisson calculation suits a c chart for repeatable defects under fixed exposure.",
      "Counts of 59 and 103 are the first whole counts outside the limits. Rounding outward would retain two genuine signals.",
      "Two standard deviations give 66.6 to 95.4, containing counts 67 through 95. The specified three-deviation limits extend farther."
    ]
  },
  {
    "domain": 3,
    "form": 1,
    "topic": "studies",
    "prompt": "Each time a dispatcher makes a routing error, investigators compare workload in the preceding hour with workload for that dispatcher at the corresponding hour on three earlier comparable shifts. They want to account for stable differences in individual skill. Which design are they using?",
    "choices": [
      "A matched case-control study using other dispatchers",
      "A retrospective cohort grouped by shift workload",
      "A crossover trial with randomized workload sequences",
      "A case-crossover study using earlier reference periods"
    ],
    "correct": 3,
    "why": [
      "Matching to other dispatchers would compare different people with similar characteristics. Here the comparison hours all belong to the person who made the error.",
      "A cohort would begin with shifts classified by workload and follow their error rates. This sample begins with recorded errors.",
      "A crossover trial would assign workload conditions in a planned order. These investigators observe naturally occurring workloads in existing records.",
      "Each dispatcher serves as their own comparison. Contrasting exposure just before the error with earlier hours controls for characteristics that stay fixed."
    ]
  },
  {
    "domain": 3,
    "form": 1,
    "topic": "tests",
    "prompt": "A hospital samples one admission per patient. Each record indicates whether a discharge summary was late. The analyst wants an adjusted odds ratio for weekend discharge while retaining age and length of stay as continuous predictors. Assume independent records and appropriate model fit. Which analysis directly provides the requested estimate?",
    "choices": [
      "Linear regression of the late indicator",
      "Binary logistic regression of late status",
      "Poisson regression using a log link",
      "Stratified analysis by age and stay bands"
    ],
    "correct": 1,
    "why": [
      "A linear probability model estimates adjusted differences in probability. The weekend coefficient would express an absolute change on the probability scale.",
      "Logistic regression models log odds for a binary outcome. Exponentiating the weekend coefficient gives the adjusted odds ratio with other predictors held fixed.",
      "A log link models multiplicative changes in the mean. With a binary outcome, a modified Poisson analysis can estimate adjusted risk ratios.",
      "A stratified analysis can combine within-group odds ratios. Converting both numerical predictors into categories would discard the detail the analyst wants to keep."
    ]
  },
  {
    "domain": 3,
    "form": 1,
    "topic": "alerts",
    "prompt": "Among 1,000 referrals, 100 truly lack a required attachment. A new screen raises sensitivity from 70% to 90% and lowers specificity from 98% to 96%. Every flagged referral gets one six-minute review, whether accurate or mistaken. How much additional review time should the team budget per 1,000 referrals?",
    "choices": [
      "228 minutes of review",
      "120 minutes of review",
      "108 minutes of review",
      "216 minutes of review"
    ],
    "correct": 0,
    "why": [
      "The change adds 20 true flags and 18 false flags. Reviewing 38 additional referrals at six minutes each takes 228 minutes.",
      "Twenty extra missing attachments account for 120 minutes. That covers the additional true flags alone and leaves the mistaken referrals unreviewed.",
      "The two-point specificity drop adds 0.02 × 900 = 18 false flags, requiring 108 minutes. This omits the additional true flags.",
      "The new screen produces 36 false flags, costing 216 minutes. The budget needs the change in all reviews relative to the old screen."
    ],
    "figure": {
      "labels": [
        "Old sens.",
        "New sens.",
        "Old spec.",
        "New spec."
      ],
      "values": [
        70,
        90,
        98,
        96
      ],
      "unit": "%",
      "caption": "Sensitivity and specificity against a complete independent review"
    }
  },
  {
    "domain": 3,
    "form": 1,
    "topic": "risk",
    "prompt": "After a transport redesign, late arrivals dropped from 22% to 13% at the pilot campus. At a comparison campus they dropped from 16% to 12%. Assume both campuses would have followed parallel trends without the redesign. What additional reduction does a difference-in-differences analysis attribute to the redesign?",
    "choices": [
      "9 percentage points",
      "4 percentage points",
      "6 percentage points",
      "5 percentage points"
    ],
    "correct": 3,
    "why": [
      "The pilot’s own decline is 22 − 13 = 9 points. This would attribute the entire change to the redesign.",
      "The comparison campus improved by 16 − 12 = 4 points. This estimates the improvement expected without redesign.",
      "Six points is the initial gap between campuses. The method asks how much that gap narrowed after the change.",
      "The pilot improved by nine points while the comparison improved by four. Subtracting the shared improvement leaves five points attributable under the stated assumption."
    ],
    "figure": {
      "labels": [
        "A before",
        "A after",
        "B before",
        "B after"
      ],
      "values": [
        22,
        13,
        16,
        12
      ],
      "unit": "%",
      "caption": "Late arrivals. Campus A piloted the change and campus B served as comparison."
    }
  },
  {
    "domain": 3,
    "form": 1,
    "topic": "95% CI",
    "prompt": "Offering travel vouchers reduced the 90-day risk of a missed follow-up by an estimated 2 percentage points. The 95% confidence interval for the absolute reduction was 1 to 4 percentage points. Which range translates those endpoints into people who would need a voucher offer to prevent one missed follow-up?",
    "choices": [
      "25 to 50 people",
      "25 to 100 people",
      "50 to 100 people",
      "10 to 40 people"
    ],
    "correct": 1,
    "why": [
      "The four-point reduction implies 25 offers and the two-point estimate implies 50. This range leaves out the smaller plausible benefit.",
      "Take reciprocals of both proportions. A 0.04 reduction implies 25 offers and a 0.01 reduction implies 100. Larger benefits require fewer offers.",
      "Fifty corresponds to the point estimate. Stopping there excludes the larger plausible four-point benefit, which would require only 25 offers.",
      "Multiplying the bounds by 1,000 gives 10 to 40 expected misses prevented per thousand people. That answers a different planning question."
    ]
  },
  {
    "domain": 3,
    "form": 1,
    "topic": "studies",
    "prompt": "A randomized pilot compares two intake workflows. Reviewers inspect every record in the new workflow but examine only records that trigger a complaint in usual care. The same trained panel uses identical criteria and reports more errors per 100 total intakes under the new workflow. Which change best addresses the main threat to interpretation?",
    "choices": [
      "Reweight the groups to the same intake complexity.",
      "Have two panelists score each selected record independently.",
      "Apply the same random audit plan to both groups.",
      "Extend follow-up while keeping each audit process unchanged."
    ],
    "correct": 2,
    "why": [
      "Reweighting can address differences in case mix. It cannot recover errors that never prompt a complaint under the usual workflow.",
      "Independent ratings assess reviewer agreement on records that reach the panel. The problem occurs earlier, when records enter review.",
      "Unequal surveillance creates more chances to discover errors under the new workflow. Comparable random samples give each workflow the same opportunity for detection.",
      "Longer follow-up can improve precision for rare outcomes. The unequal chance of finding an error would persist throughout the extra observation time."
    ]
  }
];
