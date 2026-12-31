import { useEffect, useState } from 'react';
import {
  Container, Form, Button, Alert, Row, Col, Card, Badge, Table,
} from 'react-bootstrap';
import api from '../api.js';
import { useAuth } from '../auth.jsx';

export default function BarberDashboard() {
  const { user } = useAuth();
  const [files, setFiles] = useState([]);
  const [uploadMsg, setUploadMsg] = useState('');
  const [uploadErr, setUploadErr] = useState('');
  const [uploading, setUploading] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [portfolio, setPortfolio] = useState([]);

  async function refresh() {
    try {
      const [b, p] = await Promise.all([
        api.get('/bookings/barber'),
        api.get('/barbers/' + user.id),
      ]);
      setBookings(b.data);
      setPortfolio(p.data.portfolio || []);
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function uploadImages(e) {
    e.preventDefault();
    setUploadMsg('');
    setUploadErr('');
    if (!files.length) {
      setUploadErr('Please select at least one image.');
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      for (const f of files) formData.append('images', f);
      const res = await api.post('/barber/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setPortfolio(res.data.portfolio || []);
      setUploadMsg(`Uploaded ${res.data.urls.length} image(s).`);
      setFiles([]);
    } catch (err) {
      setUploadErr(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  async function updateStatus(bookingId, status) {
    try {
      await api.put(`/bookings/${bookingId}/status`, { status });
      refresh();
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed');
    }
  }

  return (
    <Container className="my-4">
      <h2 className="mb-4">Barber Dashboard</h2>

      <Row className="g-4">
        <Col lg={5}>
          <Card className="fade-up h-100">
            <Card.Body>
              <Card.Title>Upload portfolio</Card.Title>
              <p className="text-muted mb-3">Up to 5 images per upload.</p>
              {uploadMsg && <Alert variant="success">{uploadMsg}</Alert>}
              {uploadErr && <Alert variant="danger">{uploadErr}</Alert>}
              <Form onSubmit={uploadImages}>
                <Form.Control
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => setFiles(e.target.files)}
                  className="mb-3"
                />
                <Button type="submit" disabled={uploading} className="w-100">
                  {uploading ? 'Uploading…' : 'Upload images'}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={7}>
          <Card className="fade-up delay-1 h-100">
            <Card.Body>
              <Card.Title>Your portfolio</Card.Title>
              {portfolio.length === 0 ? (
                <p className="text-muted mt-3">No images yet — upload your first work.</p>
              ) : (
                <Row className="g-3 mt-1">
                  {portfolio.map((url, i) => (
                    <Col xs={6} md={4} key={i}>
                      <img src={url} alt={`portfolio-${i}`} className="portfolio-thumb w-100" />
                    </Col>
                  ))}
                </Row>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Card className="fade-up delay-2 mt-4">
        <Card.Body>
          <Card.Title className="mb-3">Incoming bookings</Card.Title>
          {bookings.length === 0 && <p className="text-muted mb-0">No bookings yet.</p>}
          {bookings.length > 0 && (
            <Table responsive hover className="mb-0">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Email</th>
                  <th>Location</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b._id}>
                    <td>{b.userId?.name}</td>
                    <td>{b.userId?.email}</td>
                    <td>{b.location}</td>
                    <td>{new Date(b.date).toLocaleString()}</td>
                    <td>
                      <Badge bg="info" className="text-capitalize">{b.status}</Badge>
                    </td>
                    <td>
                      <Button size="sm" variant="success" className="me-2" onClick={() => updateStatus(b._id, 'accepted')}>
                        Accept
                      </Button>
                      <Button size="sm" variant="primary" className="me-2" onClick={() => updateStatus(b._id, 'completed')}>
                        Complete
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => updateStatus(b._id, 'cancelled')}>
                        Cancel
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}