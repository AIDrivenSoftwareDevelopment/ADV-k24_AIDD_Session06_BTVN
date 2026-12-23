import {useEffect, useState} from 'react';
import {formatBookingSchedule} from './format.js';

const CURRENT_USER = 'Nam';

export default function MyBookingsView() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmingId, setConfirmingId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError('');

    fetch(`/api/bookings?owner=${encodeURIComponent(CURRENT_USER)}`)
      .then((res) => {
        if (!res.ok) throw new Error('Không thể tải danh sách lịch đặt');
        return res.json();
      })
      .then((data) => {
        if (!ignore) setBookings(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message || 'Không thể tải danh sách lịch đặt');
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const handleConfirmCancel = async (bookingId) => {
    setCancellingId(bookingId);
    setError('');
    try {
      const response = await fetch(`/api/bookings/${bookingId}/cancel`, {method: 'PATCH'});
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || 'Không thể hủy lịch');
        return;
      }
      setBookings((prev) =>
        prev.map((item) => (item.id === bookingId ? {...item, status: 'cancelled'} : item)),
      );
      setConfirmingId(null);
    } catch {
      setError('Không thể kết nối máy chủ để hủy lịch');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <section aria-labelledby="my-bookings-heading">
      <h1 id="my-bookings-heading" className="page-title">Lịch của tôi</h1>

      {error && <p className="status-message status-error" role="alert">{error}</p>}
      {loading && <p className="muted-text">Đang tải lịch đặt...</p>}
      {!loading && !error && bookings.length === 0 && (
        <p className="muted-text">Bạn chưa có lịch đặt phòng nào.</p>
      )}

      {!loading && bookings.length > 0 && (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isCancelled = booking.status === 'cancelled';
            const isConfirming = confirmingId === booking.id;
            const isCancelling = cancellingId === booking.id;

            return (
              <article key={booking.id} className="card booking-item-card">
                <h2 className="card-title">{booking.title}</h2>
                <p className="card-meta">{booking.room_name}</p>
                <p className="card-schedule">
                  {formatBookingSchedule(booking.date, booking.start_time, booking.end_time)}
                </p>

                <div className="badge-row">
                  <span className={isCancelled ? 'badge badge-cancelled' : 'badge badge-booked'}>
                    {isCancelled ? 'Đã hủy' : 'Đã đặt'}
                  </span>
                </div>

                {!isCancelled && (
                  <div className="card-actions">
                    {!isConfirming ? (
                      <button
                        type="button"
                        className="btn btn-outline-danger"
                        onClick={() => setConfirmingId(booking.id)}
                      >
                        Hủy lịch
                      </button>
                    ) : (
                      <div className="confirm-actions">
                        <button
                          type="button"
                          className="btn btn-primary"
                          disabled={isCancelling}
                          onClick={() => handleConfirmCancel(booking.id)}
                        >
                          {isCancelling ? 'Đang hủy...' : 'Chắc chắn hủy'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          disabled={isCancelling}
                          onClick={() => setConfirmingId(null)}
                        >
                          Giữ lại
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
