import mongoose from "mongoose";

const detailSchema = new mongoose.Schema({
  treatment:String,
  doctorAddress:String,
  diagnosis:String,
  hhNumber: String,
  files: {
    type:String,
  }
});

export default mongoose.model('Detail', detailSchema);
