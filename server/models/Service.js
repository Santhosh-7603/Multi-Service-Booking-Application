import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  price: { type: Number, required: true },
  duration: { type: Number, required: true, default: 60 },
  image: String,
  availability: {
    days: [Number],
    start: String,  
    end: String    
  }
}, { timestamps: true });

const Service = mongoose.model("Service", serviceSchema);
export default Service;
