const errorHandler=(err,req,res,next)=>{
    return res.status(500).json({message:"Server error :",error:err.message})
}
module.exports=errorHandler