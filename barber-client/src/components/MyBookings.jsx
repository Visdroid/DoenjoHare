import { useEffect, useState } from 'react';
import { Container, Table, Badge, Alert } from 'react-bootstrap';
import api from '../api.js';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/bookings/mine')
      .then((res) => setBookings(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load'));
  }, []);

  function badgeColor(status) {
    if (status === 'accepted') return 'success';
    if (status === 'completed') return 'primary';
    if (status === 'cancelled') return 'danger';
    return 'warning';
  }

  return (
    <Container className="my-4">
      <h2>My Bookings</h2>
      {error && <Alert variant="danger">{error}</Alert>}
      {bookings.length === 0 && <p>No bookings yet.</p>}
      {bookings.length > 0 && (
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>Barber</th>
              <th>City</th>
              <th>Location</th>
              <th>Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b._id}>
                <td>{b.barberId?.name || '—'}</td>
                <td>{b.barberId?.city || '—'}</td>
                <td>{b.location}</td>
                <td>{new Date(b.date).toLocaleString()}</td>
                <td>
                  <Badge bg={badgeColor(b.status)}>{b.status}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Container>
  );
}