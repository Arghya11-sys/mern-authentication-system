import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import cookieParser from 'cookie-parser';
import connectDB from  './config/db.js';
import authRouter from './routes/authRoutes.js'
import userRouter from './routes/userRoutes.js';

const app = express()
const allowedOrigins = ['https://mern-authentication-system-frontend-fql2.onrender.com' ]
app.use(express.json())
app.use(cookieParser())
app.use(cors({ origin: allowedOrigins, credentials: true }))

connectDB()

//Api Endpoints
app.get('/', (req, res) => {
    res.send('Hello User')
})

app.use('/api/auth_v1', authRouter)
app.use('/api/user_v1', userRouter)




const PORT = process.env.PORT || 4500
app.listen(PORT, ()=> {
    console.log( `Server is running on PORT:${PORT}`);
    
})
