import { Link } from "react-router-dom";

function Navbar() {
    return (
        <header className="site-header">
            <nav className="brand-navbar" aria-label="Main navigation">
                <Link to="/" className="brand-home" aria-label="STAYS home">
                    <svg className="brand-icon" viewBox="0 0 48 48" role="img" aria-label="">
                        <path d="M5 23.5 24 7l19 16.5M11.5 20v20h25V20M20 40V27h8v13" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
                        <circle cx="18" cy="21" r="1.7" fill="currentColor" /><circle cx="30" cy="21" r="1.7" fill="currentColor" />
                    </svg>
                    <span className="brand-name">STAYS</span>
                </Link>
                <div className="header-navigation">
                    <Link to="/" className="header-nav-link active">Home</Link>
                    <a href="#stays" className="header-nav-link">Explore</a>
                    <a href="#about" className="header-nav-link">About</a>
                    <a href="#contact" className="header-nav-link">Contact</a>
                    <Link to="/my-bookings" className="header-nav-link">My Bookings</Link>
                </div>
            </nav>
        </header>
    );
}

export default Navbar;
