import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');

  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    return send(response, 200, db.prepare('SELECT id, name, capacity FROM rooms ORDER BY id').all());
  }

  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const owner = url.searchParams.get('owner');
    const date = url.searchParams.get('date');
    const status = url.searchParams.get('status');
    const conditions = [];
    const params = [];

    if (owner) {
      conditions.push('b.owner = ?');
      params.push(owner);
    }
    if (date) {
      conditions.push('b.date = ?');
      params.push(date);
    }
    if (status) {
      conditions.push('b.status = ?');
      params.push(status);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = db
      .prepare(`
        SELECT b.id, b.room_id, r.name AS room_name, b.owner, b.title, b.date, b.start_time, b.end_time, b.status
        FROM bookings b
        JOIN rooms r ON r.id = b.room_id
        ${whereClause}
        ORDER BY CASE WHEN b.status = 'cancelled' THEN 1 ELSE 0 END, b.date ASC, b.start_time ASC, b.id ASC
      `)
      .all(...params);
    return send(response, 200, rows);
  }

  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let raw = '';
    for await (const chunk of request) raw += chunk;
    let payload;
    try {
      payload = JSON.parse(raw);
    } catch {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }

    const roomId = Number(payload.roomId);
    const owner = typeof payload.owner === 'string' ? payload.owner.trim() : '';
    const title = typeof payload.title === 'string' ? payload.title.trim() : '';
    const date = typeof payload.date === 'string' ? payload.date.trim() : '';
    const startTime = typeof payload.startTime === 'string' ? payload.startTime.trim() : '';
    const endTime = typeof payload.endTime === 'string' ? payload.endTime.trim() : '';

    if (!Number.isInteger(roomId) || roomId <= 0 || !owner || !title || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }

    const room = db.prepare('SELECT id FROM rooms WHERE id = ?').get(roomId);
    if (!room) {
      return send(response, 404, {error: 'Không tìm thấy phòng họp'});
    }

    const clash = db
      .prepare("SELECT id FROM bookings WHERE room_id = ? AND date = ? AND status != 'cancelled' AND start_time < ? AND end_time > ?")
      .get(roomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});

    const result = db
      .prepare("INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status) VALUES (?, ?, ?, ?, ?, ?, 'booked')")
      .run(roomId, owner, title, date, startTime, endTime);
    return send(response, 201, {ok: true, id: Number(result.lastInsertRowid)});
  }

  const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if ((request.method === 'PATCH' || request.method === 'POST') && cancelMatch) {
    const id = Number(cancelMatch[1]);
    const existing = db.prepare('SELECT id, status FROM bookings WHERE id = ?').get(id);
    if (!existing) {
      return send(response, 404, {error: 'Không tìm thấy lịch đặt'});
    }
    if (existing.status !== 'cancelled') {
      db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(id);
    }
    const updated = db
      .prepare(`
        SELECT b.id, b.room_id, r.name AS room_name, b.owner, b.title, b.date, b.start_time, b.end_time, b.status
        FROM bookings b
        JOIN rooms r ON r.id = b.room_id
        WHERE b.id = ?
      `)
      .get(id);
    return send(response, 200, {ok: true, booking: updated});
  }

  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
