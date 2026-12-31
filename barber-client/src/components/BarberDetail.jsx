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

  if (!barber) {
    return (
      <Container className="my-5">
        <div className="skeleton" style={{ height: 320 }} />
      </Container>
    );
  }

  return (
    <Container className="my-4">
      <Button as={Link} to="/" variant="secondary" size="sm" className="mb-3">
        ← Back to discover
      </Button>
      <Row className="g-4">
        <Col md={4}>
          <Card className="fade-up">
            <Card.Body>
              <h3>{barber.name}</h3>
              <p className="text-muted mb-1">📍 {barber.city}</p>
              <p className="mb-2">
                {barber.price != null && barber.price !== '' ? (
                  <>
                    <strong style={{ color: '#f0b429', fontSize: '1.25rem' }}>
                      ${Number(barber.price).toLocaleString()}
                    </strong>{' '}
                    <span className="text-muted">/ session</span>
                  </>
                ) : (
                  <span className="text-muted">Price on request</span>
                )}
              </p>
              <p style={{ color: '#cbd5e1' }}>{barber.description}</p>
              <Button
                as={Link}
                to={`/book/${barber._id}`}
                variant="success"
                className="w-100"
              >
                Request This Barber
              </Button>
            </Card.Body>
          </Card>
        </Col>
        <Col md={8}>
          <h5 className="mb-3">Portfolio</h5>
          {barber.portfolio?.length ? (
            <Row className="g-3">
              {barber.portfolio.map((url, i) => (
                <Col xs={6} md={4} key={i} className={`fade-up delay-${(i % 3) + 1}`}>
                  <Image src={url} className="portfolio-thumb w-100" />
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