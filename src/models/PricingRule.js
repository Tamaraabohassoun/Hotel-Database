const {default:mongoose}=require("mongoose");

const pricingRulesSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true,
        unique:true
    },
    season:{
        type:String,
        enum:['low','high','weekend','weekday'],
        required:true
    },
    discountType:{
        type:String,
        enum:['percentage','fixed'],
        required:true
    },
    percentage:{
        type:Number,
        min:0,
        max:100,
        validate:{
            validator:function(value){
                if(this.discountType==='percentage' && !value) return false;
                return true
            }
        }
    },
    fixedAmount:{
        type:Number,
        min:0,
        validate:{
            validator:function(value){
                if(this.discountType==="fixed" && !value) return false;
                return true
            }
        }
    },
    minNights:{
        type:Number,
        default:1,
        min:1
    },
    minBookingDaysAdvance:{
        type:Number,
        default:0
    },
    active:{
        type:Boolean,
        default:true
    },
    startDate:Date,
    endDate:Date
},{timestamps:true})

module.exports=mongoose.model("PricingRule",pricingRulesSchema)