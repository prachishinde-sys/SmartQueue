const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    clinicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Clinic",
      required: true,
    },

    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    

    patientName: {
     type: String,
     required: false,
    },

      phoneNumber: {
      type: String,
      required: false,
    },

      village: {
      type: String,
      required: false,
    },

      age: {
      type: Number,
      required: false,
    },

      symptoms: {
      type: String,
      required: false,
    },
    
    selectedDate: {
      type: String,
      required: true,
    },

    selectedTime: {
      type: String,
      required: true,
    },

    token: {
      type: String,
      required: true,
    },

    currentToken: {
      type: String,
      default: "A1",
    },

    status: {
      type: String,
      default: "Waiting",
    },
  },
  {
    timestamps: true,
  }
);
 
  appointmentSchema.index(
  { clinicId: 1, doctorId: 1, selectedDate: 1, token: 1 },
  { unique: true }
);

  
const Appointment = mongoose.model(
  "Appointment",
  appointmentSchema
);

module.exports = Appointment;