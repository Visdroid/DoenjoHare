import { useEffect, useState } from 'react';
import { Container, Table, Badge, Alert, Card } from 'react-bootstrap';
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
      <h2 className="mb-3">My Bookings</h2>
      {error && <Alert variant="danger">{error}</Alert>}

      {bookings.length === 0 && (
        <Card className="fade-up">
          <Card.Body className="text-center py-5">
            <h5>No bookings yet</h5>
            <p className="text-muted mb-0">
              Head to <strong style={{ color: '#f0b429' }}>Discover</strong> and request your first barber.
            </p>
          </Card.Body>
        </Card>
      )}

      {bookings.length > 0 && (
        <Card className="fade-up">
          <Card.Body className="p-0">
            <Table responsive hover className="mb-0">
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
                      <Badge bg={badgeColor(b.status)} className="text-capitalize">
                        {b.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      )}
    </Container>
  );
}