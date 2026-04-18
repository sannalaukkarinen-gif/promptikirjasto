import { Component, type ReactNode } from 'react';

type Props = { children: ReactNode };
type State = { error: Error | null };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: { componentStack?: string | null }) {
    // eslint-disable-next-line no-console
    console.error('App crashed:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 24, fontFamily: 'system-ui, sans-serif', maxWidth: 800, margin: '0 auto' }}>
          <h1 style={{ fontSize: 24, marginBottom: 12 }}>Sovellus kaatui</h1>
          <p style={{ marginBottom: 12 }}>
            Päivitä sivu (Cmd/Ctrl + Shift + R). Jos virhe toistuu, kopioi alla oleva viesti tukeen.
          </p>
          <pre style={{ background: '#f1f4f5', padding: 12, borderRadius: 8, whiteSpace: 'pre-wrap', fontSize: 12 }}>
            {this.state.error.message}
            {this.state.error.stack ? `\n\n${this.state.error.stack}` : ''}
          </pre>
          <button
            onClick={() => {
              try {
                window.localStorage.clear();
              } catch {
                /* ignore */
              }
              window.location.reload();
            }}
            style={{ marginTop: 12, padding: '8px 16px', borderRadius: 8, border: 'none', background: '#004d75', color: 'white', cursor: 'pointer' }}
          >
            Tyhjennä selaimen muisti ja yritä uudelleen
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
