import { config } from "dotenv";
import express, { json, urlencoded } from 'express';
import cors from 'cors';
config();
import { connect } from 'mongoose';
import multer from 'multer'

const db=connect(process.env.DATABASE_CONNECTION_URL)
.then(()=>{
    console.log("database is connected")
})
.catch(err=>{
    console.log("database is not connected ")
})

if (!db) {
  console.log("database is connected")
}
const app = express();
import detailRoute from './router/detailRouter.js';


app.use(cors());
app.use(json());
app.use("/uploads", express.static("uploads"));
app.use(urlencoded({ extended: true }));

app.use('/api', detailRoute);

app.listen(process.env.sport, () => {
  console.log(`Server running at http://localhost:${process.env.sport}/`);
});