import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function AppNavbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <Navbar expand="md" sticky="top">
      <Container>
        <Navbar.Brand as={Link} to="/">✂️ ShearLux</Navbar.Brand>
        <Navbar.Toggle aria-controls="main-nav" />
        <Navbar.Collapse id="main-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/">Discover</Nav.Link>
            {user?.role === 'user' && (
              <Nav.Link as={Link} to="/my-bookings">My Bookings</Nav.Link>
            )}
            {user?.role === 'barber' && (
              <Nav.Link as={Link} to="/barber-dashboard">Dashboard</Nav.Link>
            )}
          </Nav>
          <Nav className="align-items-center gap-2">
            {user ? (
              <>
                <Navbar.Text className="me-2 d-none d-md-inline">
                  {user.name} · <span className="text-capitalize">{user.role}</span>
                </Navbar.Text>
                <Button variant="outline-light" size="sm" onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Nav.Link as={Link} to="/login">Sign in</Nav.Link>
                <Button as={Link} to="/register" variant="primary" size="sm">
                  Get Started
                </Button>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}