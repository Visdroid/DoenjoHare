import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import api from '../api.js';

export default function Home() {
  const [barbers, setBarbers] = useState([]);
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(false);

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
      <div className="hero mb-4">
        <h1>Find a Barber or Stylist Near You</h1>
        <p className="mb-0">Book a professional to come to your location.</p>
      </div>

      <Form
        className="d-flex mb-4"
        onSubmit={(e) => {
          e.preventDefault();
          load(city);
        }}
      >
        <Form.Control
          placeholder="Filter by city (e.g. Cape Town)"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <Button type="submit" className="ms-2">Search</Button>
      </Form>

      {loading && <p>Loading...</p>}
      {!loading && barbers.length === 0 && <p>No barbers found yet.</p>}

      <Row>
        {barbers.map((b) => (
          <Col md={4} key={b._id} className="mb-4">
            <Card className="h-100 shadow-sm">
              {b.portfolio?.[0] ? (
                <Card.Img variant="top" src={b.portfolio[0]} alt={b.name} />
              ) : (
                <div
                  className="bg-secondary text-white d-flex align-items-center justify-content-center"
                  style={{ height: 220 }}
                >
                  No photo
                </div>
              )}
              <Card.Body>
                <Card.Title>{b.name}</Card.Title>
                <Card.Subtitle className="mb-2 text-muted">{b.city}</Card.Subtitle>
                <Card.Text>
                  {b.description || 'Professional barber / stylist.'}
                  <br />
                  <strong>${b.price}</strong> per session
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