const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },

 email: {
  type: String,
  required: true,
  unique: true,
  match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
},

  password: {
    type: String,
    required: true,
  },

  role: {
  type: String,
  enum: ["Patient", "Doctor", "Receptionist", "Admin"],
  required: true,
},

phoneNumber: {
  type: String,
  required: false,
},

  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Doctor",
    required: false,
  },

    pushSubscription: {
    type: Object,
    default: null,
  },
  
});

const User = mongoose.model("User", userSchema);

module.exports = User;