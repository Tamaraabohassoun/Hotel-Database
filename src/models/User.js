const {default:mongoose} =require("mongoose")
const userSchema= new mongoose.Schema({
    fullName:{
        type:String,
        required:true,
        trim:true
    },
    email:{
        type:String,
        required:true,
        unique:true,
        lowercase:true

    },
    phone:{
        type:String,
        required:true,
        unique:true
    },
    password:{
        type:String,
        required:true,
        minlength:6
    },
    role:{
        type:String,
        enum:['guest','vip','staff','admin','manager','receptionist'],
        default:'guest'
    },
    preferences:{
        type:mongoose.Schema.Types.Mixed,
        default:{}
    },
    nationalId:{
        type:String,
        unique:true,


    },
    birthDate:Date,

    previousBooking:{
        type:Number,
        default:0
    },
    layaltyPoints:{
        type:Number,
        default:0
    },
    layaltyDiscount:{
        type:Number,
        default:0,
        min:0,
        max:30
    },
    isActive:{
        type:Boolean,
        default:true
    }
},{timestamps:true})

module.exports=mongoose.model("User",userSchema)