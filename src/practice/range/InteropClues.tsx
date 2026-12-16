import type { ReactNode } from 'react';

const accent = 'var(--accent-jargon-hi)';

function frame(description: string, evidence: ReactNode) {
  return <svg viewBox="0 0 300 88" role="img" aria-label={description}
    className="mx-auto block w-full max-w-sm rounded-xl bg-bg-base"
    fill="currentColor" fontSize="14" textAnchor="middle" strokeLinecap="round" strokeLinejoin="round">
    {evidence}
  </svg>;
}

function line(d: string, color = 'currentColor') {
  return <path d={d} stroke={color} strokeWidth="2" fill="none" />;
}

function dots(n: number, x: number, y: number, columns: number) {
  return Array.from({ length: n }, (_, i) =>
    <circle key={i} cx={x + (i % columns) * 10} cy={y + Math.floor(i / columns) * 10} r="3.6" fill={accent} />);
}

function paper(x: number) {
  return <g transform={'translate(' + x + ' 31)'}>
    {line('M-12-16H4L12-8V16H-12ZM4-16V-8H12')}
    {line('M-6-2H6M-6 4H6M-6 10H1', accent)}
  </g>;
}

function person(x: number) {
  return <g transform={'translate(' + x + ' 31)'}>
    <circle cy="-8" r="7" stroke="currentColor" strokeWidth="2" fill="none" />
    {line('M-13 14Q-13 2 0 2T13 14Z', accent)}
  </g>;
}

export function InteropClues({ topic }: { topic: string }) {
  switch (topic) {
    case 'exam-fhir':
      return frame('30 active requests. How many actual supply events?', <>
        {dots(30, 30, 21, 10)}
        <path d="M146 31H200" stroke="currentColor" strokeDasharray="4 5" />
        <text x="235" y="42" fontSize="32" fontWeight="700">?</text>
        <text x="75" y="71">30 active requests</text>
        <text x="235" y="71">supply events</text>
      </>);
    case 'systems-fhir-versions':
      return frame('One server returns Observation/42 and Patient/42.', <>
        <g fill="none" stroke="currentColor" strokeWidth="2">
          <ellipse cx="52" cy="19" rx="21" ry="6" />
          <path d="M31 19V46C31 54 73 54 73 46V19M31 32C31 40 73 40 73 32" />
        </g>
        {line('M84 34H98Q109 34 109 23T120 12H130M98 34Q109 34 109 45T120 56H130', accent)}
        <text x="52" y="75">one server</text>
        <g textAnchor="start" fontWeight="600">
          <text x="142" y="19">Observation/42</text>
          <text x="142" y="62">Patient/42</text>
        </g>
      </>);
    case 'systems-bundles':
      return frame('20 lookups in one exchange. A missing record should leave the others available.', <>
        {dots(20, 18, 23, 5)}
        {line('M79 28H213L206 21M213 28L206 35M213 46H79L86 39M79 46L86 53')}
        <text x="146" y="17">one exchange</text>
        {dots(19, 235, 23, 5)}
        <circle cx="275" cy="53" r="4" fill="none" stroke="currentColor" strokeDasharray="2 2" />
        <text x="49" y="77">20 lookups</text>
        <text x="251" y="77">one missing</text>
      </>);
    case 'systems-profiles':
      return frame('Member identifier slice 1..1. The record contains two matching identifiers.', <>
        <text x="72" y="43" fontSize="27" fontWeight="700">1..1</text>
        <path d="M150 12V76" stroke="currentColor" opacity=".3" />
        {[205, 243].map(x => <g key={x} transform={'translate(' + x + ' 31)'}>
          {line('M-14-10H14V10H-14ZM-8-3V3M-3-5V5M2-5V5M8-3V3', accent)}
        </g>)}
        <text x="72" y="71">member ID rule</text>
        <text x="224" y="71">two matching IDs</text>
      </>);
    case 'systems-provenance':
      return frame('An import transforms a flat file into a FHIR result.', <>
        {paper(44)}
        {line('M73 31H121L115 25M121 31L115 37M179 31H227L221 25M227 31L221 37')}
        {line('M133 22H148L159 40H167M133 40H143L157 22H167', accent)}
        {paper(256)}
        <text x="44" y="71">flat file</text>
        <text x="150" y="71">import</text>
        <text x="256" y="71">FHIR result</text>
      </>);
    case 'interop-find-and-fetch':
      return frame('The study specifies a patient family name and wants diagnostic reports only.', <>
        {person(69)}
        {line('M131 17H169L156 32V43L144 50V32Z', accent)}
        {paper(231)}
        <text x="69" y="70">family name</text>
        <text x="231" y="70">reports only</text>
      </>);
    case 'interop-envelope':
      return frame('Discharge document order. Patient first, Composition second, author details third.', <>
        {person(44)}
        {paper(150)}
        {line('M242 46L245 35L265 15L273 23L253 43ZM245 35L253 43M259 21L267 29', accent)}
        {line('M72 31H119L113 25M119 31L113 37M181 31H228L222 25M228 31L222 37')}
        <text x="44" y="71">Patient</text>
        <text x="150" y="71">Composition</text>
        <text x="256" y="71">author</text>
      </>);
    case 'interop-preserve-meaning':
      return frame('A repeating identifier is limited to one by the profile. The JSON shape is in question.', <>
        {dots(3, 40, 31, 3)}
        {line('M84 17L124 28M84 45L124 34', accent)}
        <circle cx="150" cy="31" r="6" fill={accent} />
        <path d="M176 31H218" stroke="currentColor" strokeDasharray="4 5" />
        <text x="250" y="41" fontSize="30" fontWeight="700">?</text>
        <text x="50" y="70">repeating</text>
        <text x="150" y="70">exactly one</text>
        <text x="250" y="70">R4 JSON</text>
      </>);
    case 'interop-source-and-access':
      return frame('The imported result stayed unchanged over the weekend. Was it viewed on Saturday?', <>
        <text x="150" y="20">result unchanged all weekend</text>
        {line('M22 40H278')}
        <circle cx="80" cy="40" r="5" fill={accent} />
        <circle cx="220" cy="40" r="5" fill={accent} />
        <text x="80" y="65">Saturday</text>
        <text x="80" y="82" fill={accent}>viewed?</text>
        <text x="220" y="65">Sunday</text>
      </>);
    case 'interop-conformance':
      return frame('Local validation passed. Another editor saved first. The replacement received a 412 response.', <>
        <text x="85" y="22">other editor saved</text>
        <text x="85" y="76">local check passed</text>
        {line('M18 32H150Q160 32 170 44T190 56H213M18 56H213L206 49M213 56L206 63')}
        <circle cx="85" cy="32" r="4" fill={accent} />
        <circle cx="85" cy="56" r="4" fill={accent} />
        <text x="254" y="40">R4 reply</text>
        <text x="254" y="67" fontWeight="700" fontSize="25" fill={accent}>412</text>
      </>);
    default:
      return null;
  }
}
