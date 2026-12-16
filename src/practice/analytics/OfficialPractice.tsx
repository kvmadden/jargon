// Send learners to NAHQ for authorized questions. No exam content is stored here.
export function OfficialPractice() {
  const link = 'inline-flex min-h-[44px] items-center font-semibold text-accent-jargon-hi underline underline-offset-4';
  return <div className="my-3 text-sm leading-relaxed">
    <div className="flex flex-wrap gap-x-4">
      <a className={link} target="_blank" rel="noopener noreferrer"
        href="https://www.nahq.org/credentials/cphq-certified-professional-in-healthcare-quality/prep/#:~:text=Here%20are%20some%20exam%20questions">
        NAHQ · three public examples ↗
      </a>
      <a className={link} target="_blank" rel="noopener noreferrer"
        href="https://nahqu.nahq.org/Listing/CPHQ-Prep-Practice-Test-195813">
        NAHQ · practice test with retired questions (paid) ↗
      </a>
    </div>
    <p className="text-text-secondary">the public examples show answers on the same page. jargon’s cases are original, independent practice.</p>
  </div>;
}
