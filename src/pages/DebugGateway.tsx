import { useEffect, useState } from 'react';
import { gql, GATEWAY_URL } from '@/lib/gateway';

const GET_PAGES_QUERY = `
  query($where: PageFilterInput!) {
    getPages(where: $where, paging: { pageNo: 1, pageSize: 10 }) {
      items {
        ItemId
        title
        slug
        projectHandle
        published
        layoutJson
      }
    }
  }
`;

const GET_PAGES_VARIABLES = {
  where: {
    projectHandle: { eq: 'jawad' },
    slug: { eq: 'home' },
    published: { eq: true },
  },
};

export const DebugGateway = () => {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [result, setResult] = useState<unknown>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Log the gateway URL exactly once on mount
    console.log('Gateway URL:', GATEWAY_URL);

    setStatus('loading');

    gql<unknown>(GET_PAGES_QUERY, GET_PAGES_VARIABLES)
      .then((data) => {
        setResult(data);
        setStatus('success');
      })
      .catch((err: Error) => {
        setError(err.message);
        setStatus('error');
      });
  }, []);

  return (
    <div
      style={{
        fontFamily: 'monospace',
        padding: '2rem',
        maxWidth: '900px',
        margin: '0 auto',
      }}
    >
      <h1
        style={{
          fontSize: '1.5rem',
          fontWeight: 700,
          marginBottom: '0.5rem',
          borderBottom: '2px solid #6366f1',
          paddingBottom: '0.5rem',
        }}
      >
        🔌 Debug Gateway
      </h1>

      <p style={{ marginBottom: '1rem', color: '#6b7280', fontSize: '0.875rem' }}>
        <strong>Endpoint:</strong> <code>{GATEWAY_URL}</code>
      </p>

      {status === 'loading' && (
        <p style={{ color: '#6366f1', fontStyle: 'italic' }}>Loading…</p>
      )}

      {status === 'error' && (
        <>
          <p style={{ color: '#ef4444', fontWeight: 600, marginBottom: '0.5rem' }}>
            ❌ Error
          </p>
          <pre
            style={{
              background: '#fef2f2',
              border: '1px solid #fca5a5',
              borderRadius: '6px',
              padding: '1rem',
              overflowX: 'auto',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              color: '#991b1b',
            }}
          >
            {error}
          </pre>
        </>
      )}

      {status === 'success' && (
        <>
          <p style={{ color: '#16a34a', fontWeight: 600, marginBottom: '0.5rem' }}>
            ✅ Success
          </p>
          <pre
            style={{
              background: '#f0fdf4',
              border: '1px solid #86efac',
              borderRadius: '6px',
              padding: '1rem',
              overflowX: 'auto',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              color: '#166534',
            }}
          >
            {JSON.stringify(result, null, 2)}
          </pre>
        </>
      )}
    </div>
  );
};

export default DebugGateway;
