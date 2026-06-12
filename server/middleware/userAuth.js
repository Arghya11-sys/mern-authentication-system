import jwt from "jsonwebtoken"

const userAuth = async (req,res,next) => {
    
    const {token} = req.cookies
    if(!token){
        return res.json({success: false, message: "Unauthorized Login Required"})
    }

    try {
        
        const tokenDecoded = jwt.verify(token, process.env.JWT_SECRET)
        
        if(tokenDecoded.id){
            req.userId = tokenDecoded.id
        }else{
            return res.json({success: false, message: "Unauthorized Login Required"})
        }
        next();
        
    } catch (error) {
        return res.json({success: false, message: error.message})
    }
}

export default userAuth