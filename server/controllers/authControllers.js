import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import User from "../models/userModel.js"
import transporter from "../config/nodemailer.js"
import { EMAIL_VERIFY_TEMPLATE,PASSWORD_RESET_TEMPLATE } from "../config/emailtemp.js"

export const register  = async (req,res)  => {
    const {name,email,password} = req.body

    if(!name || !email || !password){
       return res.json({ success: false, message: "All fields are required" })
    }
    try {

        const exxistingUser =await  User.findOne({ email })

        if(exxistingUser){
            return res.json({ success: false, message: "User already exists" })
        }
        const hashedPassword = await bcrypt.hash(password, 10)

        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
        })
        // res.json({ success: true, message: "User registered successfully" })

        const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, { expiresIn: "1d" })

        res.cookie('token', token,{
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 24 * 60 * 60 * 1000, // 1 day
        })

        //send welcome email to user

        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: newUser.email,
            subject: `Welcome to ${newUser.name}`,
            text: `Welcome to our application, ${newUser.email}! We're glad to have you on board. If you have any questions or need assistance, feel free to reach out to our support team.`
        }

       const info = await transporter.sendMail(mailOptions)

        console.log("Email sent: " + info.response)
                                  
        return res.json({success: true, message: " Registration successful "})

    } catch (error) {

        res.json({ success: false, message: error.message })
        
    }
}


export const login = async (req,res) => {

    const {email,password} = req.body

    if(!email || !password){
        return res.json({success: false, message: "All fields are required"})
    }

    try {

        const user = await User.findOne({ email })
        if(!user){
            return res.json({success: false, message: "Invalid Email"})
        }
        const IsMatch = await bcrypt.compare(password, user.password)
        if(!IsMatch){
            return res.json({success: false, message: "Invalid Password"})
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1d" })

        res.cookie('token', token,{
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 24 * 60 * 60 * 1000, // 1 day
        })

        return res.json({success: true, message: "Login successful"})
 
    } catch (error) {

        return res.json({success: false, message: error.message})
        
    }
}

export const logout = async (req,res) => {

    try {
        res.clearCookie('token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
        })
        return res.json({success: true, message: "Logout successful"})
    } catch (error) {
        return res.json({success: false, message: error.message})
    }
}

//send verification email to user

//  export const sendVerifyOtp = async (req,res)=> {
//     try {

//         const userId = req.body

//         const userEmail = await User.findById (userId)

//         if(user.isAccountVerified){

//             return res.json({success: false, message: "Account already verified"})
//         }

//         const otp = String(Math.floor(100000 + Math.random() * 900000))

//         user.verifyOtp = otp
//         user.verifyOtpExpiryAt = Date.now() + 10 * 60 * 1000
//         await user.save()

//         const mailOptions = {

//             from: process.env.SENDER_EMAIL,
//             to: user.email,
//             subject: `Account Verification OTP for ${user.name}`,
//             text: `Your OTP for account verification is ${otp}. This OTP is valid for 10 minutes. If you did not request this, please ignore this email.`
//         }

//         await transporter.sendMail(mailOptions)
//         res.json({success: true, message: "OTP sent to your email"})
        
//     } catch (error) {
        
//         res.json({success: false, message: error.message})
//     }
//  }
export const sendVerifyOtp = async (req, res) => {

    try {

        const  userId = req.userId
        console.log("User ID:", userId)
        const user = await User.findById(userId)
        if (!user) {
            return res.json({
                success: false,
                message: "User not found"
            })
        }
        if (user.isAccountVerified) {

            return res.json({
                success: false,
                message: "Account already verified"
            })
        }

        const otp = String( Math.floor(100000 + Math.random() * 900000))
        user.verifyOtp = otp
        user.verifyOtpExpiryAt = Date.now() + 10 * 60 * 1000
        await user.save()
        const mailOptions = { 
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject:`Account Verification OTP for ${user.name}`,

            // text:`Your OTP for account verification is ${otp}. This OTP is valid for 10 minutes.`,
            html: EMAIL_VERIFY_TEMPLATE.replace("{{otp}}",otp).replace("{{email}}",user.email)
        }
        await transporter.sendMail(mailOptions)

        return res.json({
            success: true,
            message: "OTP sent to your email"
        })

    } catch (error) {

        return res.json({
            success: false,
            message: error.message
        })
    }
}

 export const verifyEmail =  async (req,res) => {
    const  userId = req.userId
    const { otp } = req.body
    
    if(!userId || !otp){
        return res.json({ success: false, message: "Missing Details" })
    }
    try {

        const user = await User.findById(userId)

        if(!user){
            return res.json({ success: false, message: "User not found" })
        }
        if (user.verifyOtp === '' || user.verifyOtp !== otp){
            return res.json({ success: false, message: "Invalid OTP" })
        }
        if(user.verifyOtpExpiryAt < Date.now()){

            return res.json({ success: false, message: "OTP Expired" })
        }

        user.isAccountVerified = true
        user.verifyOtp = ''
        user.verifyOtpExpiryAt = 0

        await user.save()
        return res.json({ success: true, message: "Email verified successfully" })

        
    } catch (error) {
        return res.json({success: false, message: error.message})
        
    }
 }

 //check if user is authenticated or not

 export const isAuthenticated = async (req,res) => {
    try {

        return res.json({ success: true })
        
    } catch (error) {

        res.json({ success: false, message: error.message })
        
    }
 }

 // send password reset otp

 export const sendResetOtp = async (req,res)=> {
    const {email} = req.body 

    if(!email){
        return res.json({success: false, message: "Email is required"})
    }
    try {
        
        const user = await User.findOne({ email })
        if(!user){
            return res.json({ success: false, message: "User not found" })
        }

        const otp = String(Math.floor(100000 + Math.random() * 900000))
        user.resetOtp = otp
        user.resetOtpExpiryAt = Date.now() + 10 * 60 * 1000
        await user.save()
        const mailOptions = {

            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject: `Password Reset OTP for ${user.name}`,
            // text:`Your OTP for password reset is ${otp}. This OTP is valid for 10 minutes. If you did not request this, please ignore this email.`,
            html:PASSWORD_RESET_TEMPLATE.replace("{{otp}}",otp).replace("{{email}}",user.email)
        }

        await transporter.sendMail(mailOptions)
        return res.json({ success: true, message: "OTP sent to your email" })


    } catch (error) {

        return res.json({ success: false, message: error.message })
        
    }
 }

 //reset password

 export const resetPassword = async (req,res) => {
    const { email, otp, newPassword } = req.body

    if(!email || !otp || !newPassword){
        return res.json({ success: false, message: "All fields are required" })
    }
    try {

        const user = await User.findOne({ email })
        if(!user){
            return res.json({ success: false, message: "User not found" })
        }
        if(user.resetOtp === '' || user.resetOtp !== otp){
            return res.json({ success: false, message: "Invalid OTP" })
        }

        if(user.resetOtpExpiryAt < Date.now()){
            return res.json({ success: false, message: "OTP Expired" })
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10)

        user.password = hashedPassword
        user.resetOtp = ''
        user.resetOtpExpiryAt = 0

        await user.save()
        return res.json({ success: true, message: "Password reset successful" })
        
    } catch (error) {

        return res.json({ success: false, message: error.message })
    }
 }