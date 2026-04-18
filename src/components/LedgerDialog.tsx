import React, { useEffect, useState } from 'react';
import { BookOpen, Loader2, AlertCircle, X } from 'lucide-react';
import { apiFetch } from '../api/client';

interface LedgerDialogProps {
  loanId: string | null;
  onClose: () => void;
}

export const LedgerDialog: React.FC<LedgerDialogProps> = ({ loanId, onClose }) => {
  const [ledgers, setLedgers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchLedger = async () => {
      setIsLoading(true);
      setError('');
      try {
        const response = await apiFetch(`/ledgers/get-by-loan/${loanId}`);
        
        let ledgerData = [];
        if (Array.isArray(response)) {
          ledgerData = response;
        } else if (response.data && Array.isArray(response.data)) {
          ledgerData = response.data;
        } else if (response.items && Array.isArray(response.items)) {
          ledgerData = response.items;
        }
        
        setLedgers(ledgerData);
      } catch (err: any) {
        setError(err.message || 'Failed to load ledger records');
      } finally {
        setIsLoading(false);
      }
    };

    if (loanId) {
      fetchLedger();
    }
  }, [loanId]);

  if (!loanId) return null;

  return (
    <div 
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        backdropFilter: 'blur(4px)',
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        animation: 'fadeIn 0.2s ease-out'
      }}
      onClick={onClose}
    >
      <div 
        className="glass-panel"
        style={{
          width: '100%',
          maxWidth: '900px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          overflow: 'hidden'
        }}
        onClick={e => e.stopPropagation()}
      >
        <header style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <BookOpen size={24} style={{ color: 'var(--primary)' }} />
            <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Loan Ledger</h2>
            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', background: 'rgba(255, 255, 255, 0.05)', padding: '0.25rem 0.5rem', borderRadius: '0.25rem' }}>
              Ref: {loanId.substring(0, 8)}...
            </span>
          </div>
          <button 
            onClick={onClose}
            className="btn"
            style={{ padding: '0.5rem', background: 'transparent', color: 'var(--text-muted)' }}
          >
            <X size={20} />
          </button>
        </header>

        <div style={{ padding: '1.5rem', overflowY: 'auto' }}>
          {isLoading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem 0' }}>
               <Loader2 className="animate-spin" size={32} style={{ color: 'var(--primary)' }} />
            </div>
          ) : error ? (
            <div className="error-message" style={{ display: 'flex', justifyContent: 'center', padding: '2rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '0.5rem' }}>
              <AlertCircle size={20} />
              <span style={{ fontSize: '1rem' }}>{error}</span>
            </div>
          ) : (
            <div style={{ borderRadius: '0.5rem', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
                <thead style={{ position: 'sticky', top: 0, zIndex: 10 }}>
                  <tr style={{ background: 'rgba(15, 23, 42, 0.95)', borderBottom: '1px solid var(--border-color)', backdropFilter: 'blur(8px)' }}>
                    <th style={{ padding: '1rem', fontWeight: '500', color: 'var(--text-muted)' }}>Date</th>
                    <th style={{ padding: '1rem', fontWeight: '500', color: 'var(--text-muted)' }}>Type</th>
                    <th style={{ padding: '1rem', fontWeight: '500', color: 'var(--text-muted)' }}>Payment Of</th>
                    <th style={{ padding: '1rem', fontWeight: '500', color: 'var(--text-muted)' }}>Debit</th>
                    <th style={{ padding: '1rem', fontWeight: '500', color: 'var(--text-muted)' }}>Credit</th>
                    <th style={{ padding: '1rem', fontWeight: '500', color: 'var(--text-muted)' }}>Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {ledgers.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                        No ledger entries found for this loan.
                      </td>
                    </tr>
                  ) : (
                    ledgers.map((row, idx) => (
                      <tr key={row.id || idx} style={{ borderBottom: '1px solid var(--border-color)', background: idx % 2 === 0 ? 'rgba(0, 0, 0, 0.2)' : 'transparent' }}>
                        <td style={{ padding: '1rem', whiteSpace: 'nowrap' }}>
                          {row.ledgerDate ? new Date(row.ledgerDate).toLocaleDateString() : '-'}
                        </td>
                        <td style={{ padding: '1rem' }}>
                          <span style={{ padding: '0.25rem 0.5rem', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '999px', fontSize: '0.875rem' }}>
                            {row.type || 'Unknown'}
                          </span>
                        </td>
                        <td style={{ padding: '1rem', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {row.typeOfPayment || '-'}
                        </td>
                        <td style={{ padding: '1rem', color: '#EF4444' }}>
                          {row.debit ? `$${Number(row.debit).toLocaleString()}` : '-'}
                        </td>
                        <td style={{ padding: '1rem', color: 'var(--secondary)' }}>
                          {row.credit ? `$${Number(row.credit).toLocaleString()}` : '-'}
                        </td>
                        <td style={{ padding: '1rem', fontWeight: 'bold' }}>
                          {row.balance !== undefined ? `$${Number(row.balance).toLocaleString()}` : '-'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
