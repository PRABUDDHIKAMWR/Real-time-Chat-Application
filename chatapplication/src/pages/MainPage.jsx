import { useNavigate } from "react-router-dom";

const MainPage = () => {

    const navigate = useNavigate();

    const handleGettingStarted = () => {
        navigate("/signup");
    }
    const handleLearnMore = () => {
        window.open("https://www.google.com","_blank");
    }

    return (
        <div className="mainpage-container">
            <h1 className="mainpage-title">Welcome to Real-time Chat Application</h1>
            <div className="mainpage-button">
                <button
                    className="btn btn-primary"
                    onClick={handleGettingStarted}>
                        Getting Strated
                </button>

                <button
                    className="btn btn-secondary"
                    onClick={handleLearnMore}>
                        Learn More
                </button>
            </div>
        </div>
    )
}


export default MainPage;