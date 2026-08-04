import { useState } from 'react';
import { api } from '../api';
import type { Node } from '../api';

export default function OrganizationMemory() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Node[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    
    setLoading(true);
    setHasSearched(true);
    try {
      const data = await api.searchMemory(query);
      setResults(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '0 24px' }}>
      <header className="dashboard-header">
        <h1>Organization Memory</h1>
      </header>

      <div className="widget-card" style={{ marginBottom: 24 }}>
        <div className="widget-content">
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: 12 }}>
            <input 
              type="text" 
              placeholder="Search across meetings, decisions, action items..." 
              style={{ 
                flex: 1, 
                padding: '12px 16px', 
                borderRadius: 8, 
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-tertiary)',
                color: 'var(--text-primary)',
                outline: 'none'
              }}
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
            <button type="submit" className="btn-primary">Search</button>
          </form>
        </div>
      </div>

      {hasSearched && (
        <div className="widget-card">
          <div className="widget-header">
            <h3>Search Results</h3>
          </div>
          <div className="widget-content" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {loading && <p>Searching...</p>}
            {!loading && results.length === 0 && <p>No results found for "{query}".</p>}
            {results.map(node => (
              <div key={node.id} className="intelligence-item" style={{ border: '1px solid var(--border-color)' }}>
                <div className="item-details">
                  <h4>{node.name}</h4>
                  <p style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
                    Type: {node.label}
                  </p>
                </div>
                <div className="item-meta">
                  <span className="badge low">{node.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
