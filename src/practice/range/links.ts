// Lightweight exact matches for the palette and term pages. Keep answer keys
// and the full practice catalog out of the global search bundle.
export const routes: [string, string, ...string[]][] = [
  ['code-branch','Git branches','git','merge','merge conflict','fast forward','branch','git branch','commit'],
  ['code-review','pull requests','pull request','code review','continuous integration','CI/CD'],
  ['code-data','SQL joins','SQL','left join','join','count(*)','inner join'],
  ['code-api','request retries','idempotency','idempotent','API','HTTP','REST API','retry'],
  ['code-cache','cache hits','cache','cache hit','caching','TTL','cache miss'],
  ['code-reliability','error budgets','SLO','SLI','error budget','service level objective'],
  ['code-async','queue processing','message queue','queue','async','asynchronous','worker'],
  ['code-sprint','sprint planning','scrum','sprint','burndown chart','agile'],
  ['bi-prepare','Power Query','Power BI','merge queries','PL 300','data preparation'],
  ['bi-model','Power BI measures','DAX','semantic model','filter context','star schema'],
  ['bi-read','Power BI visuals','cross filtering','cross highlighting','slicer'],
  ['bi-share','row level security','RLS','workspace role','scheduled refresh'],
  ['exam-fhir','FHIR','fast healthcare interoperability resources','FHIR resource','HL7 FHIR'],
  ['systems-bundles','FHIR bundles','FHIR bundle','transaction bundle'],
  ['systems-profiles','FHIR profiles','FHIR profile','StructureDefinition'],
  ['systems-provenance','provenance','FHIR provenance','AuditEvent'],
  ['exam-health-it','health IT','downtime','recovery time objective','RTO','RPO'],
  ['systems-authorization','authorization','prior authorization'],
  ['systems-sign-in','single sign on','SSO','authentication'],
  ['exam-mcp','model context protocol','MCP'],
  ['exam-copilot','Copilot Studio','Microsoft Copilot Studio','copilot'],
  ['tech-tool-loop','tool calling','function calling','tool call'],
  ['applied-holdout','holdout evaluation','holdout','test set','holdout set'],
  ['applied-policy-sources','grounding','retrieval augmented generation','RAG'],
  ['exam-real-world-evidence','real world evidence','RWE','RWD','real world data'],
  ['industry-buy-and-bill','buy and bill'],
  ['industry-lookback','lookback window','washout period'],
  ['methods-capability','process capability','Cpk','Cp'],
  ['variant-individuals','individuals chart','I chart','I MR chart'],
  ['variant-gage','gage R&R','gauge R&R'],
  ['variant-sigma','sigma level','sigma shift'],
  ['depth-supd','SUPD','statin use in persons with diabetes'],
  ['depth-benefit-harm','number needed to treat','NNT','number needed to harm','NNH'],
  ['coverage','proportion of days covered','PDC'],
  ['stars','star ratings','Medicare stars'],
  ['economics','return on investment','ROI'],
];
const normalize = (s: string) => s.trim().toLowerCase().replace(/[-‐‑–\s]+/g, ' ');
const links = new Map(routes.flatMap(([id, title, ...terms]) =>
  [title, ...terms].map(t => [normalize(t), { id, title }] as const)));
export const routeForName = (name: string) => links.get(normalize(name));
