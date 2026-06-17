import { createContext, useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

export const AppContext = createContext();

export const AppContextProvider = (props) => {

    axios.defaults.withCredentials = true;

    const backendUrl = 'https://mern-authentication-system-backend-ikqq.onrender.com';
    const [isLoading, setIsLoading] = useState(false);
    const [userData, setUserData] = useState(false);

    const getAuthState = async () => {

        try{
            const {data} = await axios.get(`${backendUrl}/api/auth_v1/is-auth` , { withCredentials: true })
            if(data.success){
                setIsLoading(true)
                getUserData()
            }

        }catch(error){
            toast.error(error.message)
        }
    }

    const getUserData = async () => {
        try {
            const  {data} = await axios.get(`${backendUrl}/api/user_v1/data`, { withCredentials: true })
            console.log(data);
            data.success ? setUserData(data.userData) : toast.error(data.message)
        } catch (error) {
            console.error(error);

            toast.error(
                error.response?.data?.message || error.message
            );
        }
    }

    useEffect(() => {
        getAuthState()
    }, [])



    const value = {
        backendUrl,
        isLoading,
        setIsLoading,
        userData,
        setUserData,
        getUserData
    };

    return (
        <AppContext.Provider value={value}>
            {props.children}
        </AppContext.Provider>
    );
};

