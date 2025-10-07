import {useNavigate} from "react-route-dom";
import {authService} from "../services/authService.jsx"


Navbar = ()  => {

    const navigate = useNavigate();
    const isAuthenticated = authService.isAuthenticated();
    const currentUser = authService.getCurrentUser();

    const handleLogout = async () => {
        try{
            await authService.logout();
            navigate("/login");
        }
        catch (error){
            console.error('Logout failed', error);
            localStorage.clear();
            navigate('/login');
        }
    }

    return (

        <Nav className= "navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-brand">
                    Chat Application
                </Link>

                <div className="navbar-menu">
                    {isAuthenticated ?(
                        <>
                            <Link to="/chatarea" className="navbar-link">
                                Chat area
                            </Link>
                            <div className="navbar-user">
                                <span className="user-info">
                                    Welcom, {currentUser.username}
                                </span>
                                <button className="logout-btn" onClick={handleLogout}>
                                    Logout
                                </button>
                            </div>
                        </>
                    ):(
                        <>
                            <Link to="/login" className="navbar-link">
                                Login
                            </Link>
                            <Link to="/signup" className="navbar-link">
                                Signup
                            </Link>
                        </>

                    )
                    }

                </div>
            </div>


        </Nav> 
    );

};

export default Navbar;