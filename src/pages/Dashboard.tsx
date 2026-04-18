import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, LayoutDashboard, Loader2, AlertCircle } from 'lucide-react';
import { apiFetch } from '../api/client';
import { LedgerDialog } from '../components/LedgerDialog';

export const Dashboard: React.FC = () => {
  const { logout } = useAuth();
  const [loans, setLoans] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedLoanId, setSelectedLoanId] = useState<string | null>(null);

  useEffect(() => {
    const fetchLoans = async () => {
      try {
        const response = await apiFetch('/loans');
        
        // Handle paginated responses like { data: [] } or { items: [] } or direct arrays
        let loansData = [];
        if (Array.isArray(response)) {
          loansData = response;
        } else if (response.data && Array.isArray(response.data)) {
          loansData = response.data;
        } else if (response.items && Array.isArray(response.items)) {
          loansData = response.items;
        }
        
        setLoans(loansData);
      } catch (err: any) {
        setError(err.message || 'Failed to load loans');
      } finally {
        setIsLoading(false);
      }
    };

    fetchLoans();
  }, []);

  return (
    <div style={{ minHeight: '100vh', padding: '2rem' }}>
      <header className="glass-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 2rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <LayoutDashboard size={24} style={{ color: 'var(--primary)' }} />
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Portal Dashboard</h2>
        </div>
        
        <button onClick={logout} className="btn" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
          <LogOut size={18} />
          Sign Out
        </button>
      </header>

      <main className="glass-panel" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h3>All Loans</h3>
            <p>View and manage all active loans in the system.</p>
          </div>
          <div style={{ padding: '0.5rem 1rem', background: 'rgba(79, 70, 229, 0.1)', color: 'var(--primary)', borderRadius: '0.5rem', fontWeight: 'bold' }}>
            Total: {loans.length}
          </div>
        </div>
        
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
          <div style={{ overflowX: 'auto', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: 'rgba(15, 23, 42, 0.8)', borderBottom: '1px solid var(--border-color)' }}>
                  <th style={{ padding: '1rem', fontWeight: '500', color: 'var(--text-muted)' }}>Borrower Name</th>
                  <th style={{ padding: '1rem', fontWeight: '500', color: 'var(--text-muted)' }}>Collateral Address</th>
                  <th style={{ padding: '1rem', fontWeight: '500', color: 'var(--text-muted)' }}>Origination Date</th>
                  <th style={{ padding: '1rem', fontWeight: '500', color: 'var(--text-muted)' }}>Principal</th>
                  <th style={{ padding: '1rem', fontWeight: '500', color: 'var(--text-muted)' }}>Interest Rate</th>
                  <th style={{ padding: '1rem', fontWeight: '500', color: 'var(--text-muted)' }}>Maturity Date</th>
                </tr>
              </thead>
              <tbody>
                {loans.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                      No loans found.
                    </td>
                  </tr>
                ) : (
                  loans.map((loan, idx) => (
                    <tr 
                      key={loan.id || idx} 
                      onClick={() => loan.id && setSelectedLoanId(loan.id)}
                      style={{ 
                        borderBottom: '1px solid var(--border-color)', 
                        background: idx % 2 === 0 ? 'transparent' : 'rgba(255, 255, 255, 0.02)',
                        cursor: loan.id ? 'pointer' : 'default',
                        transition: 'background 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        if (loan.id) e.currentTarget.style.background = 'rgba(79, 70, 229, 0.1)';
                      }}
                      onMouseLeave={(e) => {
                        if (loan.id) e.currentTarget.style.background = idx % 2 === 0 ? 'transparent' : 'rgba(255, 255, 255, 0.02)';
                      }}
                    >
                      <td style={{ padding: '1rem', color: 'var(--text-main)', fontWeight: '500' }}>
                        {loan.borrower?.user?.fullName || loan.borrower?.user?.firstName || loan.borrower?.llc?.name || loan.borrower?.bankingName || loan.borrower?.accountName || loan.borrowerName || '-'}
                      </td>
                      <td style={{ padding: '1rem', maxWidth: '250px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {loan.collaterals && loan.collaterals.length > 0 && loan.collaterals[0].address ? loan.collaterals[0].address : '-'}
                      </td>
                      <td style={{ padding: '1rem' }}>
                        {loan.originationDate ? new Date(loan.originationDate).toLocaleDateString() : '-'}
                      </td>
                      <td style={{ padding: '1rem' }}>
                        {loan.principal !== undefined ? `$${Number(loan.principal).toLocaleString()}` : (loan.totalLoanAmount !== undefined ? `$${Number(loan.totalLoanAmount).toLocaleString()}` : '-')}
                      </td>
                      <td style={{ padding: '1rem' }}>{loan.interestRate ? `${loan.interestRate}%` : '-'}</td>
                      <td style={{ padding: '1rem' }}>{loan.maturityDate ? new Date(loan.maturityDate).toLocaleDateString() : '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>

      <LedgerDialog 
        loanId={selectedLoanId} 
        onClose={() => setSelectedLoanId(null)} 
      />
    </div>
  );
};
