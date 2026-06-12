import mongoose, { Types } from 'mongoose'

const userSchema = new mongoose.Schema({
    name: {type: String, required: true},
    email: {type: String, required: true, unique: true},
    password: {type: String, required: true},
    verifyOtp: {type:String, default: ''},
    verifyOtpExpiryAt: {type: Number, default: 0},
    isAccountVerified: {type: Boolean, default: false},
    resetOtp: {type: String, default: ''},
    resetOtpExpiryAt: {type: Number, default: 0},

})

const User = mongoose.models.Users || mongoose.model("Users", userSchema)

export default User