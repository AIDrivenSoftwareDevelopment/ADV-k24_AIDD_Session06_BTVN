import {useEffect, useState} from 'react';
import {formatDateVN, formatTimeRange} from './format.js';

const DEFAULT_DATE = '2026-12-14';

export default function RoomsView({onSelectRoom}) {
  const [selectedDate, setSelectedDate] = useState(DEFAULT_DATE);
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError('');

    Promise.all([
      fetch('/api/rooms').then((res) => {
        if (!res.ok) throw new Error('Không thể tải danh sách phòng họp');
        return res.json();
      }),
      fetch(`/api/bookings?date=${encodeURIComponent(selectedDate)}&status=booked`).then((res) => {
        if (!res.ok) throw new Error('Không thể tải lịch phòng họp');
        return res.json();
      }),
    ])
      .then(([roomsData, bookingsData]) => {
        if (ignore) return;
        setRooms(roomsData);
        setBookings(bookingsData);
      })
      .catch((err) => {
        if (ignore) return;
        setError(err.message || 'Không thể tải dữ liệu phòng họp');
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [selectedDate]);

  const bookingsByRoom = bookings.reduce((acc, booking) => {
    const key = String(booking.room_id);
    if (!acc[key]) acc[key] = [];
    acc[key].push(booking);
    return acc;
  }, {});

  return (
    <section aria-labelledby="rooms-heading">
      <h1 id="rooms-heading" className="page-title">Phòng họp</h1>

      <div className="toolbar">
        <label className="date-pill">
          <span className="date-pill-text">Ngày: {formatDateVN(selectedDate)}</span>
          <input
            type="date"
            className="date-pill-input"
            aria-label="Chọn ngày"
            value={selectedDate}
            onChange={(event) => {
              if (event.target.value) setSelectedDate(event.target.value);
            }}
            onClick={(event) => {
              try {
                event.currentTarget.showPicker?.();
              } catch {
                // Ignore browsers that block or do not support showPicker()
              }
            }}
          />
        </label>
      </div>

      {error && <p className="status-message status-error" role="alert">{error}</p>}
      {loading && rooms.length === 0 && <p className="muted-text">Đang tải danh sách phòng họp...</p>}

      {!loading && !error && rooms.length === 0 && (
        <p className="muted-text">Chưa có phòng họp nào.</p>
      )}

      {rooms.length > 0 && (
        <div className="card-grid">
          {rooms.map((room) => {
            const roomBookings = bookingsByRoom[String(room.id)] || [];
            return (
              <article key={room.id} className="card room-card">
                <h2 className="card-title">{room.name}</h2>
                <p className="card-meta">Sức chứa: {room.capacity} người</p>
                <div className="room-slots">
                  {roomBookings.length === 0 ? (
                    <p className="room-slot">Còn trống cả ngày</p>
                  ) : (
                    roomBookings.map((slot) => (
                      <p key={slot.id} className="room-slot">
                        {formatTimeRange(slot.start_time, slot.end_time)} đã đặt
                      </p>
                    ))
                  )}
                </div>
                <div className="card-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => onSelectRoom(room.id)}
                  >
                    Đặt phòng này
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
