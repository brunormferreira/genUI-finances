'use client';

import { Component, type ErrorInfo, type ReactNode } from 'react';

type Props = {
  children: ReactNode;
  resetKey?: unknown;
};

type State = {
  hasError: boolean;
};

export class RendererErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: Props) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[genui] Erro ao renderizar componente dinâmico:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-red-900 bg-red-950/40 p-4 text-sm text-red-300"
        >
          Algo deu errado ao renderizar a interface gerada.{' '}
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="underline underline-offset-2 hover:text-red-200"
          >
            Tentar novamente
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
