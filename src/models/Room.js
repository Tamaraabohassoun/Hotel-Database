const {default:mongoose}=require("mongoose");

const roomSchema=new mongoose.Schema({
    roomNumber:{
        type:Number,
        required:true,
        unique:true
    },
    type:{
        type:String,
        enum:['single','double','suite','family'],
        required:true,

    },
    pricePerNight:{
        type:Number,
        required:true,
        min:0
    },
    capacity:{
        type:Number,
        required:true,
        min:1
    },
    amenities:[{
        type:String,
        enum:['wifi','tv','ac','fridge','minibar','safe','bathub']
    }],
    status:{
        type:String,
        enum:['available','booked','maintenance','cleaning'],
        default:'available'
    },
    images:[String]
},{timestamps:true})

module.exports=mongoose.model("Room",roomSchema)