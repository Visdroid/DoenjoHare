import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import api from '../api.js';

export default function Home() {
  const [barbers, setBarbers] = useState([]);
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(true);

  async function load(cityFilter = '') {
    setLoading(true);
    try {
      const res = await api.get('/barbers', {
        params: cityFilter ? { city: cityFilter } : {},
      });
      setBarbers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <Container className="my-4">
      <div className="hero mb-4 fade-up">
        <h1>Find a Barber or Stylist Near You</h1>
        <p>
          Vetted professionals, a live portfolio and on-location booking — in
          just a few taps.
        </p>
      </div>

      <Form
        className="d-flex mb-4 fade-up delay-1"
        onSubmit={(e) => {
          e.preventDefault();
          load(city);
        }}
      >
        <Form.Control
          placeholder="Search by city (e.g. Cape Town)"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <Button type="submit" className="ms-2">Search</Button>
      </Form>

      <Row>
        {loading &&
          [1, 2, 3].map((n) => (
            <Col md={4} key={n} className="mb-4">
              <div className="skeleton" />
            </Col>
          ))}

        {!loading && barbers.length === 0 && (
          <Col>
            <p className="text-muted">No barbers found yet — try another city.</p>
          </Col>
        )}

        {!loading &&
          barbers.map((b, i) => (
            <Col md={4} key={b._id} className="mb-4">
              <Card className={`h-100 fade-up delay-${(i % 3) + 1}`}>
                {b.portfolio?.[0] ? (
                  <Card.Img variant="top" src={b.portfolio[0]} alt={b.name} />
                ) : (
                  <div
                    className="d-flex align-items-center justify-content-center text-muted"
                    style={{ height: 220, background: 'rgba(148,163,184,.12)' }}
                  >
                    No photo
                  </div>
                )}
                <Card.Body>
                  <Card.Title>{b.name}</Card.Title>
                  <Card.Subtitle className="mb-2">📍 {b.city}</Card.Subtitle>
                  <Card.Text style={{ color: '#cbd5e1' }}>
                    {b.description || 'Professional barber / stylist.'}
                    <br />
                    {b.price != null && b.price !== '' ? (
                      <>
                        <strong style={{ color: '#f0b429' }}>
                          ${Number(b.price).toLocaleString()}
                        </strong>{' '}
                        <span className="text-muted">per session</span>
                      </>
                    ) : (
                      <span className="text-muted">Price on request</span>
                    )}
                  </Card.Text>
                  <Button as={Link} to={`/barbers/${b._id}`} variant="primary">
                    View & Book
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          ))}
      </Row>
    </Container>
  );
}