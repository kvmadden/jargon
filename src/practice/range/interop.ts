// R4 examples assume the named interactions and search parameters are supported.
// https://hl7.org/fhir/R4/ (HTTP, search, Bundle, profiling, terminology, XML, JSON,
// MedicationRequest, MedicationDispense, Provenance, AuditEvent and CapabilityStatement).
// https://isp.healthit.gov/uscdi and https://healthit.gov/policy/tefca/
export const interop = {
  'exam-fhir': [
    [
      "the feed shows 30 active MedicationRequests. a manager wants the number of actual supply events. which additional records most directly address that question?",
      ["dispense requests on orders", "completed MedicationDispenses", "recorded MedicationStatements", "completed MedicationAdministrations"],
      1, "an order describes intent. a dispense records supply. administration addresses a different event, even when the same medicine appears on all three records.",
    ],
    [
      "one order has three linked dispenses. the first finished, the second was cancelled, and its replacement finished. what reaches the report of completed events and distinct supplied orders?",
      ["1 event, 1 order", "2 events, 2 orders", "3 events, 1 order", "2 events, 1 order"],
      3, "filter by status first. two qualifying events refer to one order. collapsing them too early loses the second supply.",
    ],
    [
      "two orders share a drug, patient and pharmacy. which R4 MedicationDispense reference should an analyst inspect to attribute one fill to its order?",
      ["authorizingPrescription", "medicationReference", "performer.actor", "context"],
      0, "authorizingPrescription points to the order. the patient, drug and dispensing team can all be shared across orders.",
    ],
    [
      "a report uses the R4 whenHandedOver date for its Friday cutoff. the prescription was authorized Tuesday, prepared Thursday, collected Saturday and imported Monday. which day belongs in that field?",
      ["Tuesday", "Thursday", "Saturday", "Monday"],
      2, "whenHandedOver measures transfer. whenPrepared describes readiness, and the loading date describes the feed. this item misses Friday’s cutoff.",
    ],
    [
      "a clinic recorded 40 orders, 32 with a linked completed dispense and 24 with a documented dose given. what fraction have documented supply, using all orders as the denominator?",
      ["60%", "80%", "75%", "100%"],
      1, "32 ÷ 40 = 80%. the 24 orders with a dose describe administration. dividing 24 by 32 would also assume an overlap the counts alone cannot establish.",
    ],
    [
      "one order has two completed split fills with distinct ids at one source. a timeout causes one version to arrive twice. which grouping counts supply events correctly?",
      ["one per message received", "one per patient and drug", "one per order reference", "one per dispense id"],
      3, "three messages describe two fills. grouping by order discards a real split fill. grouping by message adds a false third event. the dispense ids are unique within this source.",
    ],
    [
      "a paid claim and a handover both appear on Tuesday. an auditor needs evidence that the prescribed dose was actually administered and the event finished that day. which matching record is most direct?",
      ["completed MedicationAdministration", "completed MedicationRequest", "completed MedicationDispense", "on-hold MedicationAdministration"],
      0, "collection and payment cannot establish dose administration. seek a matching administration event with the right status and time.",
    ],
    [
      "a new partner joins the feed in June. the measured share of orders with a recorded dispense rises in June. which comparison best checks for a capture effect?",
      ["May and June rates by drug class", "all partners, adjusted for order volume", "May and June rates at continuing sites", "new versus continuing sites in June"],
      2, "hold the contributing sites constant before interpreting the jump. an expanded feed can reveal events that previously went unseen.",
    ],
  ],
  'systems-fhir-versions': [
    [
      "one server returns Observation/42 and Patient/42. the importer needs a stable key for each record across revisions. which pair works?",
      ["server and logical id", "logical id and version", "resource type and id", "type and update time"],
      2, "the id lives within a resource type on a server. sharing the characters 42 gives no evidence of a shared identity.",
    ],
    [
      "a warehouse imports Patient/9 from two independent FHIR servers. which key preserves each source record across future updates?",
      ["origin + type + id", "type + id + version", "origin + type + version", "origin + id + import date"],
      0, "a relative reference needs its source context. keeping separate source identities leaves person matching available as a separate, validated step.",
    ],
    [
      "a report cited version b7 of Observation/r. the current version is c9. the server supports vread. which request retrieves exactly the cited version?",
      ["GET Observation/r/_history/c9", "GET Observation/b7/_history/r", "GET Observation/r/_history", "GET Observation/r/_history/b7"],
      3, "vread identifies a particular version. the shorter history request asks for a collection of changes, while a plain read returns the current state.",
    ],
    [
      "a server assigns version labels z9, a2 and m4. messages can arrive out of order. how should a client identify the latest version?",
      ["the final version received during import", "a fresh read of the logical resource", "the last label in lexical order", "the label with the largest suffix"],
      1, "FHIR version ids are opaque. read the logical resource at its current address and retain the returned version information.",
    ],
    [
      "a search page contains ten entries. two are includes and one is an outcome notice. all others match. what count should the page contribute to a report of qualifying records?",
      ["10", "9", "7", "8"],
      2, "only the seven match entries meet the original query. context and notices both take up space in the bundle.",
    ],
    [
      "a server gives an accurate Bundle.total of 94. the first page contains 20 matches and 6 included records. how many matches remain on later pages of this stable result?",
      ["74", "68", "88", "94"],
      0, "total covers matches across the search. subtract the 20 matches on the first page. subtracting the six related records again would undercount.",
    ],
    [
      "an editor reads version 8. a colleague saves version 9 before the editor submits a replacement. which request header expresses “save only if version 8 is still current”?",
      ["If-Match with the version 9 ETag", "If-None-Match with the version 8 ETag", "If-None-Match with the version 9 ETag", "If-Match with the version 8 ETag"],
      3, "If-Match binds the proposed edit to the version actually reviewed. copying version 9 into that condition would defeat the check.",
    ],
    [
      "after a stale edit fails, an editor finds an unrelated change in the new revision. which replacement preserves both edits and guards against a third writer?",
      ["send the old copy with the latest tag", "merge into the latest copy, use its tag", "send the merged copy with the old tag", "send a merged copy without a condition"],
      1, "transfer the intended edit to the reviewed current copy. using that copy’s tag protects against another change between review and save.",
    ],
  ],
  'systems-bundles': [
    [
      "a hospital must run 20 independent lookups in one HTTP exchange. one missing record should leave the other responses available. which bundle type fits?",
      ["transaction", "collection", "searchset", "batch"],
      3, "a batch groups independent interactions. each lookup gets a result of its own, including any lookup that failed.",
    ],
    [
      "two linked creates must either succeed together or leave the server unchanged. which FHIR interaction provides this guarantee?",
      ["a batch with ordered entries", "a transaction with both entries", "two conditional create requests", "a batch with temporary references"],
      1, "a transaction supplies the all-or-nothing commitment. ordering entries in a batch cannot make one change depend on another.",
    ],
    [
      "a batch returns HTTP 200. four entry statuses are 201, 201, 422 and 201. how many creates succeeded?",
      ["3", "4", "1", "0"],
      0, "the outer status covers processing the batch. each 201 records a successful create, and the entry with 422 still needs attention.",
    ],
    [
      "five creates commit in one transaction. a second transaction has three creates, the last of which fails validation. how many new records remain after both requests?",
      ["8", "0", "5", "7"],
      2, "atomicity applies to each transaction separately. rejection of the second group leaves the first committed group in place.",
    ],
    [
      "a batch lists an update to A and then a read of A. a client uses that read to prepare B, assuming it always sees the update. what is wrong with the assumption?",
      ["each request needs a different resource type", "batch processing groups entries by HTTP method", "the read must use the pre-batch version", "entry order governs the reply layout only"],
      3, "a batch requires independent changes. compute the needed data before submission or stage the dependent work explicitly. sequence alone gives no guarantee.",
    ],
    [
      "four independent batch updates return 200, 422, 200 and 422. every committed update triggers a notice. after correction, which entries need another attempt?",
      ["entries 1, 2, 3 and 4", "entries 2 and 4", "entries 1 and 3", "entries 2 through 4"],
      1, "the successful changes are already in effect. isolate and fix the two failed entries so a replay does not repeat completed work.",
    ],
    [
      "a transaction is rejected because one of six linked creates is invalid. the other five are required for the workflow too. after fixing the bad input, which set should be resubmitted?",
      ["all six creates together", "the rejected create alone", "the five originally valid creates", "only records after the error"],
      0, "none of the six committed. retrying only the invalid entry would assume the other five had survived as they might in a batch.",
    ],
    [
      "three same-type creates go into a batch. only the middle response reports an error and it lacks an id. how can the client reliably identify the failed input?",
      ["use the last request processed", "compare resource timestamps", "use the second request sent", "sort the returned ids and find a gap"],
      2, "the batch response preserves correspondence by position even when an entry failed. execution order and response order are separate issues.",
    ],
  ],
  'systems-profiles': [
    [
      "a member identifier slice is 1..1. two entries match it. the full identifier list allows four. which validation result is correct?",
      ["the overall maximum fails", "the slice maximum fails", "the slice minimum fails", "both count checks pass"],
      1, "both values belong to the same slice. one meets the minimum and the second exceeds that slice’s maximum.",
    ],
    [
      "a guide marks a field 0..1. a clinical view must show live data if the sender supplies the field. which test distinguishes an intake success from full compliance?",
      ["omit it, then inspect the clinical view", "send a known value and inspect storage", "send two values and check for an error", "trace a known value to the clinical view"],
      3, "a positive example tests whether the receiver makes a supplied value visible. an absent field tests optionality and duplicates test cardinality.",
    ],
    [
      "a profile requires exactly one internal id, allows at most two ids in total and uses open slicing. which record meets all three constraints?",
      ["one internal and one external", "one internal and two external", "two internal and no external", "two external and no internal"],
      0, "open slicing permits the outside system. the internal slice still needs exactly one entry, regardless of the total count.",
    ],
    [
      "a closed slice list defines member and claims ids. each allows one. a record has both plus a research id matching neither. the overall maximum is three. what fails?",
      ["the member maximum", "the overall maximum", "the unmatched research id", "nothing within the total limit"],
      2, "closed slicing leaves no place for the unmatched third identifier. valid entries in named slices do not authorize extra categories.",
    ],
    [
      "an optional code has a required binding to A or B. record 1 omits it. record 2 sends C with a correct display. which records pass these two rules?",
      ["neither record", "record 1 only", "both records", "record 2 only"],
      1, "a minimum of zero allows absence. a supplied code must still come from the required set. a display label cannot repair membership.",
    ],
    [
      "a list allows up to three entries. home and work each require at least one with no separate maximum. all three entries are home. which rule fails?",
      ["overall maximum", "overall minimum", "home slice maximum", "work slice minimum"],
      3, "three entries fit the overall maximum. none fulfills the work requirement. checking the total alone misses the empty slice.",
    ],
    [
      "all 20 messages in a pilot parse correctly. the guide requires staff to see a supplied contact number. an admin can see it in every stored record, but staff accounts show no number. which missing acceptance test would have caught this?",
      ["use a staff login to open a populated case", "inspect the distribution of values after parsing", "confirm the admin view displays every digit", "round-trip the stored phone numbers to XML"],
      0, "the data arrived in valid form. the receiver still failed the guide’s display obligation, which needs a workflow test.",
    ],
    [
      "a field has a preferred binding. an equivalent listed code exists, but the sender uses a valid local code alone. no stronger rule applies. how should validation treat it?",
      ["reject unless both codes appear", "allow only if the field is optional", "allow despite the listed equivalent", "allow only if no listed concept fits"],
      2, "preferred recommends a set without requiring membership. the test for an applicable listed concept belongs to an extensible binding.",
    ],
  ],
  'systems-provenance': [
    [
      "one import transforms a flat file into a FHIR result. which Provenance field points to the result produced by that activity?",
      ["target", "entity.what", "agent.who", "location"],
      0, "target identifies what the activity produced or affected. the input file belongs on the source side of the relationship.",
    ],
    [
      "an R4 Provenance lists a service under agent.who. which element could identify the original report that the service used?",
      ["target", "location", "entity.what", "agent.onBehalfOf"],
      2, "the service performed the work. the source entity identifies the material it used. following the output alone takes you back to the converted result.",
    ],
    [
      "a correction happens at 09:05. its provenance is entered at 09:20. what times belong in recorded and occurredDateTime, in that order?",
      ["09:05 and 09:20", "09:20 and 09:05", "09:05 and 09:05", "09:20 and 09:20"],
      1, "the action and its documentation are separate. the later entry creates a 15-minute documentation lag without moving the correction itself.",
    ],
    [
      "a result passes through import, unit conversion and a display-label correction. the numeric value first changes between the imported and converted versions. which evidence best isolates that step?",
      ["original file and final screenshot", "first and last saved numeric values", "import rule and final display format", "conversion inputs, outputs and rule"],
      3, "focus on adjacent versions and the rule applied between them. comparing endpoints bundles the conversion with a separate label change.",
    ],
    [
      "two services jointly generate 18 observations. each keeps a Provenance record listing the same 18 targets. how many distinct outputs should appear in a lineage report?",
      ["18", "36", "2", "1"],
      0, "combine the target lists by resource identity. 36 references across two reports still point to only 18 observations.",
    ],
    [
      "a US data team needs the national baseline of data classes and elements before deciding which FHIR resources to map. which reference supplies that baseline?",
      ["TEFCA", "FHIR R4", "USCDI", "US Core"],
      2, "USCDI organizes common data classes and elements. a server’s capability statement describes its interface, and provenance concerns a particular record.",
    ],
    [
      "two US networks already use the same data elements and FHIR profiles. they need to review the nationwide terms of participation for exchange between their networks. where should they look?",
      ["USCDI", "TEFCA", "US Core", "FHIR R4"],
      1, "TEFCA addresses the exchange framework. field alignment alone cannot establish how participating networks exchange information.",
    ],
    [
      "a report used Observation/r version 2, now replaced by version 5. which Provenance target identifies precisely the revision produced for that report?",
      ["Observation/2/_history/r", "Observation/r", "Observation/r/_history/5", "Observation/r/_history/2"],
      3, "a version-specific reference pins the assertion to the version the analyst actually used. a bare reference can resolve to a later revision.",
    ],
  ],
  'interop-find-and-fetch': [
    [
      "a study needs DiagnosticReports for patients with a given family name, without returning the patients. which R4 search strategy fits?",
      ["include each report’s patient", "chain subject to patient family", "reverse-include patient reports", "search patients by family alone"],
      1, "the related patient’s property determines which reports qualify. includes add related resources to the response without imposing that condition.",
    ],
    [
      "a study’s order criteria are fixed. the team also wants the Patient records referenced by those orders on the same search page. what should it add?",
      ["a chain through the subject", "a reverse include on Provenance", "a patient identifier filter", "a forward include on subject"],
      3, "the reference runs from each matching order to its patient. follow it forward to bring the patient along as context.",
    ],
    [
      "a search matches medication orders. the server can also return Provenance records whose target points back to those orders. which option asks for those incoming references?",
      ["_revinclude=Provenance:target", "_include=Provenance:target", "_include=MedicationRequest:subject", "_revinclude=MedicationRequest:subject"],
      0, "the matching orders are the objects being referenced. reverse inclusion brings in the Provenance records that point at them.",
    ],
    [
      "a supported family:exact search asks for Reed. four patients have a single family value each, Reed, REED, Reedman and ReEd. how many qualify?",
      ["4", "3", "1", "2"],
      2, "the full value and case must agree. a longer name shares a prefix, and two other spellings differ only in case.",
    ],
    [
      "three observations point to one eligible patient and two point to a second. both patients appear once as includes. the complete bundle has no other entries. how many matches and entries are there?",
      ["2 matches, 5 entries", "5 matches, 7 entries", "7 matches, 7 entries", "5 matches, 5 entries"],
      1, "five observations satisfy the query. the two distinct patients add two entries. a count of patients answers a different question.",
    ],
    [
      "an R4 page holds 18 resources, including eight patients added as context. a developer blames the server for exceeding _count=10. which assessment fits?",
      ["invalid, all 18 count toward the cap", "valid, 18 is the total match count", "invalid, eight includes leave two slots", "valid, only ten entries count toward it"],
      3, "_count limits matches per page. additional included resources can make the page contain more entries. the page alone does not establish the total match count.",
    ],
    [
      "a server supports family but lacks :exact. the analyst retrieves all candidates for Reed. which local comparison reproduces the exact-string rule for these plain names?",
      ["full spelling with case preserved", "full spelling with case folded", "matching prefix with case preserved", "matching prefix with case folded"],
      0, "a successful broader query does not establish exactness. verify the needed candidate coverage and apply the agreed full-value comparison before reporting.",
    ],
    [
      "one page includes Patient/8 and Patient/9. the next page includes Patient/8 and Patient/12. all are from one server. how many distinct patients appear as resources?",
      ["2", "4", "3", "5"],
      2, "the two sets overlap once. 2 + 2 − 1 gives three distinct patient resources. count stable patient identities across pages.",
    ],
  ],
  'interop-envelope': [
    [
      "a discharge document starts with Patient, then Composition, then the author. which revised sequence satisfies the R4 first-entry rule?",
      ["author, Composition, Patient", "Patient, author, Composition", "Composition, Patient, author", "author, Patient, Composition"],
      2, "the Composition leads a document bundle. a clinically important patient entry still cannot take that position. the other validation checks remain.",
    ],
    [
      "an event is sent as a message bundle. which resource must occupy the first entry even when the patient is the event’s focus?",
      ["MessageHeader", "Composition", "Patient", "OperationOutcome"],
      0, "MessageHeader identifies and frames the event. Composition has the corresponding leading role for a document.",
    ],
    [
      "a document starts with Composition and carries a timestamp. Bundle.identifier has a value alone. where should the issuer’s namespace go to complete the document identifier?",
      ["Bundle.entry.fullUrl", "Bundle.identifier.type", "Bundle.meta.source", "Bundle.identifier.system"],
      3, "the document bundle needs both a system and a value in Bundle.identifier. a resource id or entry address serves a different purpose.",
    ],
    [
      "a partner supplies a correctly ordered document with all its references and an identifier system and value. the Composition has a date, but the bundle carries no time information. which required property is missing?",
      ["Bundle.meta.lastUpdated", "Bundle.timestamp", "Bundle.entry.request.ifModifiedSince", "Bundle.entry.response.lastModified"],
      1, "the bundle records its own assembly timestamp. the date on the Composition describes that resource and cannot fill the missing bundle field.",
    ],
    [
      "a client wants a server’s advertised REST behavior. which request retrieves its capability statement directly at the FHIR base?",
      ["GET [base]/Bundle", "GET [base]/StructureDefinition", "GET [base]/metadata", "GET [base]/CapabilityStatement"],
      2, "the capabilities interaction uses metadata. searching the CapabilityStatement resource type can retrieve stored statements with other purposes.",
    ],
    [
      "a server advertises JSON and XML. the team needs linked writes that commit together. which capability should it verify?",
      ["system interaction transaction", "resource interaction create", "resource interaction update", "system interaction batch"],
      0, "transaction is a system-level interaction. a serialization format or support for independent requests cannot establish atomic write support.",
    ],
    [
      "a lab can retrieve Observation/17. a dashboard needs every Observation carrying the requested lab code, even when the instance IDs are unknown. which additional service behavior should the team test?",
      ["Observation search by logical ID", "Observation read by version ID", "Observation search by patient ID", "Observation search by clinical code"],
      3, "retrieving a known id tests read. the dashboard needs type-level search with the relevant parameter. check the advertised support and test a known result set.",
    ],
    [
      "a reviewer samples 12 document bundles and 8 message bundles. two documents start with Patient and one message starts with Composition. every other first entry is correct. how many pass this screen?",
      ["18", "17", "19", "20"],
      1, "ten documents and seven messages pass the first-entry rule. this screen alone says nothing about the remaining required fields.",
    ],
  ],
  'interop-preserve-meaning': [
    [
      "a profile limits a repeating identifier to exactly one. X stands for the complete identifier object. which R4 JSON pattern should the serializer emit?",
      ["\"identifier\": \"X\"", "\"identifier\": X", "\"identifiers\": [X]", "\"identifier\": [X]"],
      3, "the base repeating field keeps its singular property name and array shape. narrowing the count cannot change the expected wire shape.",
    ],
    [
      "a primitive birthDate has an extension explaining missing information but no date value. assume this is permitted by the profile. what should the sender populate in R4 JSON?",
      ["birthDate as an empty string", "_birthDate with the extension", "birthDate with a nested extension", "_birthDate as an extension array"],
      1, "primitive metadata belongs in the underscore companion. when the scalar value is absent, send that companion by itself.",
    ],
    [
      "a given-name array contains Eli and Jo. only Jo has an extension. how should the two positions in _given be populated?",
      ["null, then Jo’s metadata", "Jo’s metadata, then null", "Jo’s metadata alone", "an empty object, then Jo’s metadata"],
      0, "the primitive and metadata arrays align by index. a null placeholder at the first position keeps the extension attached to Jo.",
    ],
    [
      "a given-name array has a parallel _given array with metadata. which normalization can silently attach an extension to the wrong name?",
      ["sort the fields in the HumanName object", "emit _given before given", "sort given while retaining _given order", "sort keys in each extension"],
      2, "object property order is insignificant in FHIR JSON. an array preserves a sequence, which can also align a primitive with its metadata.",
    ],
    [
      "the base allows up to two values and permits omission. a profile author wants to tighten the rule. which change would instead allow something the base prohibits?",
      ["1..2", "0..0", "1..1", "1..3"],
      3, "the proposed 1..3 rule requires at least one value but also allows three. constraining a profile must respect both the minimum and maximum of its base.",
    ],
    [
      "a report uses a record with an unfamiliar modifierExtension that could reverse eligibility. the record passes structural checks. what handling preserves the measure’s meaning?",
      ["include and mark it uncertain", "hold for interpretation", "exclude as a confirmed negative", "apply the base rule and log it"],
      1, "structural validation cannot establish the meaning of an unknown modifier. pause this use until its effect is understood or the entry is safely excluded.",
    ],
    [
      "one relay forwards a complete resource unchanged. a scoring engine interprets a field affected by an unfamiliar modifier. which component needs the meaning before doing its job?",
      ["the scoring engine alone", "the forwarding relay alone", "neither after validation", "the relay and the engine"],
      0, "transparent transport preserves the resource. extracting a conclusion requires interpreting the affected information, including the modifier.",
    ],
    [
      "a sender has a valid boolean Patient.active value of false. which R4 JSON representation preserves the primitive type?",
      ["\"active\": \"false\"", "\"active\": 0", "\"active\": false", "\"active\": [false]"],
      2, "a boolean uses the JSON boolean literal. a quoted word is a string. zero is numeric, and active is a single value.",
    ],
  ],
  'interop-source-and-access': [
    [
      "a result stayed unchanged all weekend. an auditor needs evidence of a Saturday view. which record offers the best starting point?",
      ["a Saturday login AuditEvent", "the import’s Provenance record", "a successful read AuditEvent", "a Saturday export job summary"],
      2, "a read can leave the stored result untouched. look for the action, target, actor and outcome in the access record.",
    ],
    [
      "a scoring service has changed inputs since producing version 6. which evidence should an analyst seek to reconstruct that result?",
      ["version 6 Provenance source entities", "read events for the version 6 result", "version 6 Provenance output targets", "source entities for the latest score"],
      0, "the production activity can link an output to its inputs. later access records describe use of the result rather than its derivation.",
    ],
    [
      "an access investigation finds 11 successful-read logs. three actions were each logged twice and every other action once. how many distinct successful reads are documented?",
      ["5", "6", "11", "8"],
      3, "three duplicate pairs account for six rows but only three actions. add the five single rows to get eight reads.",
    ],
    [
      "one read times out and its retry succeeds. they share a business request number but have separate action ids. what should a report of attempts and successes show?",
      ["1 attempt, 1 success", "2 attempts, 1 success", "2 attempts, 2 successes", "1 attempt, 0 successes"],
      1, "a logged attempt can fail. keep the outcome and action id together so a later success does not erase the failed attempt.",
    ],
    [
      "a clerk opens the same file twice in a minute. both the gateway and app log each read. they share an action id per read. which grouping preserves the activity?",
      ["file id and minute", "clerk and minute", "action id alone", "action id and source"],
      2, "the action id differs between reads but matches across both logs. adding the reporting source would split each read in two. grouping by minute would combine two genuine events.",
    ],
    [
      "a team counts every read of one result as an edit. which finding most directly establishes a change to the stored content?",
      ["a field difference across saved revisions", "a later timestamp on the same result", "a successful write request for the result", "a new version number after the read"],
      0, "a content comparison across saved versions establishes a change. to attribute it to this action, correlate that revision with the update event.",
    ],
    [
      "site A documents 16 distinct successful reads. site B’s log is missing. the two sites sometimes record the same request. what can the dashboard establish across both sites?",
      ["exactly 16 distinct reads", "at least 16 unique readers", "at most 16 distinct reads", "at least 16 distinct reads"],
      3, "document the coverage gap. a missing source cannot establish zero activity, and counts of reads alone cannot identify how many distinct people were involved.",
    ],
    [
      "a reviewer asks whether the same system both converted a report and later fetched it. which pair of fields best identifies the participants in those activities?",
      ["the two event locations", "the two activities’ agents", "the two target references", "the two reporting sources"],
      1, "compare the Provenance agent with the participant in the AuditEvent using stable system identifiers. a reporting source can collect events for several different systems.",
    ],
  ],
  'interop-conformance': [
    [
      "local validation passes. another editor saves first and a version-aware replacement returns 412. what should the developer compare before retrying?",
      ["the submitted If-Match and latest ETag", "Content-Type and the payload format", "the code and its bound value set", "the profile and the required fields"],
      0, "a valid body can arrive with a stale If-Match tag. compare the latest version with the proposed edit before retrying.",
    ],
    [
      "an R4 Patient XML file fails with birthDate before gender. the same data passed JSON validation. which ordering policy should the exporter use?",
      ["preserve the JSON key order", "emit mandatory elements first", "follow the resource definition", "sort element names alphabetically"],
      2, "FHIR XML follows the sequence in the resource definition. alphabetic sorting would leave these fields in the wrong order.",
    ],
    [
      "an R4 XML exporter writes a boolean as the text inside an active element. where should true appear for that primitive?",
      ["in the element’s id attribute", "in the element’s value attribute", "in a nested text element", "in a nested value element"],
      1, "FHIR XML puts primitive values in a value attribute. the element can additionally carry metadata, which is distinct from the actual boolean.",
    ],
    [
      "a valid-looking Patient XML document places every clinical element in a vendor namespace. which namespace should the FHIR elements use?",
      ["https://hl7.org/fhir", "http://hl7.org/fhir/R4", "http://www.w3.org/1999/xhtml", "http://hl7.org/fhir"],
      3, "the namespace is the literal R4 XML identifier. changing the scheme or adding the release changes the identifier. XHTML applies to the narrative markup.",
    ],
    [
      "an R4 CodeableConcept has a required binding and no extra restrictions. a sender provides accurate free text but no coding. what is missing?",
      ["a coding from the bound set", "a text match to a listed display", "a valid coding from any catalog", "a reference to the bound set"],
      0, "the text may help a reader, but it cannot replace the required coding. the coding must represent the intended meaning and belong to the bound set.",
    ],
    [
      "a CodeableConcept has an extensible binding. the set contains an exact equivalent of the intended concept. the sender supplies only an outside local code. which change meets the binding?",
      ["keep the local code and its display", "add the listed display as text", "add the matching listed coding", "identify the value set in free text"],
      2, "when a suitable concept exists in the set, include the corresponding coding. an equivalent local coding may accompany it if other constraints permit.",
    ],
    [
      "a field has an extensible binding. there is no suitable concept in the set, even at a broader level. a valid local code fits exactly. no extra rules apply. which option complies?",
      ["require a listed fallback as well", "send the exact local coding alone", "defer until the value set expands", "represent the value as unknown"],
      1, "the outside code is permissible under the stated condition. forcing an unrelated concept into the record would change its meaning.",
    ],
    [
      "a validation run flags 14 files for XML ordering and 9 for missing required codes. four files have both findings. how many distinct files need correction?",
      ["23", "15", "27", "19"],
      3, "14 + 9 − 4 = 19. the overlap needs both repairs but appears only once in a count of files. rerun structural and terminology checks afterward.",
    ],
  ],
} as const;
