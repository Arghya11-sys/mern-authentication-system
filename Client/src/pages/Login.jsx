import React, { useContext, useState } from 'react'
import {assets} from '../assets/assets.js'
import { useNavigate } from 'react-router-dom'
import { AppContext } from "../context/AppContext";
import axios from 'axios'
import { toast } from 'react-toastify'

const Login = () => {

    const navigate = useNavigate()
    const {backendUrl, setIsLoading, getUserData} = useContext(AppContext)


    const [state, setState] = useState('Sign up')

    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')

    const onSubmitHandler = async (e) => {
        try {
                e.preventDefault()
                axios.defaults.withCredentials = true

                if(state === 'Sign up'){
                    const {data} =  await axios.post(backendUrl +  '/api/auth_v1/register' ,{name, email, password})

                    if(data?.success){
                        setIsLoading(true)
                        getUserData()
                        navigate('/')
                    }else{
                        toast.error(error.message)
                    }
                }else{

                     const {data} =  await axios.post(backendUrl + '/api/auth_v1/login',{ email, password})

                   if(data?.success){
                    setIsLoading(true)

                    setTimeout(async () => {
                        await getUserData()
                        navigate('/')
                    }, 300)
                }
                    else{
                        toast.error(error.message)
                    }

                }
             } catch (error) {
                    toast.error(
                        error.response?.data?.message || error.message
                    )
        }
    }   

    
  return (
    <div className='flex items-center justify-center min-h-screen px-6 sm:px-0 bg-gradient-to-br from-blue-100 to-purple-400'>
      <img onClick={()=>navigate('/')} src={assets.logo} alt="" className='absolute left-5 sm:left-20 top-5 w-28 sm:w-32 cursor-pointer' />
      <div className='bg-slate-900 p-10 rounded-lg shadow-lg w-full sm:w-96 text-indigo-300 text-sm'>
        <h2 className='text-3xl font-semibold text-white text-center mb-3' >
            {state === 'Sign up' ? 'Create Account' : 'Login'}
        </h2>
        <p className='text-center text-sm mb-6'>
            {state === 'Sign up' ? 'Create Your Account' : 'Login to your Account'}
        </p>

        <form className='flex flex-col gap-4' onSubmit={onSubmitHandler} >
            {state === 'Sign up' && (
                <div className='md-4 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]'>
                    <img src={assets.person_icon} alt=""  />
                    <input type="text" 
                    onChange={(e)=>setName(e.target.value)} 
                    value={name} placeholder='Full Name' className='bg-transparent outline-none ' />
                </div>
            )}
            
            <div className='md-4 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]'>
                <img src={assets.mail_icon} alt=""  />
                <input type="email" 
                onChange={(e)=>setEmail(e.target.value)} 
                value={email} placeholder='Email' className='bg-transparent outline-none ' />
            </div>
            <div className='md-4 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]'>
                <img src={assets.lock_icon} alt=""  />
                <input type="password" 
                onChange={(e)=>setPassword(e.target.value)} 
                value={password} placeholder='Password' className='bg-transparent outline-none ' />
            </div>

            <p onClick={()=>navigate('/reset-password')} className='mb-4 text-indigo-500 cursor-pointer'>Forgot Password?</p>
            <button className='bg-gradient-to-r from-indigo-500  to-indigo-900 text-white font-medium w-full py-2.5 px-4 rounded-full' type='submit'>
                {state}
            </button>
        </form>

        {state === 'Sign up' ? (
             <p className='text-gray-400 text-center mt-4 text-xs'>
                Already have an account? {' '}
                <span onClick={() => setState('Login')} className='text-blue-400 cursor-pointer underline'>
                    Login Here
                </span>
            </p>
        ):(
                <p className='text-gray-400 text-center mt-4 text-xs'>
                    Don't have an account? {' '}
                    <span onClick={() => setState('Sign up')} className='text-blue-400 cursor-pointer underline'>
                        Sign Up Here
                    </span>
                </p>
        )}
      </div>
    </div>
  )
}

export default Login
