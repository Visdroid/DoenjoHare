import { useState, useEffect } from 'react';
import { Container, Form, Button, Alert, Card } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api.js';

export default function BookService() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [barber, setBarber] = useState(null);
  const [form, setForm] = useState({ location: '', date: '', notes: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    api.get(`/barbers/${id}`).then((res) => setBarber(res.data)).catch(console.error);
  }, [id]);

  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/bookings', {
        barberId: id,
        location: form.location,
        date: form.date,
        notes: form.notes,
      });
      setSuccess('Booking requested! Redirecting to your bookings…');
      setTimeout(() => navigate('/my-bookings'), 1300);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create booking');
    }
  }

  return (
    <Container className="my-5" style={{ maxWidth: 600 }}>
      <Card className="fade-up">
        <Card.Body className="p-4">
          <h2 className="mb-1">Request {barber?.name || 'a barber'}</h2>
          <p className="text-muted mb-4">
            Tell us where and when — the barber will confirm.
          </p>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}
          <Form onSubmit={submit}>
            <Form.Group className="mb-3">
              <Form.Label>Your address / location</Form.Label>
              <Form.Control name="location" value={form.location} onChange={update} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Preferred date & time</Form.Label>
              <Form.Control type="datetime-local" name="date" value={form.date} onChange={update} required />
            </Form.Group>
            <Form.Group className="mb-4">
              <Form.Label>Notes (optional)</Form.Label>
              <Form.Control as="textarea" rows={2} name="notes" value={form.notes} onChange={update} />
            </Form.Group>
            <Button type="submit" className="w-100">Send request</Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}