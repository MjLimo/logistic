import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { inquiryService, ordersService } from '../services/api';
import './Admin.css';

export default function Admin() {
  const [summary, setSummary] = useState({
    totalOrders: 0,
    totalInquiries: 0,
    needsAttention: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchSummary = useCallback(async () => {
    setLoading(true);

    try {
      const [ordersResponse, allInquiriesResponse, newInquiriesResponse] = await Promise.all([
        ordersService.getOrders(1, ''),
        inquiryService.getInquiries(1, '', ''),
        inquiryService.getInquiries(1, '', 'new'),
      ]);

      setSummary({
        totalOrders: ordersResponse.data.pagination?.total || 0,
        totalInquiries: allInquiriesResponse.data.pagination?.total || 0,
        needsAttention: newInquiriesResponse.data.needs_attention || 0,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchSummary();
  }, [fetchSummary]);

  return (
    <div className="admin-container">
      <div className="admin-header dashboard-header">
        <div>
          <p className="admin-eyebrow">Admin Dashboard</p>
          <h1>Operations Overview</h1>
          <p>Review new customer inquiries, create orders, and keep delivery status history clean.</p>
        </div>
      </div>

      {summary.needsAttention > 0 && (
        <div className="alert alert-warning">
          <span>!</span>
          {summary.needsAttention} inquiry{summary.needsAttention === 1 ? '' : 'ies'} need a call or email follow-up.
        </div>
      )}

      <section className="dashboard-grid">
        <Link to="/admin/inquiries" className="dashboard-card dashboard-card-accent">
          <span className="dashboard-card-label">Inquiries</span>
          <strong>{loading ? '...' : summary.totalInquiries}</strong>
          <p>{summary.needsAttention} new need attention</p>
        </Link>

        <Link to="/admin/orders" className="dashboard-card">
          <span className="dashboard-card-label">Orders</span>
          <strong>{loading ? '...' : summary.totalOrders}</strong>
          <p>Create orders and update delivery progress</p>
        </Link>
      </section>
    </div>
  );
}
