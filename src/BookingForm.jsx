import {useEffect, useState} from 'react';

const empty = {roomId: '1', owner: 'Nam', title: '', date: '2026-12-16', startTime: '09:00', endTime: '10:00'};

export default function BookingForm({initialRoomId}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(() => ({
    ...empty,
    roomId: initialRoomId ? String(initialRoomId) : empty.roomId,
  }));
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    fetch('/api/rooms')
      .then((response) => response.json())
      .then(setRooms)
      .catch(() => {
        setIsError(true);
        setMessage('Không thể tải danh sách phòng họp');
      });
  }, []);

  useEffect(() => {
    if (initialRoomId) {
      setForm((prev) => ({...prev, roomId: String(initialRoomId)}));
      setMessage('');
      setIsError(false);
    }
  }, [initialRoomId]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm({...form, [name]: event.target.value}),
  });

  const submit = async (event) => {
    event.preventDefault();
    setMessage('');
    setIsError(false);
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(form),
      });
      const result = await response.json();
      setIsError(!response.ok);
      setMessage(response.ok ? 'Đã đặt phòng' : result.error);
    } catch {
      setIsError(true);
      setMessage('Không thể kết nối máy chủ');
    }
  };

  return (
    <section aria-labelledby="book-heading">
      <h1 id="book-heading" className="page-title">Đặt phòng</h1>
      <form className="card booking-form" onSubmit={submit}>
        <label className="form-field">
          <span>Phòng</span>
          <select {...field('roomId')}>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>{room.name}</option>
            ))}
          </select>
        </label>
        <label className="form-field">
          <span>Nội dung</span>
          <input {...field('title')} placeholder="Nhập nội dung cuộc họp" />
        </label>
        <label className="form-field">
          <span>Ngày</span>
          <input type="date" {...field('date')} />
        </label>
        <div className="form-time-row">
          <label className="form-field">
            <span>Từ</span>
            <input type="time" {...field('startTime')} />
          </label>
          <label className="form-field">
            <span>Đến</span>
            <input type="time" {...field('endTime')} />
          </label>
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary">Đặt phòng</button>
        </div>
        {message && (
          <p className={isError ? 'status-message status-error' : 'status-message status-success'} role="status">
            {message}
          </p>
        )}
      </form>
    </section>
  );
}
