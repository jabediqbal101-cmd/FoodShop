const express = require("express")
const dotenv =require("dotenv")
const categoryRoutes = require("./routes/catagory.routes");
const productRoutes = require("./routes/products.routes");
const userRoutes = require("./routes/user.routes");
const reviewRoutes = require("./routes/review.routes");
const orderRoutes = require("./routes/order.routes");






const connectDB = require("./config/db")


dotenv.config()


const app = express()

app.use(express.json())
connectDB()

app.get("/",(req ,res)=>{

    res.json({
        message:"shop api is runnig"
    })
})

app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/users", userRoutes);
app.use("/api/reviews", reviewRoutes);

app.use("/api/orders", orderRoutes);

const PORT = process.env.PORT || 5000 ;

app.listen(PORT,()=>{

    console.log(`server is running on port ${PORT}`)
})



