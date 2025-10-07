import { useState } from "react";
import { useNavigate } from "react-router-dom";

const Signup = () => {

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async(e) => {
        e.preventDefault();
        setMessage("");
        setIsLoading(true);

        try{
            const result = await authService.Login(username, email, password);
            if(result.success){
                setMessage("Login successful");
                setTimeout(()=> {
                    navigate('/chatarea');
                },2000);
                }
            }

        
        catch (error){
            setMessage(error.message || "Login failed, please try again. ");
            console.error("Login failed", error);

        }

        finally{
            setIsLoading(false);
        }
    }

    return (

        <div className="Login-container">
            <div className="Login-box">
                <div className="Login-header">
                    <h1>Login</h1>
                    <p>Create an account to start chatting</p>
                </div>

                <form onSubmit={handleLogin} className="Login-form">
                    <input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={(e)=>setUsername(e.target.value)}
                        className="username-input"
                        maxLength={20}
                        required
                        disable={isLoading}
                        />
                    
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e)=>setPassword(e.target.value)}
                        className="username-input"
                        maxLength={20}
                        required
                        disable={isLoading}
                        />
                    <button type="submit" 
                        disable={!username.trim() || !password.trim() || isLoading}
                        className="login-btn"
                        >
                            {isLoading ? "Loging in...":"Login"}
                    </button>

                    {message && (
                        <p className="auth-message"
                            style= {{color: message.includes("successful")? '#4CaF50' : '#ff6b6b'}}>
                            {message}
                        </p>
                    )}

                </form>
            </div>
        </div>
    );

};

export default Login;