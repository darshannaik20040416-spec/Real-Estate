import '../styles/Footer.css';

export default function Footer() {
    return (
        <footer className="footer">
            <div className="container footer-inner">
                <div>
                    <h4>EstateHub</h4>
                    <p>Find, list, and explore beautiful homes around the world.</p>
                </div>
                <div>
                    <h5>Explore</h5>
                    <ul><li>Buy</li><li>Rent</li><li>Sell</li><li>New Projects</li></ul>
                </div>
                <div>
                    <h5>Company</h5>
                    <ul><li>About</li><li>Careers</li><li>Press</li><li>Contact</li></ul>
                </div>
                <div>
                    <h5>Support</h5>
                    <ul><li>Help Center</li><li>Safety</li><li>Terms</li><li>Privacy</li></ul>
                </div>
            </div>
            <div className="footer-base container">
                © {new Date().getFullYear()} EstateHub. All rights reserved.
            </div>
        </footer>
    );
}