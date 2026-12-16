import { useRef, useState } from 'react';
import { cases } from './catalog';
import { quiet } from './challenge';
import type { Progress } from './progress';

const format = 'jargon-practice-1';
const invalid = 'choose a valid jargon practice backup. nothing changed.';

// Rebuild every entry, in both directions. A backup never needs an account
// identifier, the text of a response or any other study history.
export function backupText(data: Progress) {
  const records = cases.flatMap(({ id, challenges }) => {
    const r = data[id];
    return r ? [{ id, count: challenges.length, cursor: r.cursor, missed: r.missed, done: r.done, updated: r.updated }] : [];
  });
  return JSON.stringify({ format, records });
}

export function parseBackup(raw: string, now = Date.now()): Progress {
  const payload = JSON.parse(raw);
  if (payload?.format !== format || !Array.isArray(payload.records) || !payload.records.length ||
      payload.records.length > cases.length) throw Error(invalid);
  const data: Progress = {};
  for (const r of payload.records) {
    const item = cases.find(c => c.id === r?.id);
    const valid = (n: number) => Number.isInteger(n) && n >= 0 && n < item!.challenges.length;
    if (!item || data[item.id] || r.count !== item.challenges.length || !valid(r.cursor) ||
      typeof r.done !== 'boolean' || !Number.isSafeInteger(r.updated) || r.updated <= 0 ||
      r.updated > now + 300000 || !Array.isArray(r.missed) || r.missed.length > r.count ||
      !r.missed.every(valid) || new Set(r.missed).size !== r.missed.length) throw Error(invalid);
    data[item.id] = { cursor: r.cursor, missed: r.missed, done: r.done, updated: Math.min(now, r.updated) };
  }
  return data;
}

export function PracticeBackup({ data, restore, failed }: { data: Progress; restore: (incoming: Progress) => void; failed: boolean }) {
  const [pending, setPending] = useState<Progress>();
  const [message, setMessage] = useState('');
  const picker = useRef<HTMLInputElement>(null);
  const changes = Object.keys(pending ?? {}).filter(id => pending![id]!.updated > (data[id]?.updated ?? -1));
  const exporting = Object.keys(data).length;
  function download() {
    try {
      const url = URL.createObjectURL(new Blob([backupText(data)], { type: 'application/json' }));
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'jargon-practice-' + new Date().toISOString().slice(0, 10) + '.json';
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch { setMessage('could not download in this browser.'); }
  }
  return <details className="mt-6 border-t border-border-default text-sm">
    <summary className="min-h-[48px] cursor-pointer py-4 font-semibold">move practice to another device</summary>
    <div className="max-w-xl space-y-3">
      <p>Save a file, then open it here on the other device. It holds case progress, timestamps and questions to revisit. Your account details and written responses stay out of the file.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={quiet + ' disabled:opacity-50'} disabled={!exporting} onClick={download}>save progress file ({exporting})</button>
        <button type="button" className={quiet} onClick={() => picker.current?.click()}>open progress file</button>
        <input ref={picker} type="file" hidden aria-label="practice backup" accept=".json,application/json"
          onChange={async e => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (!file) return;
            setPending(undefined);
            setMessage('');
            try {
              if (file.size > 128 * 1024) throw Error(invalid);
              setPending(parseBackup(await file.text()));
            } catch { setMessage(invalid); }
          }} />
      </div>
      <div role="status">
        {message === 'merged'
          ? failed ? 'progress combined for this visit only. save a backup before leaving.' : 'progress files combined on this device.'
          : message}
        {pending && <p>{changes.length ? 'Cases with newer progress in this file · ' + changes.length +
          '. The latest record for each case wins, including its missed questions. Only import your own file.' : 'This device is already up to date for these cases.'}</p>}
      </div>
      {pending && <div className="flex flex-wrap gap-2">
        {!!changes.length && <button type="button" className={quiet} onClick={() => {
          restore(pending);
          setMessage('merged');
          setPending(undefined);
        }}>use newer progress</button>}
        <button type="button" className={quiet} onClick={() => setPending(undefined)}>{changes.length ? 'cancel' : 'close'}</button>
      </div>}
    </div>
  </details>;
}
