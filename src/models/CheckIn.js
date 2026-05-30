const {default:mongoose}=require("mongoose");

const checkInSchema=new mongoose.Schema({
    booking:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Booking",
        required:true,
        unique:true
    },
    actualCheckIn:{
        type:Date,
        required:true,
        default:Date.now
    },
    assignedRoom:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Room",
        required:true
    },
    depositAmount:{
        type:Number,
        default:0,
        min:0
    },
    actualCheckOut:Date,
    extraServicesBill:{
        restaurant:{
            type:Number,
            default:0,
            min:0
        },
        spa:{
            type:Number,
            default:0,
            min:0

        },
        minbar:{
            type:Number,
            default:0,
            min:0
        }
    },
    damageFees:{
        type:Number,
        default:0,
        min:0
    },
    refundedAmount:{
        type:Number,
        default:0,
        min:0
    }
},{timestamps:true})

module.exports=mongoose.model("CheckIn",checkInSchema)