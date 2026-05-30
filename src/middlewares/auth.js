const jwtService = require('../utils/jwtService');
const auth = async (req, res, next) => {
    try {
        const { authorization } = req.headers; 
    
        if(!authorization) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }
    
        const token = authorization.split(" ")[1];

        const decoded = jwtService.verifyToken(token);

        req._user = { ...decoded }
        
        next();
    } catch (error) {
        return res.status(401).json({
            message: "Unauthorized"
        });
    }
}

module.exports = auth;