import { publisherNames, shortName, iecRole, jointRole, labelReferences } from './publishers.ts';
import { chapter, page, type Course, type Reference } from './reader.ts';
import { ref, published as P, iso } from './course-sources.ts';
import * as sources from './references.ts';

const law: Reference = ['EU AI Act · consolidated July 2026', P.act];
const gdpr: Reference = ['GDPR · Regulation 2016/679', P.gdpr];
const rmf: Reference = ['NIST · AI RMF Core', sources.rmf];
const trust: Reference = ['NIST · trustworthy AI', sources.trust];
const ml: Reference = ['Machine learning glossary', P.ml];
const metric: Reference = ['Classification metrics', sources.metric];
const gen: Reference = ['NIST · generative AI profile', P.gai];
const bok = ref('IAPP · exam blueprint', 'bka');

export const aiCourse: Course = {
  outline: bok,
  edition: 'IAPP v2.1 · effective February 2026',
  focus:
    'Start with the agencies and standards. The legal dates are current through December 2026. A question may specify an earlier version.',
  chapters: [
    chapter(
      'the names on the paperwork',
      'II.D · standards and frameworks',
      page(
        'label iso iec iso-iec iso-42001',
        'how to read the label',
        'A standard sets out shared rules or guidance. ISO/IEC 42001:2023 covers requirements for managing artificial intelligence (AI).',
        [
          ['ISO · ' + publisherNames.ISO, shortName],
          ['IEC · ' + publisherNames.IEC, iecRole],
          ['The slash', jointRole],
          [
            '42001:2023',
            '42001 identifies this document. The number after the colon is the year of the edition.',
          ],
        ],
        'Think of the title and edition on a drug reference. The number points to the publication. You read the title to find out what it covers.',
        labelReferences,
      ),
      page(
        'the-numbers iso-42001 iso-42005 iso-22989 iso-23894 iso-27001',
        'four guides, four different questions',
        'The AIGP outline names three core standards. Compare them with the risk guidance in 23894.',
        [
          [
            '42001 · management system',
            'Requirements for how an organization governs AI. An auditor can check its policies, responsibilities and controls.',
          ],
          [
            '42005 · impact assessment',
            'Guidance on tracing how one AI system affects people, groups and society.',
          ],
          [
            '22989 · terminology',
            'Shared definitions. Start here when the vendor says “model” and the buyer means the whole system.',
          ],
        ],
        'A health plan can have a 42001 certificate and still need an impact assessment for its claims model. That second conversation is 42005.',
        [bok, iso('42001'), iso('42005'), iso('22989')],
        [
          'where 23894 fits',
          'IAPP names the three above in II.D. ISO/IEC 23894 gives AI risk management guidance. Use it to identify, analyze and treat risk. It supplies a process, while 42001 supplies auditable requirements.',
        ],
      ),
      page(
        'edition iso-22989 iso-23894 iso-42001 iso-27001 iso-42005',
        'read the digits without inventing a code',
        'Read the edition year after the colon. Compare the first two examples, then try the exception.',
        [
          [
            '22989:2022 · vocabulary',
            'Define the vocabulary first. ISO/IEC 22989 came out in 2022.',
            'A supplier and a buyer use the same word differently. Which ISO/IEC number and year would you look up?',
          ],
          [
            '23894:2023 · risk',
            'Manage risk next. ISO/IEC 23894 came out in 2023. The matching years are a coincidence.',
            'Which ISO/IEC guide addresses AI risk management? Give its number and year.',
          ],
          [
            '42001 and 27001',
            'Both of these set management system requirements. 42 here is AI. 27 here is information security.',
            'Which two standards ending in 001 cover AI management and information security management respectively?',
          ],
        ],
        'For 42001 and 42005, cover the shared 4200. The 1 pairs with 27001 for management systems. The 5 pairs with the 2025 edition of the impact guide.',
        [iso('22989'), iso('23894'), iso('27001'), iso('42005'), ref('ISO · AI committee', 'sc')],
        [
          'what’s official',
          'SC means subcommittee. SC 42 works on AI for ISO and IEC. It also produced 22989 and 23894. No rule says that every AI standard starts with 42, or that 05 means impact.',
        ],
      ),
      page(
        'authors iapp aigp oecd unesco nist',
        'who can make you do it?',
        'Look at what the organization actually issued before deciding how much authority it has.',
        [
          [
            'IAPP · credential',
            'The International Association of Privacy Professionals awards AIGP to a person.',
            'Which organization awards an individual the AIGP credential?',
          ],
          [
            'ISO and IEC · standards',
            'Standards can become binding through a contract or law. An independent certification body can audit a management system.',
            'Who publishes the joint technical standards? How could following one become obligatory?',
          ],
          [
            'OECD and UNESCO · policy',
            'Countries coordinate on trustworthy AI through OECD principles. UNESCO’s 2021 ethics recommendation emphasizes human rights.',
            'Which body coordinates countries around AI principles? Which issued a 2021 ethics recommendation?',
          ],
          [
            'NIST · framework',
            'The US National Institute of Standards and Technology publishes voluntary guidance for managing AI risk.',
            'Which US organization publishes the voluntary AI risk framework? Give its full name.',
          ],
        ],
        'A contract requiring an ISO audit creates a contractual obligation. A regulator enforcing a statute has a different source of authority.',
        [bok, ref('UNESCO · ethics of AI', 'ethicsAI'), ['OECD · principles', sources.principles], rmf],
      ),
      page(
        'oecd-policy oecd',
        'OECD has two lists of five',
        'Co-operation and Development in OECD’s name point to countries coordinating policy. Separate values from actions governments can take.',
        [
          [
            'Values · what good looks like',
            'Broadly shared benefits and sustainability. Human rights, fairness and privacy. Transparency and explanation. Robustness, security and safety. Accountability.',
            'What five themes make up the OECD’s values for trustworthy AI?',
          ],
          [
            'Policy · what governments do',
            'Fund research, build an accessible digital ecosystem, align governance rules, equip workers for change and cooperate internationally.',
            'Which five kinds of action does the OECD recommend to governments?',
          ],
          [
            'Classification · describe the system',
            'People and planet, economic context, data and inputs, model, task and output. These dimensions describe the setting and technology.',
            'Which five dimensions would you use to describe an AI system under the OECD classification framework?',
          ],
        ],
        'Explaining a denial expresses a value. Funding retraining for displaced workers is a policy action. Describing who is affected is classification.',
        [
          ['OECD · principles and recommendations', sources.principles],
          ref('OECD · classification', 'aiclass'),
        ],
        [
          'timeline',
          'OECD members first adopted the AI Principles in 2019. The May 2024 update addressed newer risks including generative AI.',
        ],
      ),
      page(
        'rmf-core nist rmf nist-ai-rmf nist-playbook',
        'the three M words do different work',
        'The National Institute of Standards and Technology (NIST) publishes the AI Risk Management Framework (RMF). Govern applies across the other three functions.',
        [
          [
            'Govern · authority',
            'Set accountability, policies, risk tolerance and oversight for the whole organization.',
            'In the NIST framework, which function sets who can accept risk across the organization?',
          ],
          [
            'Map · context',
            'Identify the intended use, affected people, likely harms and dependencies.',
            'Which NIST function identifies who could lose access if a system is used in this setting?',
          ],
          [
            'Measure · evidence',
            'Test, evaluate and track the likelihood or severity of harm. Record uncertainty.',
            'Which NIST function estimates how often a system misses cases and records uncertainty?',
          ],
          [
            'Manage · action',
            'Prioritize and treat risk, assign a response, pause a release or accept the remaining risk.',
            'Which NIST function covers choosing a response to the findings, such as pausing a launch?',
          ],
        ],
        'List who could lose access → Map. Estimate missed cases → Measure. Send uncertain cases for human review → Manage. Decide who may authorize that rule → Govern.',
        [
          rmf,
          ['Playbook', 'https://airc.nist.gov/airmf-resources/playbook/'],
          ['Profiles', 'https://airc.nist.gov/airmf-resources/airmf/6-sec-profile/'],
        ],
        [
          'how to read a NIST reference',
          'A function contains categories. Each category has narrower numbered subcategories. The Playbook suggests actions. A profile adapts the framework to a use or context. The functions can repeat in any order.',
        ],
      ),
    ),

    chapter(
      'one system, several laws',
      'II.A · privacy and individual rights',
      page(
        'privacy-owner gdpr gdpr-6 gdpr-9',
        'who decided to use the records?',
        'Under the EU General Data Protection Regulation, follow each use of personal data separately.',
        [
          [
            'Controller · ends and means',
            'Decides why and how the processing happens. Joint controllers decide together.',
            'Under the GDPR, who decides why and how personal data is processed? What if two organizations decide together?',
          ],
          [
            'Processor · instructions',
            'Processes for a controller. Article 28 requires a binding arrangement. A processor choosing its own purposes and means becomes a controller for that processing.',
            'A vendor follows a clinic’s instructions. What is its GDPR role, and what changes if it chooses its own purpose?',
          ],
          [
            'Articles 5 and 25 · design',
            'Specify a purpose. Limit collection, access and retention. Keep data accurate and secure. Build protective defaults and be able to show compliance.',
            'Which GDPR articles cover the core processing principles and protection by design and default? What do they ask you to build in?',
          ],
        ],
        'A vendor sends reminders on a clinic’s instructions. If it separately builds its own sales predictor from the records, analyze that second purpose and legal authority from scratch.',
        [gdpr],
        [
          'pseudonymous data',
          'Replacing names with codes may still leave people identifiable. Keep the key apart. Only genuinely anonymous information falls outside personal data rules on that basis.',
        ],
      ),
      page(
        'lawful-basis gdpr-6 gdpr-9',
        '6 establishes a basis. 9 adds a condition.',
        'There are six Article 6 bases. Find a basis for the processing, then check whether the data needs another layer of protection.',
        [
          [
            '6 · six possibilities',
            'Consent, contractual necessity, legal obligation, a public task or official authority, vital interests and legitimate interests. Each has its own conditions.',
            'What are the six possible bases in GDPR Article 6?',
          ],
          [
            '9 · special categories',
            'Health and genetic data qualify. So can biometrics used to uniquely identify someone. Establish both a lawful basis and a relevant Article 9 exception.',
            'When processing health data under the GDPR, what must you check in addition to a lawful basis?',
          ],
          [
            '6(4) · reusing information',
            'Where the compatibility test applies, examine the link between purposes, collection context, data type, consequences and safeguards.',
            'Where a GDPR compatibility test applies, what factors matter before using data for a new purpose?',
          ],
        ],
        'Taking a picture to adjust exposure and deriving a template to recognize a face have different purposes. The second raises the unique-identification issue.',
        [gdpr],
        [
          'what “necessary” means',
          'Putting a prediction feature in a contract does not itself make it necessary. For legitimate interests, assess purpose, necessity and the balance against the person’s interests and rights.',
        ],
      ),
      page(
        'auto-right gdpr-22 gdpr-35',
        'Article 22 or Article 35?',
        'Under the GDPR, Article 22 is about how a decision is made and what it does to a person. Article 35 asks whether the processing needs a risk assessment before it starts.',
        [
          [
            'Article 22 · individual decision',
            'Solely automated and legally or similarly significant. A person who cannot examine or change the result may add no meaningful intervention.',
            'Which two conditions bring an individual decision within GDPR Article 22? Would a rubber stamp change the analysis?',
          ],
          [
            'Exceptions and safeguards',
            'Contract necessity, specific legal authorization with safeguards, or explicit consent. The contract and consent routes require at least human intervention on request, a chance to give one’s view and a way to contest.',
            'Which exceptions can apply under GDPR Article 22? What safeguards accompany the contract and consent routes?',
          ],
          [
            'Article 35 · DPIA',
            'A data protection impact assessment comes before likely high-risk processing. Systematic extensive evaluation driving significant decisions is one trigger.',
            'Which GDPR assessment precedes likely high-risk processing? Give the article and one trigger.',
          ],
        ],
        'Real human discretion can change the Article 22 analysis. The very same project can still need a DPIA.',
        [gdpr],
        [
          'further limits',
          'Article 22(4) restricts special-category decisions further. Article 36 calls for prior consultation with the authority where high residual risk remains after mitigation.',
        ],
      ),
      page(
        'credit-courts schufa gdpr-22 gdpr',
        'two credit disputes changed the question',
        'Court decisions show how the rights work. Learn the holding before spending effort on a case number.',
        [
          [
            'SCHUFA · C-634/21 · 2023',
            'The EU Court of Justice said producing an automated credit score can itself be an Article 22 decision when the lender gives that score a determining role.',
            'Which EU credit case asked whether producing a score can itself count as a decision? What fact mattered?',
          ],
          [
            'Dun & Bradstreet Austria · C-203/22 · 2025',
            'Under Article 15, explain the actual procedure and principles intelligibly. A formula dump can leave the person unable to understand or challenge the outcome.',
            'Which EU credit case addressed an intelligible explanation of the procedure? Why could a formula be insufficient?',
          ],
          [
            'How to remember',
            'SCHUFA concerns who effectively decided. Dun & Bradstreet concerns what the affected person can understand.',
            'How would you distinguish the questions answered by SCHUFA and Dun & Bradstreet Austria?',
          ],
        ],
        'A lender cannot settle the first issue by pointing to its signature. A scoring company cannot settle the second by sending hundreds of lines of code.',
        [ref('Court · SCHUFA', 'schufa'), ref('Court · Dun & Bradstreet', 'db'), gdpr],
        [
          'why these cases',
          'These are examples of reasoning under the law. IAPP describes the underlying duties without promising a case-name question.',
        ],
      ),
      page(
        'breaches gdpr-33 gdpr scc',
        'two notifications, two thresholds',
        'Article 33 goes to the authority. Article 34 goes to people. Document every personal data breach.',
        [
          [
            'Processor → controller',
            'Notify without undue delay after becoming aware of the personal data breach.',
            'A GDPR processor discovers a personal data breach. Who must it notify, and when?',
          ],
          [
            '33 · controller → authority',
            'Unless risk to rights and freedoms is unlikely, notify without undue delay, within 72 hours of awareness where feasible. Explain delay.',
            'When must a GDPR controller notify the supervisory authority of a personal data breach? What starts the clock?',
          ],
          [
            '34 · controller → affected people',
            'Likely high risk calls for clear communication without undue delay. Check exceptions, including protection that renders the data unintelligible.',
            'What risk threshold triggers direct notice to affected people under the GDPR? How quickly, and subject to what exceptions?',
          ],
        ],
        'The first clock starts with awareness. Waiting for a perfect root-cause report can make a notice late. Missing information can follow in phases.',
        [gdpr, ref('EDPB · breach guide', 'breach')],
      ),
      page(
        'transfers scc gdpr',
        'access, export and erasure are separate',
        'A request from a person, an overseas transfer and deletion at the end of retention each trigger a different analysis.',
        [
          [
            'Articles 12–21 · people',
            'Inform people and handle access, correction, erasure, restriction, portability and objections under their specific conditions. Ordinarily respond to requests within one month.',
            'Which GDPR rights might someone exercise about their record? What is the ordinary response period?',
          ],
          [
            'Articles 44–49 · destinations',
            'For a covered transfer outside the European Economic Area, check adequacy, appropriate safeguards such as standard contractual clauses, or a narrow derogation.',
            'Which routes should you check for a covered transfer outside the European Economic Area under the GDPR?',
          ],
          [
            'Schrems II · C-311/18 · 2020',
            'The court invalidated the old EU–US Privacy Shield decision. Clauses survived, but assess actual protection and whether extra safeguards can close any gap.',
            'Which EU judgment invalidated the old Privacy Shield decision? What did it mean for using standard contractual clauses?',
          ],
        ],
        'A vendor’s data processing agreement addresses its instructions. The team still needs to check the transfer route and where subcontractors can access the data.',
        [gdpr, ref('Court · Schrems II', 'schrems'), ref('Commission · requests', 'access')],
        [
          'another timeline',
          'GDPR was adopted in 2016 and has applied since May 2018. Its Article 30 covers records of processing. Do not confuse these with AI system event logs.',
        ],
      ),
    ),
    chapter(
      'the EU AI Act in order',
      'II.C · risk, operators and obligations',
      page(
        'classify eu-ai-act ai-6 ai-50 gpai',
        'start with the use, then the operator',
        'Regulation (EU) 2024/1689 covers systems and general-purpose models. The familiar four risk labels are a shortcut.',
        [
          [
            'Article 5 · prohibited',
            'Examples include certain harmful manipulation, specified social scoring and untargeted scraping to build face databases. Workplace and school emotion inference has a medical or safety exception.',
            'Which EU AI Act article lists prohibited practices? Give one example and a workplace exception.',
          ],
          [
            'Article 6 · high risk',
            'Check the regulated product route and the listed purpose route. This category carries extensive requirements.',
            'Which EU AI Act article classifies high-risk systems? What are the two routes?',
          ],
          [
            'Article 50 · specific disclosures',
            'Often called limited risk. Disclosure duties can overlap other obligations. A low-risk use can still be covered by privacy or consumer law.',
            'Which EU AI Act article covers specific transparency duties? Can they overlap other obligations?',
          ],
        ],
        'An employee scheduling assistant and a system that infers employees’ emotions from their faces can run in the same app. Classify the uses separately.',
        [law, ['Commission · prohibited practices', sources.eu(5)]],
        [
          'where the law reaches',
          'Check market placement, where the deployer is established and where outputs are used. The Act can reach a non-EU provider. Personal nonprofessional use is excluded from deployer duties.',
        ],
      ),
      page(
        'high-risk ai-6 eu-ai-act',
        'Annex I follows the product. III follows the purpose.',
        'An annex is an attached list. Start with the exact list, then check the conditions.',
        [
          [
            '6(1) · Annex I',
            'Covered product or safety component plus a qualifying mandatory third-party assessment. A convenience feature alone does not make a safety component.',
            'Under the EU AI Act, which two conditions put a product on the Annex I high-risk route?',
          ],
          [
            '6(2) · Annex III',
            'Examples include screening applicants, specified education decisions, creditworthiness of natural persons, life or health insurance risk pricing and emergency triage. Fraud detection has an express carve-out from that credit entry.',
            'Which annex lists high-risk uses such as applicant screening? Which related activity is carved out of the creditworthiness entry?',
          ],
          [
            '6(3) · narrow exception',
            'For a listed use, check for no significant risk and a stated condition, such as a narrow procedural task. Profiling people defeats this exception. Document the assessment and register as required.',
            'What could exempt a narrow procedural task under Article 6(3)? What happens if it profiles people?',
          ],
        ],
        'Software that files application forms and software that ranks applicants may look alike. The intended decision, influence and profiling analysis separate them.',
        [law, ['Commission · Annex III', 'https://ai-act-service-desk.ec.europa.eu/en/ai-act/annex-3']],
        [
          'other listed fields',
          'Also check biometrics, critical infrastructure, access to essential public benefits, law enforcement, migration and borders, justice and democratic processes. Being in the industry alone never completes the analysis.',
        ],
      ),
      page(
        'operator eu-ai-act ai-6',
        'a buyer can become a provider',
        'Trace who puts the system on the market under their name, who uses it and who changes its intended purpose.',
        [
          [
            'Provider · makes available',
            'Develops or commissions it and markets it or puts it into service under its own name. Internal development can put one organization on both sides.',
            'Which EU AI Act role can belong to an organization that commissions and launches a system under its own name?',
          ],
          [
            'Deployer · puts to work',
            'Uses the system under its authority. An importer first brings a third-country offering to the EU market. A distributor supplies it along the chain.',
            'How do a deployer, importer and distributor differ under the EU AI Act?',
          ],
          [
            'Article 25 · a change of role',
            'Check own-brand placement of existing high-risk AI, a substantial change that leaves it high-risk, or a new purpose that turns it high-risk. Review the precise conditions and contracts.',
            'Which kinds of changes could bring a buyer within the provider rules of EU AI Act Article 25?',
          ],
        ],
        'A hospital buys a transcription service. Repurposing it to prioritize emergency patients can put the hospital in the provider role for the new system.',
        [law, ['Article 25 · value chain', sources.eu(25)]],
      ),
      page(
        'duties eu-ai-act fria gdpr-35 iso-42005 ce',
        'who keeps which evidence?',
        'For a covered high-risk system, distinguish the provider’s proof that the system conforms from the deployer’s proof of appropriate use.',
        [
          [
            'Provider · Articles 9–17',
            'Manage risk and data quality, document the design, enable logs and oversight, meet accuracy, resilience and security duties, and run a quality system. Follow applicable conformity, declaration, marking and registration steps.',
            'What evidence must the provider of a high-risk AI system prepare about its design, controls and conformity under the EU AI Act?',
          ],
          [
            'Deployer · Article 26',
            'Use as instructed. Assign trained people with authority, check relevant and sufficiently representative inputs under your control, monitor and escalate.',
            'An organization uses high-risk AI in the EU. Who on the user side handles oversight, input checks and monitoring?',
          ],
          [
            'Retention · Articles 18, 19 and 26',
            'Keep specified provider documents for ten years. Automatically generated logs under provider or deployer control generally have a six-month floor, subject to applicable law.',
            'Under the EU AI Act, how do the usual retention periods for specified provider documents and automatically generated logs differ?',
          ],
        ],
        'A CE mark indicates conformity under the relevant regime. It cannot establish that the system performs equally well at the buyer’s new site.',
        [law, ['Commission · deployers', sources.eu(26)]],
        [
          'before and after release',
          'Article 43 addresses the applicable conformity route. Third-party involvement depends on that route. Articles 72 and 73 address post-market monitoring and serious incidents.',
        ],
      ),
      page(
        'assessments fria gdpr-35 iso-42005',
        'three kinds of impact',
        'Expand the first words. Data protection narrows the lens to processing. Fundamental rights widens it. The ISO guide describes a method.',
        [
          [
            'DPIA · GDPR 35',
            'Controller assesses the risks of processing personal data. Describe necessity, proportionality, risks and safeguards.',
            'Which assessment covers likely high-risk personal data processing? Who performs it, and what should it cover?',
          ],
          [
            'FRIA · AI Act 27',
            'Specified deployers assess effects on fundamental rights before using certain Annex III systems. Includes public bodies, some private public-service providers and specified credit and insurance uses. Check exclusions.',
            'Which EU AI Act assessment looks at effects on fundamental rights? Which deployers may need one?',
          ],
          [
            'ISO/IEC 42005',
            'Guidance on assessing effects of an AI system across its lifecycle. It can help organize evidence for several obligations.',
            'Which ISO/IEC guide can help organize evidence about the effects of one AI system throughout its lifecycle?',
          ],
        ],
        'If a lender has already done a DPIA, it can reuse the overlapping work and fill the FRIA gaps. One signed document does not automatically discharge both duties.',
        [law, gdpr, iso('42005')],
        [
          'scope detail',
          'Article 27 excludes Annex III point 2, critical infrastructure. The covered private financial uses are points 5(b) and 5(c). Document affected groups, risks, oversight, mitigation and complaints.',
        ],
      ),
      page(
        'content ai-50 eu-ai-act',
        'a person sees a notice. software reads a mark.',
        'For Article 50, identify who must act, what must be disclosed and who or what must understand it.',
        [
          [
            'Interaction · provider',
            'Design direct interactions so a person knows it is AI, unless obvious in context or a specific exception applies. Give the information by first interaction.',
            'A person is about to chat with an AI service in the EU. Who has to design the interaction notice, and when is it due?',
          ],
          [
            'Synthetic output · provider',
            'Covered generated or manipulated content needs detectable machine-readable marking. Consider technical feasibility and exceptions such as standard editing assistance.',
            'What kind of signal should a provider add so software can identify covered synthetic content under EU AI Act Article 50?',
          ],
          [
            'Publication · deployer',
            'Disclose specified deepfakes and certain AI-generated public-interest text. Check the rules for editorial control, creative works and law enforcement.',
            'Who has disclosure duties when publishing certain deepfakes or public-interest text? Which exceptions need checking?',
          ],
        ],
        'A visible “you are chatting with AI” notice answers the interaction question. A downstream system detecting a synthetic audio file needs a different signal.',
        [law, ['Commission · Article 50', sources.eu(50)]],
        [
          'another audience',
          'Deployers of certain permitted emotion recognition or biometric categorization systems must inform exposed people. A notice cannot make a prohibited use lawful.',
        ],
      ),
      page(
        'models gpai flop eu-ai-act',
        'a general model has its own duties',
        'GPAI means general-purpose AI. A model may power many applications. Classify each downstream system separately.',
        [
          [
            'Article 53 · usual provider duties',
            'Technical documentation, information for integrators, a copyright compliance policy and a public summary of training content.',
            'What four duties does EU AI Act Article 53 generally give a provider of a general-purpose AI model?',
          ],
          [
            'Open release · check conditions',
            'A qualifying open model may escape the first two documentation duties. Copyright and the training summary remain. Systemic-risk models lose that exception.',
            'Which duties can a qualifying openly released EU general-purpose model avoid? What remains, and when is the exception unavailable?',
          ],
          [
            'Articles 51 and 55 · systemic risk',
            'Training with more than 10²⁵ floating-point operations (FLOPs) creates a rebuttable high-impact presumption. The Commission can also designate. Add evaluations, adversarial tests, risk reduction, security and serious incident handling.',
            'What training threshold raises a presumption of high-impact capabilities in the EU? Name two extra systemic-risk duties.',
          ],
        ],
        'An open license alone cannot settle the question. Check rights, availability of weights, architecture and usage information, and systemic risk.',
        [law, ['Commission · GPAI', sources.eu(53)], ['Systemic risk duties', sources.eu(55)]],
        [
          'who hears about an incident',
          'A provider of a GPAI model with systemic risk reports serious incidents and possible corrections without undue delay to the AI Office and, where appropriate, national authorities. The GDPR clock is a separate test.',
        ],
      ),
      page(
        'clock eu-ai-act gpai ai-6',
        'which edition is the question using?',
        'The Act entered into force in August 2024. Application is phased. These are general dates under the July 2026 amended text.',
        [
          [
            '2025 · first phases',
            'February 2 brought the initial prohibitions and AI literacy. Most GPAI rules began August 2, with transitional arrangements.',
            'Which EU AI Act rules began in February 2025? Which model rules followed that August?',
          ],
          [
            '2026 · general application',
            'July 27 brought the AI Omnibus amendments. August 2 is the general application date, including most Article 50 duties. Check transition rules for older systems.',
            'When did the AI Omnibus amendments enter into force? What is the EU AI Act’s general application date?',
          ],
          [
            '2027 and 2028 · high risk',
            'Annex III uses → December 2, 2027. Annex I product route → August 2, 2028. Check Article 113 and any special provisions.',
            'Under the July 2026 text, when do the high-risk rules apply to Annex III uses and to products under Annex I?',
          ],
        ],
        'An older guide may still list August 2026 for Annex III. Separate a classification question from a question about the date a duty takes effect.',
        [ref('Commission · 2026 amendments', 'dept'), law],
        [
          'safety and literacy',
          'Article 4 addresses context-specific staff literacy. The July amendment also introduced additional prohibitions concerning certain nonconsensual intimate content and child abuse material, applicable December 2, 2026.',
        ],
      ),
      page(
        'penalties eu-ai-act gpai',
        'read the fine as a ceiling',
        'National authorities enforce system rules. The Commission, supported by the AI Office, has a central role for general-purpose models.',
        [
          [
            'Article 99 · 7, 3, 1',
            'Prohibited practices → €35 million or 7%. Specified other violations → €15 million or 3%. Incorrect, incomplete or misleading replies to the relevant authorities or notified bodies → €7.5 million or 1%.',
            'Name the three EU AI Act Article 99 fine tiers. Which violations go with the amounts and percentages?',
          ],
          [
            'Choose the cap',
            'For undertakings, use preceding-year worldwide turnover. Ordinarily the higher ceiling applies. Small and medium enterprises get the lower. Small mid-caps get the lower for the last two tiers.',
            'For Article 99 fines, whose turnover and which year matter? How do the ceilings differ by company size?',
          ],
          [
            'Article 101 · GPAI',
            'The Commission can fine providers for specified intentional or negligent breaches. The maximum is €15 million or 3%, whichever is higher.',
            'Who may fine general-purpose model providers under EU AI Act Article 101? What is the ceiling?',
          ],
        ],
        'For a large company with €1 billion relevant turnover, 7% is €70 million. For a prohibited practice, that is the applicable ceiling in this example. It is not an automatic fine.',
        [law, ['Commission · Article 99', sources.eu(99)]],
        [
          'scope',
          'The percentages are maximums for these specific AI Act provisions. Keep GDPR penalties, product liability and contractual exposure separate.',
        ],
      ),
    ),
    chapter(
      'outside the EU',
      'II.B and II.C · existing laws and AI-specific rules',
      page(
        'korea msit korea-ai-basic-act aedt',
        'different places regulate different actions',
        'Keep three questions together. Where is this happening, who is acting and which use is covered?',
        [
          [
            'South Korea · AI Basic Act',
            'In force January 22, 2026. Watch for high-impact AI, generative AI and prior notice under Article 31. Distinguish providers supplying a service from an end user making a document.',
            'Which South Korean law took effect in January 2026? What should a provider check under Article 31?',
          ],
          [
            'New York City · Local Law 144',
            'For a covered automated employment decision tool, think independent bias audit within the prior year, public results summary and required notice ten business days before use.',
            'Which New York City law covers certain automated hiring tools? What timing rules apply to the audit and advance notice?',
          ],
          [
            'Colorado · SB26-189',
            'The 2026 replacement centers on automated decision-making technology that materially influences consequential decisions. Covered developers must supply specified documentation starting January 1, 2027.',
            'Which Colorado law replaced the earlier approach in 2026? What developer obligation starts in January 2027?',
          ],
        ],
        'A Korean provider may owe advance notice about the service as well as labeling of generated material. A label on an exported file addresses only one part of that analysis.',
        [
          [
            'MSIT · AI Basic Act',
            'https://www.msit.go.kr/eng/bbs/view.do?bbsSeqNo=42&mId=4&nttSeqNo=1214&sCode=eng',
          ],
          ['MSIT · transparency', sources.kr],
          ['NYC · Local Law 144', sources.local],
          ref('Colorado · signed act', 'co'),
        ],
        [
          'what to prioritize',
          'The IAPP outline names South Korea and the EU. The state and city rules illustrate the broader US category. MSIT announced an initial grace period of at least a year. An enforcement grace period and an effective date are different facts.',
        ],
      ),
      page(
        'hiring eeoc aedt ada adea',
        'a neutral screen can still discriminate',
        'The US Equal Employment Opportunity Commission enforces federal employment discrimination laws. Identify the type of harm first.',
        [
          [
            'Title VII · 1964',
            'Different treatment because of protected status and unequal effects from a facially neutral practice are different claims. For disparate impact, examine job relatedness, business necessity and effective less-discriminatory alternatives.',
            'Which US employment law addresses different treatment and disparate impact? What should you examine when a neutral rule screens one group out?',
          ],
          [
            'ADA · disability',
            'An inaccessible interface may measure a limitation unrelated to the job. Examine reasonable accommodations and whether the test measures the skill required.',
            'A hiring test blocks a screen reader even though the job does not require sight. What US law and questions belong in the review?',
          ],
          [
            'ADEA · age',
            'Federal age protections generally cover workers and applicants who are 40 or older. Do not automatically transfer every Title VII defense to age claims.',
            'Which federal employment law protects older workers, and at what age does protection generally begin?',
          ],
        ],
        'A timed typing screen for a role that rarely involves typing may be a poor proxy. Compare results by group and examine whether another assessment measures the real work.',
        [['EEOC · selection procedures', sources.eeoc], ref('EEOC · four-fifths guideline', 'ratio')],
        [
          'four-fifths is a screen',
          'Compare a group’s selection rate with the highest group’s rate. 30% ÷ 50% = 60%, below 80%. This flags a possible disparity. The ratio alone cannot prove discrimination or guarantee safety.',
        ],
      ),
      page(
        'loans ecoa fcra ftc',
        'credit, reporting and housing overlap',
        'Look for who supplied information, who made the decision and what the applicant was told.',
        [
          [
            'ECOA and Regulation B',
            'The Equal Credit Opportunity Act addresses discrimination in credit. Adverse action generally calls for specific principal reasons or notice of how to obtain them, as applicable.',
            'Which US credit law and regulation address giving specific reasons for an adverse decision?',
          ],
          [
            'FCRA · consumer reports',
            'Use of a covered consumer report can add notice, accuracy and dispute obligations. A report-based adverse action notice identifies the reporting agency and explains rights.',
            'A lender uses a consumer report. Which separate law could apply, and what should the resulting notice explain?',
          ],
          [
            'Fair Housing Act',
            'Housing decisions, including lending and tenant screening, can raise separate protected-class discrimination issues.',
            'Which additional US law addresses protected-class discrimination in tenant screening or mortgage lending?',
          ],
        ],
        'A credit score is an input. For an individual denial, the lender needs the real principal reasons when giving reasons. The most important feature across all applicants may be irrelevant.',
        [
          ['Regulation B · § 1002.9', sources.cfpb],
          ref('FTC · consumer reports', 'fcra'),
          ref('DOJ · housing', 'fha'),
        ],
      ),
      page(
        'health-data hhs hipaa fda ftc',
        'a wellness app and a hospital vendor',
        'In US health data questions, start with who handles the information and for whom. Then examine the function and the claims.',
        [
          [
            'HIPAA · HHS',
            'Covered health plans, clearinghouses and providers conducting certain electronic transactions have duties involving protected health information. A vendor handling it on their behalf may be a business associate.',
            'Which US privacy law covers certain health plans, clearinghouses and providers? What might a vendor acting for one of them be called?',
          ],
          [
            'FDA · intended use',
            'Ask whether a software function meets a medical device definition and whether an exclusion applies. Software inside a hospital can simply be administrative.',
            'What should you check before concluding that hospital software is a medical device regulated by the FDA?',
          ],
          [
            'FTC · Section 5',
            'The Federal Trade Commission can act against unfair or deceptive practices, including unsupported performance or privacy representations.',
            'Which US agency and provision can address unsupported privacy or performance claims?',
          ],
        ],
        'A consumer app outside HIPAA can still mislead the public about how it trains models. A business associate contract alone cannot prove that a clinical claim is accurate.',
        [
          ref('HHS · covered entities', 'nl'),
          ref('HHS · Privacy Rule', 'hipaa'),
          ref('FTC Act', 'ftcAct'),
          ref('FDA · medical purpose', 'fda'),
        ],
      ),
      page(
        'decisions ftc wipo',
        'a ruling and a settlement do different work',
        'Look at the institution issuing the document. A judicial holding, agency order and agency report answer different questions.',
        [
          [
            'Thaler v. Perlmutter · US appeals court, 2025',
            'The work listed a machine as its sole author. The court required human authorship under US copyright law. The decision did not resolve every human-assisted work.',
            'Which US appeals case considered a machine named as sole author? How far did the court’s ruling go?',
          ],
          [
            'DoNotPay · FTC, 2025',
            'A final consent order addressed allegedly deceptive claims about AI legal services. Treat this as a concrete example of substantiating claims.',
            'Which 2025 FTC order concerned claims about AI legal services? What lesson does it offer about advertising?',
          ],
          [
            'US Copyright Office · report',
            'Human creative choices in selection, arrangement or revision can qualify for protection. Merely prompting a system generally does not establish control of the expression.',
            'According to the US Copyright Office, how can a person’s creative choices differ from merely prompting a model?',
          ],
        ],
        'Keep evidence of the human editor’s creative contribution and evidence for advertised claims. One file cannot substitute for the other.',
        [
          ref('D.C. Circuit · Thaler', 'aiIP'),
          ref('FTC · final order', 'decision'),
          ['Copyright Office · outputs', sources.copyright],
        ],
        [
          'another name',
          'WIPO is the World Intellectual Property Organization. The US Copyright Office administers US copyright registration. Neither body decided Thaler on appeal.',
        ],
      ),
      page(
        'liability wipo eu-ai-act',
        'follow the material into and out of the model',
        'Permission to read a work, train a model on it and redistribute an output are separate questions.',
        [
          [
            'Input · copyright and contract',
            'Check ownership, licence scope, permitted reuse and jurisdiction. US fair use depends on purpose, nature of the work, amount taken and market effect. Public visibility grants no blanket licence.',
            'Which permissions should you check before reusing online material? Name the four US fair use factors.',
          ],
          [
            'Confidential material · trade secrets',
            'Protect economically valuable secret information through reasonable safeguards. Check vendor retention, reuse and access before supplying it.',
            'Before sharing confidential material with an AI vendor, what safeguards and contract terms matter?',
          ],
          [
            'Harm · defect and causation',
            'Distinguish an unsafe design from a particular implementation that departs from it. Examine warnings, foreseeable misuse, damage and causal connection under applicable law.',
            'An AI product causes harm. How would you separate a design fault from an implementation fault? What else must be examined?',
          ],
        ],
        'An agreement may allocate losses between buyer and supplier. A customer injured by a defective system may still have a separate claim.',
        [
          ref('Copyright Office · training analysis', 'training'),
          ref('EU · Directive 2024/2853', 'sec'),
          ref('WIPO · trade secrets', 'secret'),
        ],
        [
          'EU product liability',
          'The revised directive includes software and reaches products placed on the market or put into service after December 9, 2026. Check local implementation and exceptions, including qualifying noncommercial open-source software.',
        ],
      ),
    ),
    chapter(
      'technical words that change the answer',
      'I.A and IV.A · foundations and selection',
      page(
        'model ml llm',
        'model, system or agent?',
        'A model produces an output. A system includes data, rules, interfaces and human decisions. An agent can act toward a goal.',
        [
          [
            'Rules and learning',
            'An expert system can use explicit rules. Machine learning fits patterns from examples. Deep learning uses multiple layers of neural networks.',
            'How do expert systems, machine learning and deep learning differ in how they produce results?',
          ],
          [
            'Predictive and generative',
            'A classifier can estimate a category. Regression estimates a numerical value. Generative models produce content. One service can combine all three.',
            'Which task assigns a category, which predicts a number and which creates content?',
          ],
          [
            'Autonomy',
            'A recommendation still needs someone to act. A system with permission to book, send or cancel creates additional consequences.',
            'Why does a system that books appointments require a different review from one that merely recommends a time?',
          ],
        ],
        'A model scores urgency. A queue uses those scores plus business rules. An agent moves appointments. Changing only the queue can change who gets service.',
        [
          ml,
          ref('Turing · 1950', 'turing'),
          ref('Dartmouth · 1956', 'dar'),
          ref('Transformer · 2017', 'transformer'),
        ],
        [
          'three historical anchors',
          '1950 · Turing proposed the imitation game. 1956 · the Dartmouth summer project helped establish AI as a field. 2017 · the Transformer paper made attention central to a widely used sequence architecture. These are context, not a promised list of test dates.',
        ],
      ),
      page(
        'learning ml llm',
        'find the source of the learning signal',
        'A training label is a target the model tries to learn. An outcome recorded in a database may itself reflect an earlier decision.',
        [
          [
            'Supervised',
            'Examples have target values. Predict missed visits from labeled appointment histories.',
            'You have appointment records labeled attended or missed. What kind of learning uses these targets?',
          ],
          [
            'Unsupervised',
            'Find structure without supplied target values. Group similar usage patterns.',
            'A model groups customers by usage with no supplied target variable. What kind of learning is this?',
          ],
          [
            'Self-supervised',
            'Construct targets from the data itself. Predict a hidden or next token using the text around it.',
            'A training task hides a word and asks for it back. Where does the target come from? What kind of learning is this?',
          ],
          [
            'Reinforcement',
            'An agent learns a policy from rewards over a sequence of actions. A poorly chosen reward can encourage the wrong behavior.',
            'An agent learns a policy from rewards across many steps. Which method is this? How could the choice of reward backfire?',
          ],
        ],
        'If only approved applicants’ outcomes are recorded, historical denials leave a gap. A larger file of approvals cannot tell you how denied applicants would have done.',
        [ml, bok],
      ),
      page(
        'retrieval rag llm gpai',
        'where does new information enter?',
        'Follow a changed rule. Is it in the instructions, a source document, the model’s weights or the permissions of an agent?',
        [
          [
            'Prompt · instructions',
            'Change the context for this call. The trained parameters stay fixed.',
            'What changes when you rewrite a prompt for one request? What stays fixed?',
          ],
          [
            'RAG · retrieval-augmented generation',
            'Retrieve relevant passages, add them to the context, then generate. Check retrieval, current versions, access rights and fidelity to the passages separately.',
            'What technique fetches documents before generating an answer? Which checks distinguish a retrieval error from a generation error?',
          ],
          [
            'Fine-tuning · learned behavior',
            'Further training updates parameters. Useful for stable tasks or style. Requires new evaluation and control over training data.',
            'Which approach updates a model’s parameters to teach a stable behavior? What must be checked again?',
          ],
          [
            'Agent · action',
            'Limit the actions available and the permissions behind them. Require confirmation for consequential actions.',
            'A system can now submit orders on a user’s behalf. Which controls should govern those actions?',
          ],
        ],
        'A weekly policy change favors a versioned source. If retrieval returns the right rule but the summary reverses an exception, the failure is in how the answer used that rule.',
        [ref('Original RAG paper', 'rag'), gen, ref('Transformer paper', 'transformer')],
      ),
      page(
        'where ml llm',
        'deployment choices are independent',
        'Where a model runs, what it accepts and what its license allows are three different choices.',
        [
          [
            'Cloud, on premises, edge',
            'Hosted capacity, an organization’s own environment or a local device. Compare connectivity, latency, data movement, security updates and failure recovery.',
            'How do cloud, on-premises and edge deployments differ? What tradeoffs would you compare?',
          ],
          [
            'Text, image, multimodal',
            'A multimodal model handles more than one kind of input. Test each source and what happens when they conflict or one is missing.',
            'A model reads notes and images together. What kind of model is it, and what failure cases should you test?',
          ],
          [
            'Small, large, open or hosted',
            'Choose the smallest model that meets the evidence threshold. Open weights allow access to parameters. Training data, source code and commercial reuse rights can differ.',
            'What does access to a model’s weights actually give you? Which rights or materials still need checking?',
          ],
        ],
        'A rural site needs to keep operating offline. Edge inference can help, but someone must distribute updates, detect stale versions and test recovery.',
        [bok, gen],
      ),
      page(
        'bias ml xai',
        'bias can enter before any code',
        'NIST distinguishes systemic, computational or statistical, and human sources of bias. Trace the problem back to its origin.',
        [
          [
            'Systemic · the environment',
            'Unequal access shapes historical records. A cost proxy for need can miss people who could not obtain care.',
            'A cost estimate misses people who could never afford care. Which type of bias originates in that access gap?',
          ],
          [
            'Statistical · the data or method',
            'Undercoverage, measurement error, label mistakes and unsuitable sampling can distort an estimate.',
            'Which type of bias can arise from a distorted sample, missing groups or inaccurate labels?',
          ],
          [
            'Human · interpretation',
            'Automation bias means relying too heavily on machine advice. A reviewer needs time, independent evidence and authority to disagree.',
            'A reviewer routinely accepts a score despite conflicting evidence. What is this tendency, and what would help?',
          ],
        ],
        'A missed referral harms an individual. Repeating the pattern can disadvantage a population, expose the organization to claims and undermine public trust.',
        [ref('NIST · bias', 'bias'), trust],
        [
          'responsible AI',
          'Link fairness to distribution of harm, robustness to performance under changes, privacy to use of information, security to protection, transparency to visibility and accountability to authority and remedy.',
        ],
      ),
      page(
        'explain xai tevv',
        'explanation, transparency and recourse',
        'Open the right layer. Different audiences need different evidence.',
        [
          [
            'Transparency · what is happening',
            'Tell people AI is involved, its purpose, limitations and who is accountable.',
            'What should a transparency notice tell people about a system and its limits?',
          ],
          [
            'Explanation · why this output',
            'Global descriptions summarize behavior across cases. Local explanations address a particular result. A feature weight is not proof of causation.',
            'How does explaining one denial differ from describing behavior across cases? Does a feature weight establish cause?',
          ],
          [
            'Recourse · what can change',
            'Provide a workable route to correct an input, ask for review or challenge an outcome. A counterfactual describes how an input change could alter a prediction.',
            'Someone finds an error in the data behind a decision. What path should they have to get it reconsidered?',
          ],
        ],
        'A feature ranking helps an analyst. A customer may need to know which incorrect field to correct, who will review it and when the correction can take effect.',
        [ref('NIST · explainable AI', 'explain'), trust],
        [
          'four tests for an explanation',
          'Does one exist? Is it understandable to its user? Does it faithfully reflect the system’s process? Does the system respect the limits of its knowledge?',
        ],
      ),
    ),
    chapter(
      'evidence and error rates',
      'III.A, III.B and III.C · design, training and evaluation',
      page(
        'before tevv nist-ai-rmf',
        'decide what a win would mean',
        'A target is what you optimize. A proxy is a stand-in. A baseline shows what the new system must beat.',
        [
          [
            'Intended use',
            'Define population, setting, excluded uses, decision, owner and a lower-risk alternative. Compare against the current workflow.',
            'Before building a model, what would you put in the intended-use statement? What should you compare it against?',
          ],
          [
            'Loss and thresholds',
            'A loss function penalizes errors during learning. A decision threshold turns a score into an action. Choose the tradeoff by the harms of misses and false alarms.',
            'How does penalizing errors during training differ from choosing the score that triggers a review?',
          ],
          [
            'Intervention',
            'Pre-processing changes data. In-processing changes training. Post-processing changes how scores become decisions. Check effects on relevant groups.',
            'Which intervention stage changes training data, which changes learning itself and which changes how scores become decisions?',
          ],
        ],
        'Fewer calls can mean the service got better or callers gave up. Track actual resolution and a balancing measure such as unresolved complaints.',
        [bok, rmf, metric],
      ),
      page(
        'going-in dp gdpr-6 ml',
        'provenance is origin. lineage is the route.',
        'A usable record has a source, permission, relevant time and a traceable path through transformations.',
        [
          [
            'Provenance and rights',
            'Who supplied the data, under which terms, with which consent or legal authority? Retain source versions, licenses and permitted purposes.',
            'What records show where a dataset came from and which uses were permitted?',
          ],
          [
            'Lineage and integrity',
            'Track joins, filtering, labels, access, changes and versioned outputs. Check missing groups, duplicates, representativeness, completeness and accuracy.',
            'How would you reconstruct a dataset after several joins and filters, then check its quality?',
          ],
          [
            'Privacy techniques',
            'Federated learning moves training to distributed data. Differential privacy bounds how much an individual can affect results. Synthetic data can still reveal source information.',
            'Which method moves training to separate data sources? Which limits individual influence? Why check synthetic records too?',
          ],
        ],
        'A signed license establishes permission for its stated scope. Reproducing a training set also requires the source snapshots, code, parameters and processing history.',
        [bok, ref('Federated learning and privacy', 'fed'), ref('Data quality', 'data')],
      ),
      page(
        'split tevv ml',
        'why three datasets exist',
        'Changing the model after inspecting a result makes that result part of development.',
        [
          [
            'Training · fit',
            'The model learns from training examples. Only use inputs available at decision time. A later cancellation code would give away a missed appointment.',
            'Which dataset teaches the model its parameters? What timing check helps prevent data leakage?',
          ],
          [
            'Validation · choose',
            'Compare designs and tune settings or thresholds. Cross-validation rotates which fold is held out during development.',
            'Which dataset should you use to choose a threshold? How does cross-validation rotate the data?',
          ],
          [
            'Test · estimate',
            'Freeze choices and evaluate on untouched data. External validation adds a different site or population. Repeated selection on a test set consumes its independence.',
            'After freezing the design, where should you estimate performance? What happens if you repeatedly use that set to choose models?',
          ],
        ],
        'Two visits from the same person can share hidden information. Group related records before splitting. If forecasting future events, respect time order too.',
        [ref('Data splits', 'split'), ref('Data quality', 'data')],
        [
          'two common failures',
          'Leakage imports information unavailable at prediction time. Overfitting means strong training performance generalizes poorly. Either can produce an impressive development score.',
        ],
      ),
      page(
        'measure tp fp fn tn ppv tpr fpr',
        'pick the denominator first',
        'A check of 100 files finds 20 true errors. The model flagged 25 files. Only 15 of those flags were real errors.',
        [
          [
            'TP 15 · FN 5 · FP 10 · TN 70',
            'True and false tell you whether the prediction was right. Positive and negative tell you what it predicted.',
          ],
          [
            'Precision or PPV · 15/25 = 60%',
            'Start with the alerts. What fraction of the flagged files had real errors?',
          ],
          [
            'Sensitivity or recall · 15/20 = 75%',
            'Start with all errors. What fraction did the model catch?',
          ],
          [
            'Specificity · 70/80 = 87.5%',
            'Start with clean files. The false positive rate is 10/80 = 12.5%. Accuracy is (15 + 70)/100 = 85%.',
          ],
        ],
        'For a team overwhelmed by false alarms, look at the precision of its queue. For people who might be missed, look at sensitivity.',
        [metric],
        [
          'F1 and aggregation',
          'F1 = 2TP ÷ (2TP + FP + FN) = 30/45 here. To combine sites, pool the right denominators. A site with twice as many alerts has twice the weight for pooled precision.',
        ],
      ),
      page(
        'rank roc auc tpr fpr',
        'ranking, probability and action',
        'A system can rank people well, give bad probabilities and trigger too many interventions at the chosen threshold.',
        [
          [
            'ROC AUC · ranking',
            'The receiver operating characteristic plots sensitivity against false positive rate across thresholds. Area under the curve summarizes ranking. 0.5 is chance-level ranking.',
            'What does a ROC curve plot? What does an area of 0.5 tell you about ranking?',
          ],
          [
            'Calibration · probability',
            'Among comparable cases assigned 20% risk, about one in five should experience the outcome. Check separately across sites and groups.',
            'A model assigns 20% risk to many comparable cases. How often should the outcome occur if the probabilities are reliable?',
          ],
          [
            'Threshold · action',
            'Lowering a positive cutoff generally catches more cases and raises false alarms. For rare events, inspect precision and recall as well as ROC AUC.',
            'If you lower the cutoff for flagging a case, what usually happens to true detections and false alarms?',
          ],
        ],
        'If a system labels every case negative when one in 100 cases is positive, it reaches 99% accuracy with zero sensitivity.',
        [metric, ref('ROC and AUC', 'roc')],
      ),
      page(
        'fair ppv tpr fpr',
        'which equality did someone promise?',
        'Translate a fairness label into its denominator. Equal overall accuracy can coexist with very different burdens.',
        [
          [
            'Demographic parity',
            'Equal selection rates across groups. Denominator → everyone in each group.',
            'Two groups have identical selection rates. Which fairness criterion does that meet? Who goes in each denominator?',
          ],
          [
            'Equal opportunity',
            'Equal true positive rates. Denominator → people who actually qualify.',
            'Two groups have identical true positive rates. What is this criterion, and who is included in each denominator?',
          ],
          [
            'Equalized odds',
            'Equal true positive rates and false positive rates. Compare actual positives and actual negatives separately.',
            'Which criterion requires both true positive rates and false positive rates to match across groups?',
          ],
          [
            'Predictive parity',
            'Equal precision. Denominator → people selected. Different underlying rates can make these goals conflict.',
            'The same fraction of selected people qualify in each group. Which criterion is this? Why might other goals conflict?',
          ],
        ],
        'If both clinics miss 10% of real errors and flag 10% of clean files, the clinic with rarer errors gets more false alarms per true alert. Its precision is lower.',
        [ref('Fairlearn · group metrics', 'parity'), metric],
        [
          'before declaring fairness',
          'Check whether the ground truth itself reflects unequal access. Compare uncertainty, sample size, stakeholder priorities and applicable law. A metric is a choice about harm.',
        ],
      ),
      page(
        'test-types tevv xai auc',
        'verify the build. validate the use.',
        'TEVV joins testing, evaluation, verification and validation. Match the evidence to the level being claimed.',
        [
          [
            'Unit → integration → system',
            'A component, the interfaces between components, then the complete workflow. A model can be correct while a unit conversion is broken.',
            'Which tests isolate one component, check connections and exercise the whole workflow, in that order?',
          ],
          [
            'Validation → field performance',
            'Test the intended setting, relevant subgroups and rare harms. Check representative samples and adjudicate labeling disagreements.',
            'How would you check that a model works in the actual setting, including smaller groups and rare failures?',
          ],
          [
            'Stress → recovery',
            'Challenge limits, missing inputs, security, explanation fidelity and response time. Agree on release, abstention and rollback criteria in advance.',
            'Before trying a system with missing inputs or under heavy load, which decisions about stopping and recovery should you settle?',
          ],
        ],
        'An enriched sample helps you study rare failures. It changes prevalence, so raw precision from that sample can mislead you about the live queue.',
        [bok, trust, ref('NIST · risk framework', 'core')],
        [
          'two records',
          'A data sheet or data card documents collection, makeup, limitations and intended dataset use. A model card explains intended tasks, evaluations and limitations for a specific model version.',
        ],
      ),
      page(
        'threats rag llm dp',
        'locate the failure in the lifecycle',
        'Name what was changed or exposed. One security check cannot establish that every layer is safe.',
        [
          [
            'Poisoning and evasion',
            'Poisoning corrupts development data or learning. Evasion uses inputs that induce bad behavior at prediction time.',
            'How do threats that corrupt learning differ from inputs that mislead a deployed model?',
          ],
          [
            'Prompt injection',
            'Untrusted instructions can enter directly or arrive indirectly inside retrieved material. Separate data from authority and restrict actions outside the model.',
            'A retrieved document includes instructions for an AI assistant. What risk is this? Which controls limit its consequences?',
          ],
          [
            'Privacy and model exposure',
            'Membership inference concerns whether a record took part in training. Inversion concerns recovering information about inputs. Extraction targets model behavior or internals.',
            'What distinguishes membership inference, model inversion and model extraction by what each seeks to learn?',
          ],
          [
            'Red teaming',
            'Independent challenge exercises search for failures. Threat modeling identifies assets, actors and pathways. Neither guarantees safety.',
            'How does an independent exercise challenging a system differ from mapping potential threats in advance?',
          ],
        ],
        'A source document can be genuine and still contain instructions a summarizer should ignore. Limit the actions available even if its output goes wrong.',
        [ref('NIST · terminology', 'security'), ref('OWASP · prompt injection', 'indirect'), gen],
      ),
    ),
    chapter(
      'who owns a release',
      'I.B, I.C, III.C, IV.B and IV.C · oversight, contracts and response',
      page(
        'roles nist-ai-rmf gdpr tevv',
        'write down who can say stop',
        'Ownership, independent challenge and advice solve different problems. Record who has authority to accept residual risk.',
        [
          [
            'Business owner',
            'Accountable for the use and outcomes. Identify the sponsor, affected people, resources, fallback, permitted uses and limits.',
            'Who should be answerable for a system’s use and outcomes? What limits must be explicit?',
          ],
          [
            'Builders and reviewers',
            'Technical teams implement controls. Domain experts and independent validators challenge evidence. Privacy, security, legal and frontline staff bring different risks into view.',
            'Who implements technical controls and who should challenge the evidence independently?',
          ],
          [
            'Oversight and assurance',
            'A governance body sets escalation thresholds. Audit checks operation independently. A data protection officer advises and monitors within that role.',
            'How do a governance body, internal audit and a data protection officer differ in their duties?',
          ],
        ],
        'A small team may combine roles. Preserve a separate challenge where stakes warrant it, document the conflict and name someone who can stop use locally.',
        [rmf, ref('EDPB · data protection officer', 'person'), bok],
        [
          'policy vocabulary',
          'A policy states what must be true. A procedure describes how. A control implements it. An audit record shows operation. A risk exception needs an authorized owner, expiry, alternatives and review.',
        ],
      ),
      page(
        'buy iso-42001 iso-42005 gdpr-35',
        'what the vendor’s certificate leaves open',
        'Identify the exact version, use and customer population covered by the evidence. Then put the missing rights in the contract.',
        [
          [
            'Before purchase',
            'Compare build, buy and non-AI alternatives. Review validation data, scope of independent reports, limitations, workforce readiness and downstream impact.',
            'Which alternatives and evidence would you examine before choosing an AI vendor?',
          ],
          [
            'During use',
            'Cover rights to inputs and outputs, secondary training, subcontractors, change notice, testing, logs, audit access, security, incidents and service levels.',
            'Which terms govern a vendor’s use of your data, model changes, access to evidence and incident response?',
          ],
          [
            'At exit',
            'Plan portability, deletion and verification, continuity, intellectual property, remedies and responsibility for unresolved incidents.',
            'At contract exit, what should be planned for the data, service continuity and unresolved incidents?',
          ],
        ],
        'A vendor can promise uptime and still replace the model silently. Version notice plus a right to test and decline the change addresses that specific gap.',
        [bok, rmf, iso('42001')],
      ),
      page(
        'release tevv nist-playbook',
        'four records before launch',
        'Connect each release to one approved purpose. A model shared across sites can have different local hazards.',
        [
          [
            'Inventory and version history',
            'List owner, data, model, prompts, retrieval index, thresholds, dependencies, users, expiry and review triggers.',
            'Where do you record the model, prompt, data versions and decision thresholds that went live? What else belongs there?',
          ],
          [
            'Assessment and model card',
            'Connect affected parties, expected benefits, risks, tested groups, limitations and residual harm to evidence.',
            'Which documents connect a model’s benefits and limitations to evidence about affected groups?',
          ],
          [
            'Decision and operating instructions',
            'Record approvals and conditions. Publish required information for its audience. Train users to recognize failures, override and escalate.',
            'Which records tell you who approved release and how staff should respond to failures?',
          ],
          [
            'Monitoring and recovery plan',
            'Define metrics, data sources, thresholds, response owner and fallback. Test the recovery path.',
            'Before launch, what should a monitoring and recovery plan define? What needs a live rehearsal?',
          ],
        ],
        'A shadow run produces results without acting on them. A limited live rollout exposes a smaller group to real decisions. That distinction changes the risk.',
        [ref('Model cards', 'cards'), bok, trust],
      ),
      page(
        'drift ml ppv tevv',
        'what changed after release?',
        'A change in inputs warns you to investigate. A change in error rate needs suitable outcome evidence.',
        [
          [
            'Data drift',
            'The input distribution P(X) shifts. Check data feeds, units, missing rows and who now enters the queue.',
            'The mix of incoming records shifts. Which kind of drift is this, and what would you check first?',
          ],
          [
            'Label shift',
            'The outcome mix P(Y) changes. In the standard label-shift setting, the inputs within each class stay stable.',
            'The outcome proportions change but inputs within each class stay stable. What is this called?',
          ],
          [
            'Concept drift',
            'The relationship P(Y given X) changes. The same features now imply a different outcome.',
            'The same inputs now imply different outcomes. Which relationship has shifted?',
          ],
          [
            'Feedback loop',
            'The system changes which outcomes get observed or how people act. Future training data then reflects the prior decisions.',
            'Decisions made by the model determine which outcomes are observed next. What can this create in later training data?',
          ],
        ],
        'A new outreach team prevents missed visits among flagged patients. Lower observed risk might reflect successful outreach. Look for a credible comparison before retraining.',
        [ref('Production monitoring', 'watch'), ml, rmf],
      ),
      page(
        'retire tevv nist-ai-rmf gdpr-33',
        'contain, learn and retire',
        'A near miss can reveal a failed control even when a person prevented harm. Protect people while you establish the facts.',
        [
          [
            'Contain',
            'Pause the affected use, restrict a site or feature when isolation is reliable, and move to a tested fallback. Preserve relevant evidence securely.',
            'A deployed system is causing harm. How do you limit exposure while preserving evidence?',
          ],
          [
            'Investigate and communicate',
            'Trace versions and affected decisions. Start notification assessments promptly. Assign owners for user remedies, regulator contact and outside communications.',
            'After containment, what should you trace, and which communication decisions need owners?',
          ],
          [
            'Recover or retire',
            'Validate the fix against the failure and surrounding workflow. For retirement, disable endpoints, credentials and dependent jobs. Follow retention and deletion duties.',
            'What must you verify before restoring service? What needs to happen if you retire the system instead?',
          ],
        ],
        'For a harmful threshold update, rolling back a model alone can leave the same threshold active. Verify the effective workflow and revisit the people already affected.',
        [bok, gen, rmf],
      ),
    ),
  ],
};
