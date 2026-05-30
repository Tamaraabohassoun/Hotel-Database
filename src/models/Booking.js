const {default:mongoose, mongo}=require("mongoose");

const bookingSchema=new mongoose.Schema({
    guest:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    room:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Room',
        required:true
    },
    checkInDate:{
        type:Date,
        required:true
    },
    checkOutDate:{
        type:Date,
        required:true,
        validate:{
            validator:function(value){
                return value>this.checkInDate

            }
        }
    },
    nights:{
        type:Number,
        required:true,
        min:1
    },
    guestsCount:{
        type:Number,
        required:true,
        min:1

    },
    totalAmount:{
        type:Number,
        required:true,
        min:0
    },
    status:{
        type:String,
        enum:['pending','confirmed','cancelled','completed'],
        default:"pending"
    },
    bookAt:{
        type:Date,
        default:Date.now
    },
    cancellationDate:Date,
    cancellationReason:String
},{timestamps:true})

module.exports=mongoose.model("Booking",bookingSchema)