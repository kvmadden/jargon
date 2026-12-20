import { q } from './engine.ts';
import { eu, privacy, kr, cfpb, local, copyright, ftc, rmf, principles } from './references.ts';

export const rules = [
  q(
    'II.A',
    'further processing',
    'privacy-ops',
    'An EU controller collected contact records under a contract. It proposes a second use to improve an unrelated prediction service. Neither new consent nor a specific statutory authorization is being relied on. What analysis most directly addresses GDPR purpose limitation?',
    'Examine the link between purposes, the collection context, data type, consequences and safeguards.',
    [
      'Assess necessity, legitimate interests and the balancing outcome as the test of purpose compatibility.',
      'Legitimate interests has its own balancing test. Even a favorable balance leaves the separate question of whether the new use fits the collection purpose.',
    ],
    [
      'Verify with the processor that feature stores, model weights and outputs contain no direct identifiers.',
      'Removing names may reduce risk. Records may still be identifiable, and safeguards form just one part of the compatibility analysis.',
    ],
    [
      'Compare access rights, processor obligations and retention periods against the original service agreement.',
      'Contract terms can inform expectations. This comparison leaves out the connection between the purposes and potential effects on people.',
    ],
    'Article 6(4) specifies a contextual compatibility analysis. A lawful-basis assessment is related but distinct. Technical safeguards are one factor and cannot alone settle purpose compatibility.',
    privacy,
  ),
  q(
    'II.A',
    'special categories',
    'privacy-ops',
    'Two EU services use the same photographs. One adjusts brightness. The other extracts facial templates to match each account holder uniquely at login. What distinguishes the second use for GDPR Article 9?',
    'Specific technical processing for the purpose of uniquely identifying a person',
    [
      'Any creation of mathematical features from photographs containing a recognizable face',
      'A brightness filter can also produce numerical features. The decisive difference here is the use of biometric characteristics for unique identification.',
    ],
    [
      'The use of an automated comparison instead of a manual examination of the original',
      'Automation describes the technique. The purpose of identifying a particular person is the missing condition.',
    ],
    [
      'The retention of facial images by a commercial rather than public-sector controller',
      'A public body could carry out the same biometric identification. Article 9’s distinction here does not turn on the controller’s sector.',
    ],
    'Article 9 covers biometric data processed for unique identification. An identifiable photo can be personal data without becoming special-category biometric processing merely because software edits it.',
    privacy,
  ),
  q(
    'II.A',
    'breach notifications',
    'privacy-ops',
    'An EU controller confirms that a model log exposing identifiable account details was downloaded by an unauthorized recipient. Risk to individuals is likely but assessed below high risk. Under GDPR Articles 33 and 34, which is the default response?',
    'Document the breach and promptly notify the supervisory authority, within 72 hours of awareness if feasible.',
    [
      'Notify individuals within 72 hours, reserving notice to the authority for high-risk breaches.',
      'The thresholds are reversed. High risk generally triggers communication to people. A lower level of risk can already trigger authority notice.',
    ],
    [
      'Record the finding, deferring regulatory notice until there is evidence of actual misuse of the data.',
      'A likely risk is enough in this situation. Waiting for confirmed misuse could consume the entire notification window.',
    ],
    [
      'Notify both the authority and affected individuals, allowing 72 hours from completion of the inquiry.',
      'The authority clock runs from awareness. High risk to people is also a separate threshold for individual notice.',
    ],
    'The authority threshold differs from the generally higher individual-notification threshold. The Article 33 clock starts at awareness. Missing details can be supplied in stages where appropriate.',
    privacy,
  ),
  q(
    'II.B',
    'adverse action reasons',
    'existing-laws',
    'A US creditor elects to include a statement of reasons in a Regulation B adverse action notice. Its model’s leading portfolio-wide feature is income. The applicant was actually denied for short job tenure and a high balance on revolving credit. What should the statement convey?',
    'The specific principal factors that actually led to the denial of this application',
    [
      'The variables with the largest mean contribution across denied applicants',
      'Income can dominate the portfolio while having no bearing on this particular denial. The applicant needs the reasons that drove this outcome.',
    ],
    [
      'The internal score, the cutoff and the position of the borrower in the score distribution',
      'A cutoff shows that the application fell short. It does not explain which facts made it fall short.',
    ],
    [
      'The closest entries on a standard reasons list even if they did not drive this outcome',
      'Standard wording is useful only when it describes the actual reasons. An approximate label could send the applicant after the wrong problem.',
    ],
    'Regulation B requires specific principal reasons when reasons are given. General feature importance, failing a score threshold or approximate boilerplate can misstate the actual basis of the action.',
    cfpb,
  ),
  q(
    'II.B',
    'human authorship',
    'ip-liability',
    'A US designer prompts a generator to create many images, selects several and creatively arranges them with original descriptive text. There is no human modification of the generated pixels. Under the US Copyright Office’s approach, what is the strongest claim?',
    'Protection for the original text and sufficiently creative selection and arrangement',
    [
      'Protection of every generated image because the designer chose which versions to retain',
      'Selecting images can contribute to creative curation. It does not give the designer authorship of each image’s generated expression.',
    ],
    [
      'Protection of the composite and all underlying pixels if the prompt was detailed enough',
      'A detailed prompt alone does not establish human control over the expressive pixels. The question identifies separate human contributions.',
    ],
    [
      'Protection for the text alone because arranging generated material cannot create authorship',
      'Creative selection and arrangement may be protectable even when some underlying material is outside the claim.',
    ],
    'Human-authored expression and original arrangement can qualify. That does not automatically confer rights over individual machine-generated elements. Prompt detail by itself is insufficient.',
    copyright,
  ),
  q(
    'II.B',
    'claim substantiation',
    'existing-laws',
    'A US business advertises that its AI contract reviewer catches as many material errors as licensed attorneys. Its only study measures processing speed. Which evidence would most directly resolve the consumer-protection concern before running the claim?',
    'Representative head-to-head error detection results against the stated professional comparator',
    [
      'A review by attorneys confirming that the training documents used appropriate legal vocabulary',
      'Appropriate vocabulary supports relevance of the source materials. It never measures whether the system catches material errors.',
    ],
    [
      'Published customer satisfaction results from users who previously employed a licensed attorney',
      'Customers may prefer speed or price. Their satisfaction cannot establish performance against a licensed professional on comparable work.',
    ],
    [
      'An audit verifying that most output clauses reproduce language found in attorney-drafted contracts',
      'A clause can sound like a lawyer wrote it while containing a consequential error. Textual similarity measures a different claim.',
    ],
    'An objective comparative claim needs evidence for the advertised comparison. Speed, appropriate language and satisfaction do not measure detection of material errors.',
    ftc,
  ),
  q(
    'II.B',
    'local hiring rules',
    'other-laws',
    'Assume New York City Local Law 144 applies to an employer’s automated screening system and its candidates. The vendor supplies an independent bias audit completed eight months ago that satisfies the audit criteria. Which remaining steps directly address the law?',
    'Make the required bias audit summary publicly accessible and provide prescribed advance notices.',
    [
      'File the individual scores with the city and give unsuccessful candidates an adverse action letter.',
      'The law’s audit and notice rules concern transparency before use. Filing personal scores and sending rejection letters misses those duties.',
    ],
    [
      'Obtain affirmative consent from every applicant and publish the software’s model parameters.',
      'Publishing model parameters and collecting consent would still leave the prescribed audit summary and advance notices missing.',
    ],
    [
      'Repeat the audit internally before each vacancy and disclose the results on written request.',
      'The problem already gives you a qualifying recent audit. Internal repetition and disclosure on request do not satisfy the public summary requirement.',
    ],
    'The city requires a qualifying recent audit, public availability of specified information and prescribed notices. An audit by itself does not complete the employer’s obligations.',
    local,
  ),
  q(
    'II.C',
    'workplace emotion inference',
    'ai-act-risk',
    'In an EU workplace, a system infers employees’ emotional states from facial movements during routine performance reviews. It is unrelated to health or safety. Which proposed change addresses the Article 5 prohibition most directly?',
    'Remove biometric emotion inference from the performance review process.',
    [
      'Obtain express opt-in consent and document an equivalent manual alternative.',
      'Consent is not one of the specified medical or safety exceptions. The activity remains a routine workplace assessment.',
    ],
    [
      'Limit managers to aggregate emotion scores derived from individual employee inferences.',
      'Aggregation happens after individual emotions have been inferred. Restricting the displayed output leaves that underlying use intact.',
    ],
    [
      'Require two human reviewers to confirm any decision influenced by an emotional score.',
      'Reviewers may reduce reliance on the output. The prohibited inference has already happened before either reviewer intervenes.',
    ],
    'The prohibited practice is the workplace emotion inference itself, subject to the specific medical or safety exception. Consent, aggregation after inference and human review do not create that exception.',
    eu(5),
  ),
  q(
    'II.C',
    'open model obligations',
    'ai-act-duties',
    'A provider releases a non-systemic general-purpose AI model that satisfies the EU AI Act Article 53(2) free and open-source conditions. Which obligations in Article 53(1) remain despite that exception?',
    'An EU copyright compliance policy and a sufficiently detailed public training-content summary',
    [
      'Technical documentation for authorities and integration instructions for downstream providers',
      'These are the documentation and downstream information duties covered by the exception in Article 53(2). Look at the remaining subparagraphs.',
    ],
    [
      'Integration instructions for downstream providers and an annual incident register for the AI Office',
      'Integration information is within the exception. Article 53(1) does not replace it with an annual incident register.',
    ],
    [
      'Standardized adversarial testing and a public list of model weights and training records',
      'Adversarial testing is associated with systemic risk. A training-content summary also differs from releasing individual records.',
    ],
    'Article 53(2) provides a limited exception for points (a) and (b). The copyright policy and sufficiently detailed training-content summary in (c) and (d) remain.',
    eu(53),
  ),
  q(
    'II.C',
    'systemic model incidents',
    'ai-act-duties',
    'A general-purpose model with systemic risk causes a serious incident. Under EU AI Act Article 55, which reporting obligation is specific to this provider in addition to documenting the incident?',
    'Report relevant facts and possible corrective measures to the AI Office and, where appropriate, national authorities without undue delay.',
    [
      'Send a causal analysis to the downstream deployer, then notify the AI Office after the corrective measures have been validated.',
      'The initial report can include possible corrective measures. Waiting until their validation is complete can delay mandatory reporting.',
    ],
    [
      'Notify the data protection authority within 72 hours, including when the incident involved no processing of personal data.',
      'This imports a personal-data breach rule into a separate systemic-risk incident regime. The incident need not involve personal data.',
    ],
    [
      'Notify each national market surveillance authority of the facts, effects and corrective actions at the next conformity review.',
      'Waiting for a periodic review misses the prompt reporting duty and leaves the AI Office out of the reporting channel.',
    ],
    'Article 55 assigns systemic-risk model providers a specific incident communication route. A privacy breach deadline is a different regime, and full remediation need not precede reporting.',
    eu(55),
  ),
  q(
    'II.C',
    'notice and labeling',
    'other-laws',
    'Under South Korea’s AI Basic Act Article 31 framework, a covered service clearly labels each generated image on download. Users learn that the service uses generative AI for the first time when the image appears. What distinct obligation most directly remains?',
    'Provide users advance notice that the service operates using generative AI.',
    [
      'Provide the complete model training inventory with each generated image.',
      'A training inventory addresses inputs to development. The problem concerns whether someone knows they are about to use generative AI.',
    ],
    [
      'Obtain an individual opt-in to AI processing after the initial image is produced.',
      'An action after the first output is too late to give advance notice. Agreement and information also serve different purposes.',
    ],
    [
      'Give every user a technical account of the model’s inference steps upon request.',
      'A later explanation of technical details would leave the person unaware of AI use at the point of entry.',
    ],
    'The Ministry distinguishes prior notice about a service from marking generated output. Satisfying an output-labeling requirement does not necessarily inform users before use.',
    kr,
  ),
  q(
    'II.C',
    'interactive transparency',
    'ai-act-duties',
    'A vendor supplies a chatbot that impersonates a human reservations clerk. It is designed to interact directly with consumers. The use of AI is not obvious to a reasonable user, and no exception applies. Which measure best addresses the provider’s Article 50(1) duty under the EU AI Act?',
    'Design the interface to disclose the interaction with an AI system by the first exchange.',
    [
      'Require the customer to disclose its use of AI when a consumer requests a transcript.',
      'A transcript request happens after the conversation has begun and may never happen at all.',
    ],
    [
      'Tag each generated response with machine-readable metadata for downstream detection.',
      'A machine-readable marker can help with output detection. A person interacting with the clerk still needs intelligible notice.',
    ],
    [
      'Give the operator a conformity file explaining the conversational model and its limitations.',
      'Technical information for an operator helps integration. The consumer at the other end of the chat still thinks the clerk is human.',
    ],
    'Direct-interaction disclosure informs the person by the first interaction. Machine-readable marking serves a different purpose. Operator documentation alone does not tell the consumer.',
    eu(50),
  ),
  q(
    'II.D',
    'governance standards',
    'standards',
    'A procurement group wants auditable requirements for how an organization establishes, maintains and continually improves an AI management system. It separately plans an assessment of a particular deployment. Which reference best serves the first purpose?',
    'ISO/IEC 42001',
    [
      'ISO/IEC 42005',
      '42005 helps assess the impacts of a particular AI system. That fits the second project in the question.',
    ],
    [
      'ISO/IEC 22989',
      '22989 aligns vocabulary and concepts. A glossary cannot supply auditable requirements for how an organization manages AI.',
    ],
    [
      'ISO/IEC 23894',
      '23894 helps teams manage AI risk. The request is for requirements covering the organization’s whole management system.',
    ],
    '42001 specifies management system requirements. 42005 addresses system impacts, 22989 concepts and terminology, and 23894 risk guidance. A management system audit does not itself certify a particular output.',
    'https://www.iso.org/standard/42001',
  ),
  q(
    'II.D',
    'OECD recommendations',
    'oecd-recs',
    'An adviser is separating the OECD AI Principles directed at AI actors from recommendations directed at governments. Which item belongs in the government policy recommendations?',
    'Investing in AI research and development',
    [
      'Ensuring transparency and explainability',
      'Transparency and explainability is a values-based principle for AI actors. The question asks for a government policy recommendation.',
    ],
    [
      'Promoting robustness, security and safety',
      'Robustness, security and safety describes how AI systems should perform. It belongs among the principles for responsible stewardship.',
    ],
    [
      'Maintaining accountability for AI systems',
      'Accountability concerns the responsibilities of AI actors throughout the lifecycle. The policy list addresses government actions.',
    ],
    'Research investment is a national policy recommendation. The other three are values-based principles. Both lists matter, but they address different types of action.',
    principles,
  ),
  q(
    'II.D',
    'context before metrics',
    'nist-oecd',
    'A team is establishing intended use, users, local norms and the ways affected nonusers could be harmed. It has not selected test methods or ranked treatments. Which NIST AI RMF function best matches the work?',
    'Map',
    [
      'Manage',
      'Manage prioritizes risks and decides what to do about them. The team is still discovering whom a decision could affect.',
    ],
    [
      'Govern',
      'Govern establishes the organization’s policies, responsibilities and culture. This task is tied to one specific use and its context.',
    ],
    [
      'Measure',
      'Measure evaluates risk using selected methods and metrics. The team is still deciding what needs evaluation.',
    ],
    'Map characterizes context and risks. Govern establishes cross-cutting policy and accountability, Measure evaluates risks, and Manage prioritizes and responds to them.',
    rmf,
  ),
];
