import { Component, type ReactNode } from 'react';
import { ErrorPage } from './ErrorPage';
import { Button } from './ui/Button';

// Without this, an error thrown while rendering leaves an empty white page.
// React offers this only for class components, there is no hook for it.
export class ErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) {
      return this.props.children;
    }
    return (
      <ErrorPage status={500}>
        <Button variant="primary" onClick={() => window.location.reload()}>
          Reload page
        </Button>
      </ErrorPage>
    );
  }
}
