import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, Image } from 'react-bootstrap';
import { useParams, Link } from 'react-router-dom';
import api from '../api.js';

export default function BarberDetail() {
  const { id } = useParams();
  const [barber, setBarber] = useState(null);

  useEffect(() => {
    api
      .get(`/barbers/${id}`)
      .then((res) => setBarber(res.data))
      .catch(console.error);
  }, [id]);

  if (!barber) return <Container className="my-5">Loading...</Container>;

  return (
    <Container className="my-4">
      <Button as={Link} to="/" variant="secondary" size="sm" className="mb-3">
        ← Back
      </Button>
      <Row>
        <Col md={4}>
          <Card>
            <Card.Body>
              <h3>{barber.name}</h3>
              <p className="text-muted mb-1">📍 {barber.city}</p>
              <p className="mb-1"><strong>${barber.price}</strong> / session</p>
              <p>{barber.description}</p>
              <Button as={Link} to={`/book/${barber._id}`} variant="success">
                Request This Barber
              </Button>
            </Card.Body>
          </Card>
        </Col>
        <Col md={8}>
          <h5>Portfolio</h5>
          {barber.portfolio?.length ? (
            <Row>
              {barber.portfolio.map((url, i) => (
                <Col xs={6} md={4} key={i} className="mb-3">
                  <Image
                    src={url}
                    thumbnail
                    style={{ height: 140, objectFit: 'cover', width: '100%' }}
                  />
                </Col>
              ))}
            </Row>
          ) : (
            <p className="text-muted">No portfolio images yet.</p>
          )}
        </Col>
      </Row>
    </Container>
  );
}