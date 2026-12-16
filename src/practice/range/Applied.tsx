import InteractiveExample from '../analytics/InteractiveExample';
import { exampleForCase } from '../analytics/examples';
import { AnotherCase } from '../analytics/AnotherCase';
import { Experiment } from './Experiment';

export default function Applied({ id, user, practice = true }: {
  id: string; user?: string; practice?: boolean;
}) {
  const item = exampleForCase(id);
  if (item) return <InteractiveExample item={item} user={user} practice={practice} />;
  return <div className="mx-auto max-w-xl space-y-4">
    <Experiment id={id} />
    {practice && <AnotherCase topic={id} user={user} />}
  </div>;
}
