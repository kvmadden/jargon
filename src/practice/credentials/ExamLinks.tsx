import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { exam, mini } from './catalog';
import { savedStatus } from './Diagnostic';
import { full } from './full';
import { checkpoint } from './checkpoint';
export function ExamLinks({ user }: { user: string }) {
  const status = savedStatus(full, user);
  const small = savedStatus(checkpoint, user);
  return (
    <div className="lr-pair">
      <p>
        These original questions are for practice. You can flag a guess and review why each answer works or fails.
      </p>
      <Link className="lr-next-row" to={mini}>
        <span>
          {small === 'done'
            ? 'review 20-minute results'
            : small
              ? 'resume 20-minute check'
              : 'only 20 minutes? try 12 different questions'}
        </span>
        <ArrowRight size={18} />
      </Link>
      <Link className="lr-next-row" to={exam}>
        <span>
          {status === 'done' ? 'review full results' : status ? 'resume full diagnostic' : 'open full diagnostic'}
          <small>100 questions · 165 minutes plus a break</small>
        </span>
        <ArrowRight size={18} />
      </Link>
    </div>
  );
}
