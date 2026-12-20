import { q } from './engine.ts';
import { measure, rmf, metric, trust } from './references.ts';

export const development = [
  q(
    'III.A',
    'cost of an error',
    'design-build',
    'Two candidate thresholds were tested on 10,000 representative transactions. Threshold X yielded 14 false negatives and 60 false positives. Threshold Y yielded 9 false negatives and 105 false positives. A false negative costs 8 units and a false positive costs 1. There are no other differences. Which recommendation follows?',
    'Choose X because its weighted loss is lower by 5 units.',
    [
      'Choose Y because its weighted loss is lower by 5 units.',
      'Y prevents five misses worth 40 units but adds 45 false alarms. Its total is 177 versus 172 for X.',
    ],
    [
      'Choose X because its weighted loss is lower by 40 units.',
      'X produces 40 fewer errors by count. The two kinds of error have different costs, so an unweighted count is misleading.',
    ],
    [
      'Choose Y because its weighted loss is lower by 40 units.',
      'Y saves 40 units on misses alone. Counting its 45 additional false alarms reverses that apparent advantage.',
    ],
    'X costs 14 × 8 + 60 = 172. Y costs 9 × 8 + 105 = 177. Y prevents five misses worth 40 units but creates 45 additional false alarms.',
    metric,
  ),
  q(
    'III.A',
    'where to intervene',
    'design-build',
    'A generative travel assistant occasionally invents a cancellation penalty. A binding penalty must exactly match a deterministic fare rule. The interface still needs natural-language explanations. Which design most directly prevents fabricated amounts from being presented as binding?',
    'Render the binding amount directly from the fare engine in a protected field.',
    [
      'Require the assistant to cite the relevant fare table beside each generated amount.',
      'A correct citation can sit beside an incorrectly calculated fee. A customer would still be shown a fabricated binding amount.',
    ],
    [
      'Generate three candidate penalties and display the median if the values agree closely.',
      'Three generated numbers may share the same systematic mistake. Agreement supplies no guarantee that the tariff was applied.',
    ],
    [
      'Use a smaller model trained on recent fare tables with lower sampling temperature.',
      'Lowering randomness may make an incorrect answer more repeatable. Even current training cannot ensure exact rule execution.',
    ],
    'A verified computation outside free-text generation removes discretion from the binding field. Citation presence, repeated agreement and low variance cannot establish that the amount is correct.',
    rmf,
  ),
  q(
    'III.A',
    'sampling affected groups',
    'impact-docs',
    'A translation service will replace some live support. Research interviews cover frequent users of the current app. Which additional design activity would best expose harms unique to the proposed replacement?',
    'Observe people who depend on live assistance and those who failed to complete app enrollment.',
    [
      'Recruit additional frequent users proportionate to the number of transactions per language.',
      'More frequent users improve precision for people who already succeed in the app. Those losing the most support can remain absent.',
    ],
    [
      'Ask translators to rate a stratified sample of phrases from the existing app’s help files.',
      'Phrase reviews test translation quality on familiar content. They miss people who cannot reach that content or need real-time assistance.',
    ],
    [
      'Compare the app’s existing retention and completion rates with those of its closest competitor.',
      'A comparison with another app supplies a benchmark. It cannot explain what happens to people dependent on the service being withdrawn.',
    ],
    'The change removes a route to service. Current app users exclude many people who depend on that route. Linguistic accuracy and benchmarking do not fill this participation gap.',
    rmf,
  ),
  q(
    'III.A',
    'rare severe failures',
    'design-build',
    'A team’s risk matrix gives frequent minor omissions and rare irreversible losses the same numerical priority. Policy prohibits any uncontained irreversible loss even where expected loss is low. What should the design review do?',
    'Apply a separate severity constraint and require containment before comparing tradeoffs.',
    [
      'Increase the number of probability categories until the two cases receive different scores.',
      'Finer probability estimates could separate the numbers while still allowing the prohibited scenario to pass review.',
    ],
    [
      'Convert both events to expected monetary losses and choose the lower total-cost model.',
      'A small probability can drive expected cost below an acceptable average even when an outcome violates an absolute safety constraint.',
    ],
    [
      'Use a larger test set and accept the model if the severe event remains unobserved.',
      'Rare events can escape a large test. The policy requires containment of the failure if it occurs.',
    ],
    'An impact ceiling is a hard constraint. Multiplying likelihood by severity can hide it. The absence of a rare event in a finite sample does not establish containment.',
    rmf,
  ),
  q(
    'III.B',
    'reuse of test data',
    'test-types',
    'A team evaluates 60 configurations on a designated final test set, chooses the best and publishes its score. Training data are disjoint from that set. What is the most defensible correction?',
    'Lock the winning pipeline for one evaluation on a new representative holdout sample.',
    [
      'Bootstrap the reported test set to obtain tighter uncertainty estimates for the winning score.',
      'Resampling the same test cases retains the selection advantage from choosing the best of 60 configurations.',
    ],
    [
      'Rerun the chosen configuration on the same examples using a different random seed.',
      'Changing the random seed tests stability. It cannot make already consulted examples independent of the selection decision.',
    ],
    [
      'Retrain with more examples while preserving all 60 original evaluation comparisons.',
      'More training data may improve performance. The published comparison still selected the winner using its final evaluation data.',
    ],
    'The test set became a selection set even though no weights were fitted to it. Reusing its results rewards chance. A fresh test estimates generalization after selection.',
    measure,
  ),
  q(
    'III.B',
    'missing labels',
    'data-lineage',
    'A bank has reliable repayment outcomes for approved borrowers and no outcomes for rejected applicants. It wants to score a newly eligible population that was systematically rejected. Which concern remains even after balancing available records by age and income?',
    'Historical selection left some feature combinations without observed outcomes.',
    [
      'The binary outcome should instead be expressed as a continuous probability.',
      'A model can estimate probabilities from binary outcomes. Changing the representation cannot reveal how previously rejected applicants would have performed.',
    ],
    [
      'Balancing necessarily moves the classification threshold away from its optimal value.',
      'Rebalancing may affect calibration or the preferred threshold. There is no necessary direction or evidence here about an optimum.',
    ],
    [
      'The volume of available outcomes prevents sampling uncertainty from being estimated.',
      'Sampling uncertainty can be estimated within the observed group. The problem is missing coverage of the new group.',
    ],
    'If some profiles never received loans, outcomes for them cannot be recovered merely by reweighting observed borrowers. Additional evidence or defensible assumptions are needed.',
    measure,
  ),
  q(
    'III.B',
    'provenance versus reproducibility',
    'data-lineage',
    'A team can reproduce a model from a snapshot and verified transformation code. An audit asks whether text supplied by a broker could lawfully be used for commercial training when acquired. What evidence is most directly missing?',
    'Source-level collection and license records tied to the snapshot and its intended uses',
    [
      'The final model checksum and an independent reproduction of the training environment',
      'These checks support integrity and reproducibility. They cannot establish the conditions under which the source text was acquired.',
    ],
    [
      'The evaluation history documenting performance differences after deduplication',
      'Performance changes can show the effects of filtering. They offer no record of permitted commercial uses.',
    ],
    [
      'The broker’s most recent public description of its standard data collection practices',
      'Current general practices may differ from the terms for the actual material at the time of acquisition.',
    ],
    'Reproducibility does not establish rights. Provenance should connect included material to the applicable acquisition terms, dates and permitted uses. A current general statement is weak evidence for an older snapshot.',
    rmf,
  ),
  q(
    'III.B',
    'measuring reviewer agreement',
    'test-types',
    'Two experts independently label a rare condition in the same 500 records. They agree on 96% of records, largely by assigning the majority class. Before adjudication, what analysis best assesses whether that figure masks unreliable labels?',
    'Use the paired labels to examine class-specific agreement alongside a chance-corrected measure.',
    [
      'Compare their raw positive counts and accept the labels if the counts are statistically similar.',
      'Both experts could mark ten positives and disagree on every one of them. Pair their decisions record by record.',
    ],
    [
      'Use the more experienced expert’s annotations as truth and calculate the model’s accuracy.',
      'Declaring one person correct assumes away the label reliability problem. The model’s performance is a separate question.',
    ],
    [
      'Average their binary annotations and calculate the variance of the resulting probability scores.',
      'A mean of 0.5 hides which expert chose which label. Overall variance can largely reflect the rarity of the condition.',
    ],
    'Identical positive counts can refer to different records. The paired table reveals disagreements and positive agreement, while chance correction adds context under class imbalance.',
    measure,
  ),
  q(
    'III.C',
    'release evidence',
    'release-readiness',
    'A team replaces the tokenizer after final evaluation. It keeps the model weights and service API unchanged. Production inputs may contain dialect-specific abbreviations that were included in the original tests. Which evidence most directly supports release?',
    'Regression tests on dialect-specific and baseline inputs using the full candidate',
    [
      'A checksum proving production and evaluation model weights remain identical',
      'Unchanged weights still receive different token sequences if the new tokenizer splits abbreviations differently.',
    ],
    [
      'An interface conformance report for the unchanged request and response schema',
      'Conforming to the API means requests and responses have the expected shape. The actual content can change inside that shape.',
    ],
    [
      'An independent rerun of the original tests using the original preprocessing pipeline',
      'A successful rerun of the old pipeline confirms the baseline. It leaves the newly introduced component untested.',
    ],
    'Tokenization changes the representation seen by unchanged weights. The relevant unit for release is the new assembled pipeline, including tests of the affected slices.',
    measure,
  ),
  q(
    'III.C',
    'delayed outcomes',
    'monitoring',
    'A model predicts 90-day cancellations. Ten days after launch, feature distributions and predicted probabilities are stable. A manager concludes that calibration is unchanged. What evidence is still needed to test that specific claim?',
    'Observed cancellation frequencies for matured cohorts grouped by predicted risk',
    [
      'Agreement between the new model and a second model trained on the same history',
      'The two models might make the same mistake. Calibration compares predicted rates with observed frequencies.',
    ],
    [
      'Changes in the number of users assigned to each predicted probability interval',
      'Stable group sizes can coexist with a shift in how many people in each group eventually cancel.',
    ],
    [
      'The average uncertainty of predictions across randomly selected active users',
      'A model can be very confident and consistently wrong. Uncertainty alone provides no observed cancellation rate.',
    ],
    'Calibration compares predicted probabilities with realized frequencies. Stable scores and input features can coexist with a changed outcome relationship.',
    measure,
  ),
  q(
    'III.C',
    'system resilience',
    'security',
    'A pricing assistant must refrain from quoting a price when the approved pricing service is unavailable. Normal-operation tests pass. Which additional evidence most directly tests that release requirement?',
    'Results of injecting an outage and stale prices through the full recovery cycle',
    [
      'A formal description of the pricing service’s availability and normal response latency',
      'Service specifications give design expectations. They cannot show whether the assistant will suppress prices in a real failure.',
    ],
    [
      'An adversarial language evaluation using unusually phrased requests during routine operation',
      'Unusual wording challenges language handling while the dependency is still available. The missing condition is an outage.',
    ],
    [
      'The historical frequency and duration of service failures in the production region',
      'This estimates how often the problem might arise. It says nothing about what the assistant actually does when it arises.',
    ],
    'The specified behavior is conditional on dependency failure. Exercising those conditions tests the integrated safeguard. Normal uptime and ordinary model performance cannot demonstrate it.',
    trust,
  ),
  q(
    'III.C',
    'near misses',
    'release-readiness',
    'Human reviewers intercepted every instance of a model suggesting an incompatible part. The same failure signature appears in three installations. No end customer received a bad part. Which response best supports preventing recurrence?',
    'Use the common failure pattern to rate potential severity and test a fix by replaying it.',
    [
      'Resolve each event as a successful detection and monitor the rate of customer returns.',
      'Customer returns exclude every intercepted event. The shared failure could continue to burden reviewers and eventually slip through.',
    ],
    [
      'Retrain immediately on the corrected suggestions and close the events when training completes.',
      'A recurring fault could arise in integration or retrieval. Retraining before finding the cause and testing a fix gives little assurance.',
    ],
    [
      'Defer analysis until a customer-facing error provides a measurable estimate of realized loss.',
      'The three interceptions already expose a repeatable hazard. Waiting for a customer loss discards an opportunity to prevent it.',
    ],
    'Interception reduces realized harm but repeated near misses are evidence of a common failure mode. Investigation and regression testing determine whether corrective action works.',
    rmf,
  ),
  q(
    'III.C',
    'a monitored release',
    'release-readiness',
    'A provider can route 2% of eligible requests to a candidate model. The aim is to learn whether actual user decisions change without exposing the entire population. Which design most directly meets that aim?',
    'Randomly route the eligible subset to a live canary with defined stop conditions.',
    [
      'Run the candidate in shadow mode and store its outputs without displaying them.',
      'Shadow output remains invisible to users. It cannot change the decisions whose response the team wants to observe.',
    ],
    [
      'Replay recent production traffic and compare its outputs with decisions already made.',
      'Historical replay can show which predictions would change. The people making the original decisions never saw the alternative.',
    ],
    [
      'Give pilot staff a report comparing both models’ historical rankings at each site.',
      'Reviewing a report may influence opinions. It cannot measure real decisions made during normal work with the candidate in use.',
    ],
    'A shadow deployment tests output differences but cannot reveal behavioral responses to displayed advice. Bounded live exposure with safeguards allows that question to be studied.',
    measure,
  ),
  q(
    'III.C',
    'metric deterioration',
    'monitoring',
    'After a tracking-system migration, measured recall falls overnight. Prediction files and an independently adjudicated audit sample show no change. Which investigation should come before changing the model?',
    'Check for changes to the label linkage or observation window that left records out.',
    [
      'Re-estimate the threshold using the new tracking system’s first complete report.',
      'A threshold chosen from corrupted measurements could alter a working model to compensate for a reporting issue.',
    ],
    [
      'Reweight recent positive cases for a targeted retraining run using the new report.',
      'If labels were lost in migration, reweighting the surviving cases could reinforce the same measurement bias.',
    ],
    [
      'Start a model rollback and compare recall on the replacement reporting dashboard.',
      'Both versions would still be judged through the suspect dashboard. Verify the measurement pipeline before rolling back.',
    ],
    'Independent evidence conflicts with the new reported metric. First verify that predictions are paired to the same outcomes in comparable windows. Tuning against a measurement error can introduce a real one.',
    measure,
  ),
];
