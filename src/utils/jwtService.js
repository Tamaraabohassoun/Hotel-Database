require("dotenv").config()
const jwt=require("jsonwebtoken");
class JwtService{
    generateToken(payload){
        return jwt.sign(payload,process.env.JWT_SECRET_KEY,{expiresIn:'1h'})
    }

    verifyToken(token){
        return jwt.verify(token,process.env.JWT_SECRET_KEY)
    }

}

module.exports=new JwtService()
