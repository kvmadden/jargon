import { createRoot } from 'react-dom/client';
import '../../styles/globals.css';
import { HashRouter } from 'react-router-dom';
import Study from './Study';
import Diagnostic from './Diagnostic';
import { checkpoint } from './checkpoint';
import { full } from './full';
declare const PRACTICE_FORM: string;
createRoot(document.getElementById('root')!).render(
  PRACTICE_FORM === 'study' ? (
    <HashRouter>
      <Study user="offline" offline />
    </HashRouter>
  ) : (
    <Diagnostic user="offline" form={PRACTICE_FORM === 'full' ? full : checkpoint} />
  ),
);
