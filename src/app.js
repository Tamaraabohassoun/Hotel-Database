require("dotenv").config()
const express=require("express")
const app=express()

const notfound=require("./middlewares/notfound");
const errorHandler=require("./middlewares/errorHandler");

app.use(express.json());
app.use(require("morgan")("dev"));

app.get("/api/health",(req,res)=>res.status(200).json("Server is Healthy"));
app.use("/api/v1/auth",require("./routes/auth.route"));
app.use("/api/v1/users",require("./routes/users.route"));
app.use("/api/v1/rooms",require("./routes/rooms.route"));
app.use("/api/v1",require("./routes/pricings.route"));
app.use("/api/v1/bookings",require("./routes/bookings.route"));
app.use("/api/v1/bookings",require("./routes/checkings.route"));
app.use("/api/v1",require("./routes/reviews.route"))
app.use(errorHandler);
app.use(notfound);

const PORT=process.env.PORT;
const MONGODB_URL=process.env.MONGODB_URL;
const mongoose=require("mongoose")

mongoose.connect(MONGODB_URL)
.then(()=>{
    console.log("Coneccted with MONGODB Successfully");
    app.listen(PORT,()=>{
        console.log(`Server is running succussfully on http://localhost:${PORT}`);
    })
})
.catch(err=>{
    console.log("Error MONGODB :",err.message);
})


