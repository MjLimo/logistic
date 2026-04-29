import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { inquiryService } from '../services/api';
import './Admin.css';

export default function AdminInquiries() {
  const [inquiries, setInquiries] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [needsAttention, setNeedsAttention] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('new');
  const [currentPage, setCurrentPage] = useState(1);

  const fetchInquiries = useCallback(async (page = 1, search = '', status = 'new') => {
    setLoading(true);
    setError('');

    try {
      const response = await inquiryService.getInquiries(page, search, status);
      if (response.data.success) {
        setInquiries(response.data.data);
        setPagination(response.data.pagination);
        setNeedsAttention(response.data.needs_attention || 0);
      } else {
        setError(response.data.message || 'Failed to fetch inquiries');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching inquiries');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchInquiries(1, '', 'new');
  }, [fetchInquiries]);

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchInquiries(1, searchTerm, statusFilter);
  };

  const handleAcknowledgeInquiry = async (inquiry) => {
    setLoading(true);
    setError('');

    try {
      const response = await inquiryService.acknowledge(
        inquiry.id,
        inquiry.email ? 'Admin acknowledged inquiry for email or call follow-up.' : 'Admin acknowledged inquiry for call follow-up.'
      );

      if (response.data.success) {
        setSuccess(response.data.message);
        fetchInquiries(currentPage, searchTerm, statusFilter);
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(response.data.message || 'Failed to acknowledge inquiry');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error acknowledging inquiry');
    } finally {
      setLoading(false);
    }
  };

  const getInquiryStatusColor = (status) => {
    switch (status) {
      case 'new':
        return '#ff9500';
      case 'acknowledged':
        return '#0066cc';
      case 'closed':
        return '#00cc00';
      default:
        return '#666';
    }
  };

  const formatHistoryDate = (value) => {
    if (!value) return '';

    return new Date(value).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="admin-container">
      <div className="admin-header page-header-row">
        <div>
          <p className="admin-eyebrow">Customer Follow-up</p>
          <h1>Inquiries</h1>
          <p>Track inquiries separately from shipment orders.</p>
        </div>
        <Link to="/admin" className="btn btn-secondary">Dashboard</Link>
      </div>

      {needsAttention > 0 && (
        <div className="alert alert-warning">
          <span>!</span>
          {needsAttention} inquiry{needsAttention === 1 ? '' : 'ies'} need a call or email follow-up.
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <section className="orders-section">
        <div className="section-heading-row">
          <div>
            <h2>Inquiry Queue ({pagination?.total || 0})</h2>
            <p>Acknowledge an inquiry after you call the customer or prepare an email follow-up.</p>
          </div>
          <span className="attention-pill">{needsAttention} new</span>
        </div>

        <form onSubmit={handleSearch} className="search-form inquiry-search-form">
          <input
            type="text"
            placeholder="Search name, phone, email, address, or inquiry ID"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="search-input status-filter"
          >
            <option value="">All statuses</option>
            <option value="new">New</option>
            <option value="acknowledged">Acknowledged</option>
            <option value="closed">Closed</option>
          </select>
          <button type="submit" className="btn btn-search" disabled={loading}>
            Search
          </button>
        </form>

        {loading && !inquiries.length ? (
          <p className="loading-text">Loading inquiries...</p>
        ) : inquiries.length === 0 ? (
          <p className="no-orders">No inquiries found.</p>
        ) : (
          <>
            <div className="orders-table-wrapper">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Inquiry ID</th>
                    <th>Full Name</th>
                    <th>Contact</th>
                    <th>Address</th>
                    <th>Notes</th>
                    <th>Status</th>
                    <th>History</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {inquiries.map((inquiry) => (
                    <tr key={inquiry.id}>
                      <td className="tracking-cell">{inquiry.id}</td>
                      <td>{inquiry.full_name}</td>
                      <td>
                        <div className="contact-cell">
                          <span>{inquiry.phone}</span>
                          <span>{inquiry.email || 'Email not provided'}</span>
                        </div>
                      </td>
                      <td>{inquiry.address}</td>
                      <td className="notes-cell">{inquiry.notes}</td>
                      <td>
                        <span
                          className="status-badge"
                          style={{ backgroundColor: getInquiryStatusColor(inquiry.status) }}
                        >
                          {inquiry.status}
                        </span>
                      </td>
                      <td>
                        <div className="history-list">
                          {inquiry.history?.length ? (
                            inquiry.history.slice(0, 3).map((history, index) => (
                              <span key={`${history.created_at}-${index}`}>
                                <strong>{history.action}</strong>
                                {history.to_status ? ` to ${history.to_status}` : ''}
                                {history.user_uid
                                  ? ` by ${history.user_uid}${history.user ? ` (${history.user})` : ''}`
                                  : ''}
                                {history.created_at ? ` - ${formatHistoryDate(history.created_at)}` : ''}
                              </span>
                            ))
                          ) : (
                            <span>No history yet</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <button
                          className="btn-edit"
                          onClick={() => handleAcknowledgeInquiry(inquiry)}
                          disabled={loading || inquiry.status === 'acknowledged'}
                        >
                          Acknowledge
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pagination && pagination.last_page > 1 && (
              <div className="pagination">
                <button
                  className="btn-page"
                  onClick={() => {
                    setCurrentPage(currentPage - 1);
                    fetchInquiries(currentPage - 1, searchTerm, statusFilter);
                  }}
                  disabled={currentPage === 1 || loading}
                >
                  Previous
                </button>

                <span className="page-info">
                  Page {pagination.current_page} of {pagination.last_page}
                </span>

                <button
                  className="btn-page"
                  onClick={() => {
                    setCurrentPage(currentPage + 1);
                    fetchInquiries(currentPage + 1, searchTerm, statusFilter);
                  }}
                  disabled={currentPage === pagination.last_page || loading}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
