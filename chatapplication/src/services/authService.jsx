import axios from "axios";

const API_URL = 'http://localhost:8080';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        "Content-Length": "application/json"
    },
    withCredentials: true
})

//Response intercepter for Global error handling

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if(error.response){
            switch (error.response.status){
                case 401: //Unauthorized
                    authService.logout();
                    window.location.href='/login';
                    break;
                case 403: //Access Forbidden
                    console.error("Access Forbidden");
                    break;
                case 404:
                    console.error("Resource Not Found");
                    break;
                case 500:
                    console.error("Internal Server Error");
                    break;
            }
        }
        else if(error.request){
            console.error("Request made but didn't get the response"+error.request);

        }
        else{
            console.error("Something happen in the request");
        }

        return Promise.reject(error);

    }
    
);

const generateUserColor = () => {
    const colors = ["#000000", "#FFFFFF", "#FF0000", "#00FF00", "#0000FF", "#FFFF00", "#00FFFF", "#FF00FF", "#808080", "#C0C0C0", "#800000", "#808000", "#800080", "#008080", "#000080"]

    return colors[Math.floor(Math.random()*colors.length)];
}

export const authService ={

    login: async (username, password) => {
        try{
            const response = await api.post('/auth/login',{
                username,
                password
            });

            //After successful login
            const userColor = generateUserColor();

            const userData = {
                ...response.data,
                color: userColor,
                loginTime: new Date().toISOString()
            };
            localStorage.setItem('currentUser', JSON.stringify(userData));
            localStorage.settItem('user', JSON.stringify(response.data));

            return {
                sucess: true,
                user: userData
            };

        }
        catch(error){
            console.error("Login Failed",error);
            const errorMessage = error.response?.data?.message || "Login Failed, Please check your credintials";
            throw new errorMessage;
        }

    },

    signup: async(username, email, password) => {
        try{

            const response = await api.post('/auth/signup', {
                username,
                email,
                password

            });

            return {
                success: true,
                user: response.data
            };
        }
        catch (error){
            console.error("Signup failed", error);
            const errorMessage = error.response?.data?.message || "Signup Failed, please check your credintials";
            throw new errorMessage;
        }

    },

    logout: async() => {
        try{
            await api.post('/auth/logout');
        }
        catch(error){
            console.error("Logout Failed", error);
        }
        finally{
            localStorage.removeItem('currentUser');
            localStorage.removeItem("user");
        }
    },

    fetchCurrentUser: async() => {
        try{
            const response = await api.get("/auth/getcurrentuser")

            localStorage.setItem("user", JSON.stringify(response.data));
            return response.data;

        }
        catch(error){
            console.error("Error fetching user data", error);

            if(error.response && error.response.status === 401){
                await authService.logout();
            }

        }
    },

    getCurrentUser: () => {

        const currentUserStr = localStorage.getItem("currentUser");
        const userStr = localStorage.getItem('user');

        try{
            if(currentUserStr){
                return JSON.parse(currentUserStr);
            }
            else if(userStr){
                const userData = JSON.parse(userStr);
                const userColor = generateUserColor();

                return {
                    ...userData,
                    color: userColor
                };
            }
            return null
        }
        catch(error){
            console.error("Error parsing user data", error);
            return null;
        }
    },

    isAuthenticated: () => {
        const user = localStorage.getItem('user')|| localStorage.getItem('currentUser');
        return !!user;
    },

    fetchPrivateMessages: async(user1, user2) =>{
        try{
            const response = await api.get(`/api/messages/private/user1=${encodeURIComponent(user1)}&user2=$${encodeURIComponent(user2)}`);
            return response.data;
        }
        catch(error){
            console.error("Error in fetching prvate messages",error);
            throw error;
        }
    },

    getOnlineUsers: async() => {

        try{
            const response = await api.get('/auth/getonlineusers');
            return response.data;
        }
        catch(error){
            console.error("Error in fetching online users", error);
            throw error;
        }
    }
}



