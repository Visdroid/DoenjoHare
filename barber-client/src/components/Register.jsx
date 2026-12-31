import { useState } from 'react';
import { Container, Form, Button, Alert, Row, Col, Card } from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api.js';
import { useAuth } from '../auth.jsx';

export default function Register() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user',
    city: '',
    price: '',
    description: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/register', form);
      login(res.data.token, res.data.user);
      navigate(res.data.user.role === 'barber' ? '/barber-dashboard' : '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Container className="my-5" style={{ maxWidth: 620 }}>
      <Card className="fade-up">
        <Card.Body className="p-4">
          <h2 className="mb-1">Create your account</h2>
          <p className="text-muted mb-4">
            Join as a client to book, or as a barber to offer services.
          </p>

          {error && <Alert variant="danger">{error}</Alert>}

          <Form onSubmit={submit}>
            <Form.Group className="mb-3">
              <Form.Label>I am a…</Form.Label>
              <Form.Select name="role" value={form.role} onChange={update}>
                <option value="user">Client (looking for service)</option>
                <option value="barber">Barber / Stylist (providing service)</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control name="name" value={form.name} onChange={update} required />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control type="email" name="email" value={form.email} onChange={update} required />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control type="password" name="password" value={form.password} onChange={update} required minLength={6} />
            </Form.Group>

            {form.role === 'barber' && (
              <>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>City</Form.Label>
                      <Form.Control name="city" value={form.city} onChange={update} required />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Price (per session)</Form.Label>
                      <Form.Control type="number" name="price" value={form.price} onChange={update} required />
                    </Form.Group>
                  </Col>
                </Row>
                <Form.Group className="mb-3">
                  <Form.Label>Short bio</Form.Label>
                  <Form.Control as="textarea" rows={2} name="description" value={form.description} onChange={update} />
                </Form.Group>
              </>
            )}

            <Button type="submit" disabled={loading} className="w-100">
              {loading ? 'Creating account…' : 'Create account'}
            </Button>
          </Form>

          <p className="mt-3 text-center mb-0">
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#f0b429' }}>Sign in</Link>
          </p>
        </Card.Body>
      </Card>
    </Container>
  );
}