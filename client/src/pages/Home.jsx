import { Link } from "react-router-dom";
import "../style/home.css";

function Home() {
    return (
        <div className="home-page">
            <nav className="home-navbar">
                <h2>TaskManager</h2>

                <div>
                    <Link to="/login">Login</Link>
                    <Link to="/register">Register</Link>
                </div>
            </nav>

            <main className="home-hero">
                <h1>Manage Your Tasks Smarter</h1>

                <p>
                    Organize your work, track progress
                    and achieve your goals.
                </p>

                <Link to="/login" className="home-btn">
                    Get Started
                </Link>
            </main>
        </div>
    );
}

export default Home;
