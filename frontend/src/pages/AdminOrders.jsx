import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ordersService } from '../services/api';
import './Admin.css';

const emptyOrderForm = {
  sender: '',
  receiver: '',
  origin: '',
  destination: '',
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createForm, setCreateForm] = useState(emptyOrderForm);
  const [editingOrder, setEditingOrder] = useState(null);
  const [statusForm, setStatusForm] = useState({
    status: '',
    current_location: '',
  });

  const fetchOrders = useCallback(async (page = 1, search = '') => {
    setLoading(true);
    setError('');

    try {
      const response = await ordersService.getOrders(page, search);
      if (response.data.success) {
        setOrders(response.data.data);
        setPagination(response.data.pagination);
      } else {
        setError(response.data.message || 'Failed to fetch orders');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching orders');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchOrders(1, '');
  }, [fetchOrders]);

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchOrders(1, searchTerm);
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!createForm.sender || !createForm.receiver || !createForm.origin || !createForm.destination) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    try {
      const response = await ordersService.createOrder(createForm);
      if (response.data.success) {
        setSuccess('Order created successfully!');
        setCreateForm(emptyOrderForm);
        setShowCreateForm(false);
        fetchOrders(1, searchTerm);
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(response.data.message || 'Failed to create order');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating order');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!statusForm.status) {
      setError('Please select a status');
      setLoading(false);
      return;
    }

    try {
      const response = await ordersService.updateOrderStatus(
        editingOrder.id,
        statusForm.status,
        statusForm.current_location || null
      );
      if (response.data.success) {
        setSuccess('Order status updated successfully!');
        setEditingOrder(null);
        fetchOrders(currentPage, searchTerm);
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(response.data.message || 'Failed to update order');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error updating order');
    } finally {
      setLoading(false);
    }
  };

  const openStatusForm = (order) => {
    setEditingOrder(order);
    setStatusForm({
      status: order.status,
      current_location: order.current_location,
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return '#ff9500';
      case 'in_transit':
        return '#0066cc';
      case 'delivered':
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
          <p className="admin-eyebrow">Shipment Tracking</p>
          <h1>Orders</h1>
          <p>Create delivery orders and update shipment status history.</p>
        </div>
        <Link to="/admin" className="btn btn-secondary">Dashboard</Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="admin-toolbar">
        <button
          className="btn btn-create"
          onClick={() => setShowCreateForm(!showCreateForm)}
          disabled={loading}
        >
          {showCreateForm ? 'Close' : '+ Create Order'}
        </button>

        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Search by tracking number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="btn btn-search" disabled={loading}>
            Search
          </button>
        </form>
      </div>

      {showCreateForm && (
        <div className="create-order-form">
          <h2>Create New Order</h2>
          <form onSubmit={handleCreateOrder}>
            <div className="form-grid">
              <div className="form-group">
                <label>Sender Name</label>
                <input
                  type="text"
                  value={createForm.sender}
                  onChange={(e) => setCreateForm({ ...createForm, sender: e.target.value })}
                  placeholder="e.g., John Smith"
                  disabled={loading}
                  required
                />
              </div>

              <div className="form-group">
                <label>Receiver Name</label>
                <input
                  type="text"
                  value={createForm.receiver}
                  onChange={(e) => setCreateForm({ ...createForm, receiver: e.target.value })}
                  placeholder="e.g., Jane Doe"
                  disabled={loading}
                  required
                />
              </div>

              <div className="form-group">
                <label>Origin</label>
                <input
                  type="text"
                  value={createForm.origin}
                  onChange={(e) => setCreateForm({ ...createForm, origin: e.target.value })}
                  placeholder="e.g., Manila"
                  disabled={loading}
                  required
                />
              </div>

              <div className="form-group">
                <label>Destination</label>
                <input
                  type="text"
                  value={createForm.destination}
                  onChange={(e) => setCreateForm({ ...createForm, destination: e.target.value })}
                  placeholder="e.g., Cebu"
                  disabled={loading}
                  required
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Creating...' : 'Create Order'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowCreateForm(false)}
                disabled={loading}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <section className="orders-section">
        <h2>Orders ({pagination?.total || 0})</h2>

        {loading && !orders.length ? (
          <p className="loading-text">Loading orders...</p>
        ) : orders.length === 0 ? (
          <p className="no-orders">No orders found.</p>
        ) : (
          <>
            <div className="orders-table-wrapper">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Tracking #</th>
                    <th>Sender</th>
                    <th>Receiver</th>
                    <th>Origin</th>
                    <th>Destination</th>
                    <th>Status</th>
                    <th>Current Location</th>
                    <th>History</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td className="tracking-cell">{order.tracking_number}</td>
                      <td>{order.sender}</td>
                      <td>{order.receiver}</td>
                      <td>{order.origin}</td>
                      <td>{order.destination}</td>
                      <td>
                        <span
                          className="status-badge"
                          style={{ backgroundColor: getStatusColor(order.status) }}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td>{order.current_location}</td>
                      <td>
                        <div className="history-list">
                          {order.history?.length ? (
                            order.history.slice(0, 3).map((history, index) => (
                              <span key={`${history.created_at}-${index}`}>
                                <strong>{history.to_status}</strong>
                                {history.from_status ? ` from ${history.from_status}` : ''}
                                {history.current_location ? ` at ${history.current_location}` : ''}
                                {history.user_uid ? ` by ${history.user_uid}` : ''}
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
                          onClick={() => openStatusForm(order)}
                          disabled={loading || editingOrder?.id === order.id}
                        >
                          Update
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
                    fetchOrders(currentPage - 1, searchTerm);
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
                    fetchOrders(currentPage + 1, searchTerm);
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

      {editingOrder && (
        <div className="modal-overlay" onClick={() => setEditingOrder(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Update Order Status</h3>
              <button className="modal-close" onClick={() => setEditingOrder(null)}>
                x
              </button>
            </div>

            <form onSubmit={handleUpdateStatus} className="modal-form">
              <div className="form-group">
                <label>Tracking Number</label>
                <input type="text" value={editingOrder.tracking_number} disabled />
              </div>

              <div className="form-group">
                <label>Status</label>
                <select
                  value={statusForm.status}
                  onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value })}
                  disabled={loading}
                  required
                >
                  <option value="">Select status</option>
                  <option value="pending">Pending</option>
                  <option value="in_transit">In Transit</option>
                  <option value="delivered">Delivered</option>
                </select>
              </div>

              <div className="form-group">
                <label>Current Location</label>
                <input
                  type="text"
                  value={statusForm.current_location}
                  onChange={(e) => setStatusForm({ ...statusForm, current_location: e.target.value })}
                  placeholder="e.g., Manila Hub"
                  disabled={loading}
                />
              </div>

              {editingOrder.history?.length > 0 && (
                <div className="modal-history">
                  <h4>Status History</h4>
                  {editingOrder.history.map((history, index) => (
                    <div className="history-entry" key={`${history.created_at}-${index}`}>
                      <strong>{history.to_status}</strong>
                      <span>{history.current_location || 'No location'}</span>
                      <span>
                        {history.user_uid
                          ? `Updated by ${history.user_uid}${history.user ? ` (${history.user})` : ''}`
                          : 'System entry'}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="modal-actions">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Updating...' : 'Update Status'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEditingOrder(null)}
                  disabled={loading}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
