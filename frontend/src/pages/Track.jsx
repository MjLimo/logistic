import { useState } from 'react';
import { trackingService } from '../services/api';
import './Track.css';

export default function Track() {
  const [trackingNumber, setTrackingNumber] = useState('');
  const [shipment, setShipment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const handleTrack = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setShipment(null);
    setSearched(true);

    if (!trackingNumber.trim()) {
      setError('Please enter a tracking number');
      setLoading(false);
      return;
    }

    try {
      const response = await trackingService.track(trackingNumber);
      if (response.data.success) {
        setShipment(response.data.data);
      } else {
        setError(response.data.message || 'Failed to track shipment');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Tracking number not found');
    } finally {
      setLoading(false);
    }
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
        return '#333';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'pending':
        return 'Pending';
      case 'in_transit':
        return 'In Transit';
      case 'delivered':
        return 'Delivered';
      default:
        return status;
    }
  };

  return (
    <div className="track-container">
      <div className="track-content">
        <h1>Track Your Shipment</h1>
        <p className="track-subtitle">
          Enter your tracking number to get real-time updates on your shipment
        </p>

        <form onSubmit={handleTrack} className="track-form">
          <div className="input-group">
            <input
              type="text"
              placeholder="e.g., KJ-ABC123DEF456"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value.toUpperCase())}
              className="track-input"
              disabled={loading}
            />
            <button
              type="submit"
              className="track-button"
              disabled={loading}
            >
              {loading ? 'Tracking...' : 'Track'}
            </button>
          </div>
        </form>

        {error && (
          <div className="error-message">
            <span>❌</span>
            {error}
          </div>
        )}

        {shipment && (
          <div className="shipment-details">
            <div className="status-card">
              <h2>Shipment Status</h2>
              <div
                className="status-badge"
                style={{ backgroundColor: getStatusColor(shipment.status) }}
              >
                {getStatusLabel(shipment.status)}
              </div>
            </div>

            <div className="details-grid">
              <div className="detail-box">
                <label>Tracking Number</label>
                <p className="tracking-number">{shipment.tracking_number}</p>
              </div>

              <div className="detail-box">
                <label>Current Location</label>
                <p>{shipment.current_location}</p>
              </div>

              <div className="detail-box">
                <label>Sender</label>
                <p>{shipment.sender}</p>
              </div>

              <div className="detail-box">
                <label>Receiver</label>
                <p>{shipment.receiver}</p>
              </div>

              <div className="detail-box">
                <label>Origin</label>
                <p>{shipment.origin}</p>
              </div>

              <div className="detail-box">
                <label>Destination</label>
                <p>{shipment.destination}</p>
              </div>

              <div className="detail-box">
                <label>Shipped Date</label>
                <p>
                  {new Date(shipment.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>

              <div className="detail-box">
                <label>Last Update</label>
                <p>
                  {new Date(shipment.updated_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>

            <div className="timeline">
              <div className="timeline-item">
                <div className="timeline-dot" style={{ backgroundColor: getStatusColor('pending') }}></div>
                <div className="timeline-content">
                  <h4>Order Placed</h4>
                  <p>Your shipment has been created</p>
                </div>
              </div>

              {(shipment.status === 'in_transit' || shipment.status === 'delivered') && (
                <div className="timeline-item">
                  <div className="timeline-dot" style={{ backgroundColor: getStatusColor('in_transit') }}></div>
                  <div className="timeline-content">
                    <h4>In Transit</h4>
                    <p>Your package is on its way</p>
                  </div>
                </div>
              )}

              {shipment.status === 'delivered' && (
                <div className="timeline-item">
                  <div className="timeline-dot" style={{ backgroundColor: getStatusColor('delivered') }}></div>
                  <div className="timeline-content">
                    <h4>Delivered</h4>
                    <p>Your shipment has been delivered</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {searched && !shipment && !loading && !error && (
          <div className="info-message">
            <span>ℹ️</span>
            No shipment found. Please check your tracking number.
          </div>
        )}

        <div className="track-help">
          <h3>Need help?</h3>
          <p>
            If you don't have a tracking number, you can contact our support team at{' '}
            <strong>info@kjlogistics.com</strong> or call <strong>+1 (555) 123-4567</strong>
          </p>
        </div>
      </div>
    </div>
  );
}
