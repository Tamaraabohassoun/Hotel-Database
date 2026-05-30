const notfound=(req,res,next)=>{
    return res.status(404).json({message:"This route notfound"})
}
module.exports=notfound