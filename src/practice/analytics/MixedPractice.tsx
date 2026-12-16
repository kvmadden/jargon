import { Decisions } from './AnotherCase';
import { examples } from './examples';
import InteractiveExample from './InteractiveExample';

export default function MixedPractice({ user, leave, resume }: { user: string; resume?: boolean; leave?: () => void }) {
  return <section aria-label="mixed CPHQ practice" className="mx-auto mb-4 max-w-xl rounded-xl border border-border-default bg-surface-card p-4 sm:p-6">
    <Decisions resume={resume} user={user} leave={leave} explore={topic =>
      <InteractiveExample user={user} item={examples.find(e => e.kind === topic)!} practice={false} />
    } />
  </section>;
}
