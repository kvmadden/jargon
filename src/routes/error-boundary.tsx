import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ERROR_CARD_LINK, ErrorCard } from '../components/error-card';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in route:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      // The message is logged in componentDidCatch. It is not shown: a
      // learner can do nothing with "cannot read properties of undefined".
      return (
        <ErrorCard
          title="that didn't load"
          detail="something broke on this screen. your progress is saved."
          onRetry={() => this.setState({ hasError: false, error: null })}
        >
          <a href="/home" className={ERROR_CARD_LINK}>
            back to today
          </a>
        </ErrorCard>
      );
    }

    return this.props.children;
  }
}
