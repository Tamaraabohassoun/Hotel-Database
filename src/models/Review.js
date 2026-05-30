const {default:mongoose}=require("mongoose");

const reviewSchema= new mongoose.Schema({
    booking:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Booking",
        required:true,
        unique:true
    },
    guest:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    cleanliness:{
        type:Number,
        required:true,
        min:1,
        max:5
    },
    service:{
        type:Number,
        required:true,
        min:1,
        max:5
    },
    location:{
        type:Number,
        required:true,
        min:1,
        max:5
    },
    valueForMoney:{
        type:Number,
        required:true,
        min:1,
        max:5
    },
    comment:{
        type:String,
        maxlength:1000
    }
},{timestamps:true})

module.exports=mongoose.model("Review",reviewSchema)