import { useState } from 'react';
import { Decisions } from '../analytics/AnotherCase';
import MixedPractice from '../analytics/MixedPractice';
import { lastMix } from '../analytics/pace-store';
import { topics } from '../analytics/sequence';
import { caseByKey, inScope, weave } from './registry';
import Applied from './Applied';

type Props = { user: string; leave?: () => void };

export default function PracticeMix({ ids, user, leave }: Props & { ids?: string[] }) {
  // Freeze the selection for this visit. Finishing the set clears its index.
  const [saved] = useState(() => ids ? undefined : lastMix(user, true)?.keys);
  if (saved && JSON.stringify(saved) === JSON.stringify(topics)) {
    return <MixedPractice resume user={user} leave={leave} />;
  }
  const selection = ids ?? saved?.flatMap(k => caseByKey.get(k)?.id ?? []) ?? [];
  const scope = inScope(selection);
  if (!scope.length || (saved && JSON.stringify(weave(scope)) !== JSON.stringify(saved))) {
    return <p role="status">this mix is no longer available. choose a new set in practice.</p>;
  }
  return <section aria-label="mixed questions" className="mx-auto my-3 max-w-xl rounded-xl border border-border-default bg-surface-card p-3 sm:p-6">
    <Decisions resume={!!saved} key={JSON.stringify([user, ...selection])} user={user} scope={scope} leave={leave}
      explore={key => <Applied user={user} id={caseByKey.get(key)!.id} practice={false} />} />
  </section>;
}
