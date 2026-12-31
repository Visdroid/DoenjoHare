import { useState } from 'react';
import { Container, Form, Button, Alert, Card } from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api.js';
import { useAuth } from '../auth.jsx';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/login', form);
      login(res.data.token, res.data.user);
      navigate(res.data.user.role === 'barber' ? '/barber-dashboard' : '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  }

  return (
    <Container className="my-5" style={{ maxWidth: 480 }}>
      <Card className="fade-up">
        <Card.Body className="p-4">
          <h2 className="mb-1">Welcome back</h2>
          <p className="text-muted mb-4">Sign in to book or manage your schedule.</p>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form onSubmit={submit}>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control type="email" name="email" value={form.email} onChange={update} required />
            </Form.Group>
            <Form.Group className="mb-4">
              <Form.Label>Password</Form.Label>
              <Form.Control type="password" name="password" value={form.password} onChange={update} required />
            </Form.Group>
            <Button type="submit" className="w-100">Sign in</Button>
          </Form>
          <p className="mt-3 text-center mb-0">
            No account? <Link to="/register" style={{ color: '#f0b429' }}>Create one</Link>
          </p>
        </Card.Body>
      </Card>
    </Container>
  );
}