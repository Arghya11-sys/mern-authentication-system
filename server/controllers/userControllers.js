import User from "../models/userModel.js";

export const getUserData = async (req,res)=>{
    try {
        const userId = req.userId
        console.log(userId);
        

        const user = await User.findById(userId)
        if(!user){
            return res.json({ success: false, message: "User not found" })
        }
        res.json({
            success: true,
            userData: {
                name: user.name,
                email: user.email,
                isAccoutVerified: user.isAccoutVerified
            }
        })
        
    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}