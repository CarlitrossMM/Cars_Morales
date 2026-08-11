import { useState, useEffect, useRef } from 'react';
import { services, categories } from '../data/services';
import { ServiceIcon } from './ServiceCard';

/* ──────────────────────────────────────────────────────
   Fuzzy Search Engine (simula Elastic Search)
   - Levenshtein distance para tolerancia a errores
   - Scoring por relevancia (nombre > tags > descripcion)
   - Highlighting de coincidencias
   ────────────────────────────────────────────────────── */

function levenshtein(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

function fuzzyMatch(query, text, maxDist = 2) {
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  if (t.includes(q)) return { match: true, score: 10, type: 'exact' };

  const words = t.split(/\s+/);
  for (const word of words) {
    if (levenshtein(q, word) <= maxDist) {
      return { match: true, score: 5, type: 'fuzzy' };
    }
    if (word.startsWith(q.substring(0, Math.max(2, q.length - 1)))) {
      return { match: true, score: 7, type: 'prefix' };
    }
  }

  return { match: false, score: 0, type: 'none' };
}

function searchServices(query) {
  if (!query || query.trim().length < 2) return [];

  const q = query.trim().toLowerCase();
  const results = [];

  for (const service of services) {
    let totalScore = 0;
    let matched = false;

    // Nombre (peso 3x)
    const nameMatch = fuzzyMatch(q, service.nombre, 2);
    if (nameMatch.match) { totalScore += nameMatch.score * 3; matched = true; }

    // Tags (peso 2x)
    for (const tag of service.tags) {
      const tagMatch = fuzzyMatch(q, tag, 1);
      if (tagMatch.match) { totalScore += tagMatch.score * 2; matched = true; break; }
    }

    // Descripción (peso 1x)
    const descMatch = fuzzyMatch(q, service.descripcion, 2);
    if (descMatch.match) { totalScore += descMatch.score; matched = true; }

    if (matched) {
      results.push({ ...service, _score: totalScore });
    }
  }

  // Ordenar por relevancia
  results.sort((a, b) => b._score - a._score);
  return results;
}

function highlightText(text, query) {
  if (!query || query.length < 2) return text;
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);
  return parts.map((part, i) =>
    regex.test(part) ? <mark key={i}>{part}</mark> : part
  );
}

function getSuggestions(query) {
  if (!query || query.length < 2) return [];
  const allTags = [...new Set(services.flatMap(s => s.tags))];
  return allTags
    .filter(tag => {
      const dist = levenshtein(query.toLowerCase(), tag.toLowerCase());
      return dist <= 3 && dist > 0 && !tag.toLowerCase().includes(query.toLowerCase());
    })
    .slice(0, 3);
}

function getCategoryLabel(catId) {
  const cat = categories.find(c => c.id === catId);
  return cat ? cat.label : catId;
}

/* ──────────────────────────────────────────────────────
   ElasticSearch Component
   ────────────────────────────────────────────────────── */

export default function ElasticSearch({ onSelectService }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const containerRef = useRef(null);

  useEffect(() => {
    const r = searchServices(query);
    setResults(r);
    setShowDropdown(query.trim().length >= 2);
    setSuggestions(r.length === 0 ? getSuggestions(query) : []);
  }, [query]);

  // Close on outside click
  useEffect(() => {
    function handleClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSelect = (service) => {
    setQuery('');
    setShowDropdown(false);
    onSelectService && onSelectService(service);
  };

  const handleSuggestion = (term) => {
    setQuery(term);
  };

  return (
    <div className="search-container" ref={containerRef}>
      <div className="search-input-wrap">
        <div className="search-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </div>
        <input
          type="text"
          className="search-input"
          placeholder="Buscar servicio... (ej: frenos, afinación, pintura)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.length >= 2 && setShowDropdown(true)}
        />
        {query && (
          <button className="search-clear" onClick={() => { setQuery(''); setShowDropdown(false); }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>

      {showDropdown && (
        <div className="search-dropdown">
          {results.length > 0 ? (
            <>
              <div className="search-dropdown-header">
                {results.length} resultado{results.length !== 1 ? 's' : ''} encontrado{results.length !== 1 ? 's' : ''}
              </div>
              {results.map((service) => (
                <div key={service.id} className="search-result" onClick={() => handleSelect(service)}>
                  <div className="search-result-icon">
                    <ServiceIcon name={service.icon} />
                  </div>
                  <div className="search-result-content">
                    <div className="search-result-name">
                      {highlightText(service.nombre, query)}
                    </div>
                    <div className="search-result-cat">
                      {getCategoryLabel(service.categoria)}
                    </div>
                  </div>
                  <div className="search-result-price">{service.precio}</div>
                </div>
              ))}
            </>
          ) : (
            <div className="search-no-results">
              <div className="search-no-results-title">Sin resultados para "{query}"</div>
              <div className="search-no-results-text">
                Intenta con otra palabra o revisa nuestro catálogo completo.
              </div>
            </div>
          )}

          {suggestions.length > 0 && (
            <>
              <div className="search-dropdown-header">¿Quizás quisiste decir?</div>
              {suggestions.map((s, i) => (
                <div key={i} className="search-suggestion" onClick={() => handleSuggestion(s)}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <strong>{s}</strong>
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}
