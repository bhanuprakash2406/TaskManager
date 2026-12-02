import { Link } from "react-router-dom";
import "../style/home.css";

function Forbidden() {
    return (
        <div className="forbidden-container">
            <div className="forbidden-card">
                <h1>403 - Access Denied</h1>

                <p>
                    You don't have permission to access this page.
                </p>

                <Link to="/">
                    Return Home
                </Link>
            </div>
        </div>
    );
}

export default Forbidden;