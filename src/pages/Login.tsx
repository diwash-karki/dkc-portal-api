import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Key, Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { apiFetch, setAuthToken } from '../api/client';

export const Login: React.FC = () => {
  const [tokenInput, setTokenInput] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!tokenInput.trim()) {
      setError('Please enter an access token.');
      return;
    }

    setIsLoading(true);

    try {
      // Temporarily set the token without persisting to localStorage yet
      // This is purely to test if the token is valid for the API requests
      const headers = new Headers();
      headers.set('Authorization', `Bearer ${tokenInput}`);
      headers.set('Content-Type', 'application/json');

      try {
        // Ping `my-info` or another protected route to verify the token
        const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
        const response = await fetch(`${API_BASE_URL}/users/user/my-info`, {
          headers
        });

        if (!response.ok) {
           // Try one more alternative if my-info fails (e.g. loans)
           const altResponse = await fetch(`${API_BASE_URL}/loans?take=1`, { headers });
           if (!altResponse.ok) {
              throw new Error('Invalid access token');
           }
        }
      } catch (validationErr) {
        throw new Error('Invalid access token. Please verify and try again.');
      }

      // If we reach here, the token works
      login(tokenInput);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Invalid token. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '480px', padding: '2.5rem' }}>
        <div className="text-center mb-6">
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '3rem', height: '3rem', borderRadius: '1rem', background: 'rgba(79, 70, 229, 0.2)', color: 'var(--primary)', marginBottom: '1rem' }}>
            <Key size={24} />
          </div>
          <h2>Authenticate</h2>
          <p>Enter your Access Token to enter the portal.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-label" htmlFor="token">Access Token</label>
            <textarea
              id="token"
              className="input-field"
              placeholder="eyJhbGciOiJIUzI1NiIsInR5..."
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              disabled={isLoading}
              rows={4}
              style={{ resize: 'none', fontFamily: 'monospace' }}
            />
          </div>

          {error && (
            <div className="error-message mb-6" style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '0.75rem', borderRadius: '0.5rem' }}>
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}

          <button type="submit" className="btn btn-primary w-full mt-4" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                Verifying Token...
              </>
            ) : (
              'Access Dashboard'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
