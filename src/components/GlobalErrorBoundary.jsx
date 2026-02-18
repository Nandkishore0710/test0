import React from 'react';

class GlobalErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error("[GLOBAL ERROR]", error, errorInfo);
        this.setState({ errorInfo });
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{
                    minHeight: '100-vh',
                    backgroundColor: '#0D0D1F',
                    color: '#ff4444',
                    padding: '40px',
                    fontFamily: 'monospace',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center'
                }}>
                    <h1 style={{ color: '#FFD700', fontSize: '24px', marginBottom: '10px' }}>CELESTIAL SYSTEM CRASH</h1>
                    <p style={{ color: '#fff', opacity: 0.8, maxWidth: '600px', marginBottom: '20px' }}>
                        The cosmos has encountered an unexpected alignment error. Please screenshot the details below for the Pandit Ji to fix.
                    </p>
                    <div style={{
                        backgroundColor: 'rgba(255,0,0,0.1)',
                        border: '1px solid rgba(255,0,0,0.3)',
                        padding: '20px',
                        borderRadius: '12px',
                        textAlign: 'left',
                        maxWidth: '800px',
                        overflow: 'auto',
                        fontSize: '12px'
                    }}>
                        <p style={{ fontWeight: 'bold' }}>Error: {this.state.error?.toString()}</p>
                        <pre style={{ opacity: 0.7, marginTop: '10px' }}>
                            {this.state.errorInfo?.componentStack}
                        </pre>
                    </div>
                    <button
                        onClick={() => window.location.reload()}
                        style={{
                            marginTop: '30px',
                            backgroundColor: '#FFD700',
                            color: '#000',
                            border: 'none',
                            padding: '12px 24px',
                            borderRadius: '8px',
                            fontWeight: 'bold',
                            cursor: 'pointer'
                        }}
                    >
                        RETRY CONNECTION
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

export default GlobalErrorBoundary;
