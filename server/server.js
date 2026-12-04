const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const Clinic = require("./models/Clinic");
const Doctor = require("./models/Doctor");
const Appointment = require("./models/Appointment");
const User = require("./models/User")
const Notification = require("./models/Notification");
const webpush = require("web-push");
const OpenAI = require("openai");
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

webpush.setVapidDetails(
  process.env.VAPID_SUBJECT,
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
);
const authMiddleware = require("./middleware/authMiddleware");
const roleMiddleware = require("./middleware/roleMiddleware");

const app = express();

app.use(express.json());

app.use(
  cors({
   
origin: [
  "http://localhost:5173",
  "https://smartqueue-three-mu.vercel.app",
  "https://smartqueue-r9o69xkuv-smart-queue10.vercel.app",
  "https://smartqueue-cqvjqh8c4-smart-queue10.vercel.app",
],

    credentials: true,
  })
);


// ===============================
// MongoDB Connection
// ===============================

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected successfully");

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  });
// ===============================
// Test Routes
// ===============================

app.get("/", (req, res) => {
  res.send("SmartQueue Backend is running!");
});

app.get("/api/test", (req, res) => {
  res.json({
    message: "SmartQueue API is working!",
  });
});

    // AI CHATBOT ROUTE
app.post("/api/chatbot", async (req, res) => {
  try {
    const { question } = req.body;

    if (!question) {
      return res.status(400).json({
        message: "Please enter a question",
      });
    }

    const response = await openai.responses.create({
      model: "gpt-6-luna",
      instructions: `
        You are SmartQueue clinic assistant.
        Help users with clinic registration, appointments,
        tokens, queue status and SmartQueue features.
        Reply in the same language as the user.
        Keep answers short and simple.
        Do not diagnose medical conditions or prescribe medicines.
        For medical concerns, advise users to consult a doctor.
      `,
      input: question,
      max_output_tokens: 300,
    });

    res.json({
      reply: response.output_text,
    });

  } catch (error) {
    console.error("Chatbot Error:", error);

    res.status(500).json({
      message: "AI chatbot failed. Please try again.",
    });
  }
});

    app.get("/api/protected", authMiddleware, (req, res) => {
  res.json({
    message: "Protected route accessed successfully!",
    user: req.user,
  });
});
app.post("/api/users", async (req, res) => {
  try {
    if (
      !req.body.name ||
      !req.body.email ||
      !req.body.password ||
      !req.body.phoneNumber
    ) {
      return res.status(400).json({
        message: "Name, email, password and phone number are required",
      });
    }

    const hashedPassword = await bcrypt.hash(req.body.password, 10);

    const user = new User({
      name: req.body.name,
      email: req.body.email,
      password: hashedPassword,
      phoneNumber: req.body.phoneNumber,
      role: "Patient",
    });

    const savedUser = await user.save();

    return res.status(201).json({
      message: "User created successfully!",
      user: {
        _id: savedUser._id,
        name: savedUser.name,
        email: savedUser.email,
        phoneNumber: savedUser.phoneNumber,
        role: savedUser.role,
        doctorId: savedUser.doctorId,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email already exists",
      });
    }

    return res.status(500).json({
      message: "Failed to create user",
      error: error.message,
    });
  }
});

app.get(
  "/api/users",
  authMiddleware,
  roleMiddleware(["Admin"]),
  async (req, res) => {
    try {
      const users = await User.find().select("-password");
      res.json(users);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);  

// LINK DOCTOR TO USER (Admin Only)
app.put(
  "/api/users/:id/doctor",
  authMiddleware,
  roleMiddleware(["Admin"]),
  async (req, res) => {
    try {
      const { doctorId } = req.body;

      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
          message: "Invalid user ID",
        });
      }

      if (!mongoose.Types.ObjectId.isValid(doctorId)) {
        return res.status(400).json({
          message: "Invalid doctor ID",
        });
      }

      const doctor = await Doctor.findById(doctorId);

      if (!doctor) {
        return res.status(404).json({
          message: "Doctor not found",
        });
      }

      const user = await User.findByIdAndUpdate(
        req.params.id,
        { doctorId: doctor._id },
        { new: true }
      ).select("-password");

      if (!user) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      return res.status(200).json({
        message: "Doctor linked successfully!",
        user,
      });
    } catch (error) {
      return res.status(500).json({
        message: "Failed to link doctor",
        error: error.message,
      });
    }
  }
);


  
// Create Doctor User (Admin Only)
app.post(
  "/api/users/doctor",
  authMiddleware,
  roleMiddleware(["Admin"]),
  async (req, res) => {
    try {
      const { name, email, password, doctorId } = req.body;

      if (!name || !email || !password || !doctorId) {
        return res.status(400).json({
          message: "Name, email, password and doctorId are required",
        });
      }

      const doctor = await Doctor.findById(doctorId);

      if (!doctor) {
        return res.status(404).json({
          message: "Doctor not found",
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const user = new User({
        name,
        email,
        password: hashedPassword,
        role: "Doctor",
        doctorId,
      });

      const savedUser = await user.save();

      return res.status(201).json({
        message: "Doctor account created successfully!",
        user: {
          _id: savedUser._id,
          name: savedUser.name,
          email: savedUser.email,
          role: savedUser.role,
          doctorId: savedUser.doctorId,
        },
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          message: "Email already exists",
        });
      }

      return res.status(500).json({
        message: "Failed to create Doctor account",
        error: error.message,
      });
    }
  }
);

 
 // Create Receptionist User (Admin Only)
app.post(
  "/api/users/receptionist",
  authMiddleware,
  roleMiddleware(["Admin"]),
  async (req, res) => {
    try {
      const { name, email, password, doctorId } = req.body;

      if (!name || !email || !password || !doctorId) {
        return res.status(400).json({
          message: "Name, email, password and doctorId are required",
        });
      }

      const doctor = await Doctor.findById(doctorId);

      if (!doctor) {
        return res.status(404).json({
          message: "Doctor not found",
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const user = new User({
        name,
        email,
        password: hashedPassword,
        role: "Receptionist",
        doctorId: doctor._id,
      });

      const savedUser = await user.save();

      return res.status(201).json({
        message: "Receptionist account created successfully!",
        user: {
          _id: savedUser._id,
          name: savedUser.name,
          email: savedUser.email,
          role: savedUser.role,
          doctorId: savedUser.doctorId,
        },
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          message: "Email already exists",
        });
      }

      return res.status(500).json({
        message: "Failed to create Receptionist account",
        error: error.message,
      });
    }
  }
);

// ===============================
// LOGIN API
// ===============================

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid password",
      });
    }

    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      message: "Login successful!",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
        doctorId: user.doctorId,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Login failed",
      error: error.message,
    });
  }
});




// ===============================
// CLINIC APIs
// ===============================

// POST - Add Clinic
app.post("/api/clinics", authMiddleware, 
   roleMiddleware(["Admin"]),
  async (req, res) => {
  try {
    const clinic = new Clinic(req.body);

    const savedClinic = await clinic.save();

    res.status(201).json({
      message: "Clinic saved successfully!",
      clinic: savedClinic,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to save clinic",
      error: error.message,
    });
  }
});

    app.put(
  "/api/clinics/:id",
  authMiddleware,
  roleMiddleware(["Admin"]),
  async (req, res) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
      message: "Invalid clinic ID",
     });
    }

      const clinic = await Clinic.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true }
      );

      if (!clinic) {
        return res.status(404).json({
          message: "Clinic not found",
        });
      }

      res.json({
        message: "Clinic updated successfully!",
        clinic: clinic,
      });
    } catch (error) {
      res.status(500).json({
        message: "Failed to update clinic",
        error: error.message,
      });
    }
  }
);

app.delete(
  "/api/clinics/:id",
  authMiddleware,
  roleMiddleware(["Admin"]),
  async (req, res) => {
    try {
      // Step 1: Check whether clinic exists
      const clinic = await Clinic.findById(req.params.id);

      if (!clinic) {
        return res.status(404).json({
          message: "Clinic not found",
        });
      }

      // Step 2: Check whether doctors are linked to this clinic
      const doctors = await Doctor.find({
        clinicId: req.params.id,
      });

      if (doctors.length > 0) {
        return res.status(400).json({
          message:
            "Cannot remove clinic. Please remove or reassign its doctors first.",
        });
      }

      // Step 3: Delete clinic only if no doctors are linked

      const appointments = await Appointment.find({
      clinicId: req.params.id,
     });

       if (appointments.length > 0) {
       return res.status(400).json({
       message: "Cannot remove clinic. Please handle its appointments first.",
     });
}

      await Clinic.findByIdAndDelete(req.params.id);

      return res.json({
        message: "Clinic removed successfully!",
      });
    } catch (error) {
      return res.status(500).json({
        message: "Failed to remove clinic",
        error: error.message,
      });
    }
  }
);

// GET - Fetch Clinics
app.get("/api/clinics", authMiddleware, async (req, res) => {
  try {
    const clinics = await Clinic.find();

    res.json(clinics);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch clinics",
      error: error.message,
    });
  }
});


// ===============================
// DOCTOR APIs
// ===============================

// POST - Add Doctor
app.post("/api/doctors", authMiddleware, 
   roleMiddleware(["Admin"]),
  async (req, res) => {
  try {
    const doctor = new Doctor(req.body);

    const savedDoctor = await doctor.save();

    res.status(201).json({
      message: "Doctor saved successfully!",
      doctor: savedDoctor,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to save doctor",
      error: error.message,
    });
  }
});

    app.put(
  "/api/doctors/:id",
  authMiddleware,
  roleMiddleware(["Admin"]),
  async (req, res) => {
    try {
      const doctor = await Doctor.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true }
      );

      if (!doctor) {
        return res.status(404).json({
          message: "Doctor not found",
        });
      }

      res.json({
        message: "Doctor updated successfully!",
        doctor: doctor,
      });
    } catch (error) {
      res.status(500).json({
        message: "Failed to update doctor",
        error: error.message,
      });
    }
  }
);

      app.delete(
  "/api/doctors/:id",
  authMiddleware,
  roleMiddleware(["Admin"]),
  async (req, res) => {
    try {
      const doctor = await Doctor.findByIdAndDelete(
        req.params.id
      );

      if (!doctor) {
        return res.status(404).json({
          message: "Doctor not found",
        });
      }

      res.json({
        message: "Doctor removed successfully!",
      });
    } catch (error) {
      res.status(500).json({
        message: "Failed to remove doctor",
        error: error.message,
      });
    }
  }
);


// GET - Fetch Doctors
app.get("/api/doctors", authMiddleware, async (req, res) => {
  try {
    const doctors = await Doctor.find();

    res.json(doctors);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch doctors",
      error: error.message,
    });
  }
});


// ===============================
// APPOINTMENT APIs
// ===============================

    
// POST - Create Appointment


async function saveAppointmentWithUniqueToken(appointmentData) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const existingAppointments = await Appointment.find({
      clinicId: appointmentData.clinicId,
      doctorId: appointmentData.doctorId,
      selectedDate: appointmentData.selectedDate,
    }).select("token");

    let highestTokenNumber = 0;

    existingAppointments.forEach((item) => {
      const match = String(item.token || "").match(/^A(\d+)$/i);
      const number = match ? Number(match[1]) : 0;

      if (number > highestTokenNumber) {
        highestTokenNumber = number;
      }
    });

    const appointment = new Appointment({
      ...appointmentData,
      token: `A${highestTokenNumber + 1}`,
    });

    try {
      return await appointment.save();
    } catch (error) {
      if (error.code !== 11000 || attempt === 4) {
        throw error;
      }
    }
  }

  throw new Error("Unable to generate a unique token.");
}


app.post("/api/appointments", authMiddleware, async (req, res) => {
  try {
    const {
      clinicId,
      doctorId,
      selectedDate,
      selectedTime,
      patientName,
      phoneNumber,
      village,
      age,
      symptoms,
    } = req.body;

    // Verify logged-in user
    const user = await User.findById(req.user.userId);

    if (!user || !["Patient", "Receptionist"].includes(user.role)) {
      return res.status(403).json({
        message: "Only patients and receptionists can book appointments",
      });
    }

    // Validate patient information
    if (
      !clinicId ||
      !doctorId ||
      !selectedDate ||
      !selectedTime ||
      !patientName?.trim() ||
      !phoneNumber?.trim() ||
      !village?.trim() ||
      !age ||
      !symptoms?.trim()
    ) {
      return res.status(400).json({
        message: "Please provide all appointment and patient details",
      });
    }

    if (!/^[0-9]{10}$/.test(phoneNumber)) {
      return res.status(400).json({
        message: "Please enter a valid 10-digit mobile number",
      });
    }

     const doctor = await Doctor.findById(doctorId);

      if (!doctor || String(doctor.clinicId) !== String(clinicId)) {
      return res.status(400).json({
       message: "Selected doctor does not belong to this clinic",
       });
     }

    const savedAppointment = await saveAppointmentWithUniqueToken({
      clinicId,
      doctorId,
      userId: user.role === "Patient" ? user._id : undefined,
      patientName: patientName.trim(),
      phoneNumber: phoneNumber.trim(),
      village: village.trim(),
      age: Number(age),
      symptoms: symptoms.trim(),
      selectedDate,
      selectedTime,
      status: "Waiting",
     });

       return res.status(201).json({
       message: "Appointment booked successfully!",
       appointment: savedAppointment,
      });

       } catch (error) {
        console.error("Create appointment error:", error);

        return res.status(500).json({
        message: "Failed to save appointment",
        error: error.message,
        });
       }
      });


    // RECEPTIONIST WALK-IN APPOINTMENT
    app.post(
  "/api/appointments/walk-in",
  authMiddleware,
  roleMiddleware(["Receptionist"]),
  async (req, res) => {
    try {
      const {
        clinicId,
        selectedDate,
        selectedTime,
        patientName,
        phoneNumber,
        village,
        age,
        symptoms,
      } = req.body;

      // Verify receptionist
      const user = await User.findById(req.user.userId);

      if (!user || !user.doctorId) {
        return res.status(403).json({
          message: "Receptionist is not linked to a doctor",
        });
      }

      const doctorId = user.doctorId;

      // Validate required fields
      if (
        !clinicId ||
        !selectedDate ||
        !selectedTime ||
        !patientName?.trim() ||
        !phoneNumber?.trim() ||
        !village?.trim() ||
        !age ||
        !symptoms?.trim()
      ) {
        return res.status(400).json({
          message: "Please provide all patient and appointment details",
        });
      }

      if (!/^[0-9]{10}$/.test(phoneNumber)) {
        return res.status(400).json({
          message: "Please enter a valid 10-digit mobile number",
        });
      }

      // Verify doctor belongs to selected clinic
      const doctor = await Doctor.findById(doctorId);

      if (
        !doctor ||
        String(doctor.clinicId) !== String(clinicId)
      ) {
        return res.status(400).json({
          message: "Assigned doctor does not belong to this clinic",
        });
      }

      // Generate next shared queue token
      const existingAppointments = await Appointment.find({
        clinicId,
        doctorId,
        selectedDate,
      });

      let highestTokenNumber = 0;

      existingAppointments.forEach((appointment) => {
        const tokenNumber = parseInt(
          appointment.token.replace("A", "")
        );

        if (tokenNumber > highestTokenNumber) {
          highestTokenNumber = tokenNumber;
        }
      });

      const token = `A${highestTokenNumber + 1}`;

      // Create walk-in appointment
      const appointment = new Appointment({
        clinicId,
        doctorId,
        patientName: patientName.trim(),
        phoneNumber: phoneNumber.trim(),
        village: village.trim(),
        age: Number(age),
        symptoms: symptoms.trim(),
        selectedDate,
        selectedTime,
        token,
        status: "Waiting",
      });

      const savedAppointment = await appointment.save();

      return res.status(201).json({
        message: "Walk-in appointment created successfully!",
        appointment: savedAppointment,
      });
    } catch (error) {
      console.error("Walk-in appointment error:", error);

      return res.status(500).json({
        message: "Failed to create walk-in appointment",
        error: error.message,
      });
    }
  }
);

  
// GET ALL APPOINTMENTS
// ===============================

app.get(
  "/api/appointments",
  authMiddleware,
  async (req, res) => {
    try {
      const user = await User.findById(req.user.userId);

      if (!user) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      let filter = {};

      // Patient can see only their own appointments
      if (user.role === "Patient") {
        filter.userId = user._id;
      }

      // Doctor can see only their own appointments
      if (user.role === "Doctor") {
        if (!user.doctorId) {
          return res.status(403).json({
            message: "Doctor account is not linked.",
          });
        }

        filter.doctorId = user.doctorId;
      }

      // Receptionist can see appointments of all clinics and doctors

      const appointments = await Appointment.find(filter)
        .populate("clinicId", "clinicName location")
        .populate("doctorId", "doctorName specialization")
        .sort({ createdAt: -1 });

      return res.status(200).json(appointments);
    } catch (error) {
      console.error("Get appointments error:", error);

      return res.status(500).json({
        message: "Failed to fetch appointments",
        error: error.message,
      });
    }
  }
);


// GET APPOINTMENT BY ID
// ===============================

app.get(
  "/api/appointments/:id",
  authMiddleware,
  roleMiddleware(["Doctor", "Receptionist", "Patient"]),
  async (req, res) => {
    try {
      const user = await User.findById(req.user.userId);

      if (!user) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      const appointment = await Appointment.findById(req.params.id)
        .populate("clinicId", "clinicName location")
        .populate("doctorId", "doctorName specialization");

      if (!appointment) {
        return res.status(404).json({
          message: "Appointment not found",
        });
      }

      // Patient can access only their own appointment
      if (
        user.role === "Patient" &&
        appointment.userId?.toString() !== user._id.toString()
      ) {
        return res.status(403).json({
          message: "Access denied",
        });
      }

      // Doctor can access only their own appointment
      if (
        user.role === "Doctor" &&
        appointment.doctorId._id.toString() !== user.doctorId?.toString()
      ) {
        return res.status(403).json({
          message: "Access denied",
        });
      }

      return res.status(200).json(appointment);
    } catch (error) {
      console.error("Get appointment by ID error:", error);

      return res.status(500).json({
        message: "Failed to fetch appointment",
        error: error.message,
      });
    }
  }
);

          

// LIVE QUEUE API
app.get(
  "/api/appointments/:id/live-queue",
  authMiddleware,
  async (req, res) => {
    try {
      const appointment = await Appointment.findById(req.params.id);

      if (!appointment) {
        return res.status(404).json({
          message: "Appointment not found",
        });
      }

      // Patient can view only their own queue
      if (
        String(appointment.userId) !== String(req.user.userId)
      ) {
        return res.status(403).json({
          message: "Access denied",
        });
      }

      const queue = await Appointment.find({
        clinicId: appointment.clinicId,
        doctorId: appointment.doctorId,
        selectedDate: appointment.selectedDate,
        status: { $nin: ["Cancelled", "Completed"] },
      }).select("token status");

      const getNumber = (token) => {
        const match = String(token || "").match(/^A(\d+)$/i);
        return match ? Number(match[1]) : Infinity;
      };

      queue.sort(
        (a, b) => getNumber(a.token) - getNumber(b.token)
      );

      const inConsultation = queue.filter(
        (item) => item.status === "In Consultation"
      );

      const waiting = queue.filter(
        (item) => item.status === "Waiting"
      );

       const currentToken =
       inConsultation[0]?.token || null;

      const appointmentTokenNumber = getNumber(appointment.token);

      const patientsAhead = waiting.filter(
        (item) =>
          getNumber(item.token) < appointmentTokenNumber
      ).length;

      res.json({
        currentToken,
        patientsAhead,
      });
    } catch (error) {
      res.status(500).json({
        message: "Failed to fetch live queue",
        error: error.message,
      });
    }
  }
);


   
// CALL NEXT PATIENT
// ===============================

app.put(
  "/api/appointments/:id/call-next",
  authMiddleware,
  roleMiddleware(["Doctor", "Receptionist"]),
  async (req, res) => {
    try {
      const user = await User.findById(req.user.userId);

      if (!user) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      const appointment = await Appointment.findById(req.params.id);

      if (!appointment) {
        return res.status(404).json({
          message: "Appointment not found",
        });
      }

      if (appointment.status !== "Waiting") {
        return res.status(400).json({
          message: "This patient is not waiting.",
        });
      }

      // Doctor can call only their own patients
      if (user.role === "Doctor") {
        if (!user.doctorId) {
          return res.status(403).json({
            message: "Doctor account is not linked.",
          });
        }

        if (
          appointment.doctorId.toString() !==
          user.doctorId.toString()
        ) {
          return res.status(403).json({
            message: "Access denied. This appointment belongs to another doctor",
          });
        }
      }

      // Receptionist can call patients for any doctor
      appointment.status = "In Consultation";

      const updatedAppointment = await appointment.save();

      // Notify the next waiting patient
      const waitingAppointments = await Appointment.find({
        clinicId: appointment.clinicId,
        doctorId: appointment.doctorId,
        selectedDate: appointment.selectedDate,
        status: "Waiting",
        _id: { $ne: appointment._id },
      });

      waitingAppointments.sort((a, b) => {
        const tokenA = parseInt(a.token.replace(/\D/g, ""), 10);
        const tokenB = parseInt(b.token.replace(/\D/g, ""), 10);
        return tokenA - tokenB;
      });

      const nextPatient = waitingAppointments[0];

      if (nextPatient && nextPatient.userId) {
        const existingNotification = await Notification.findOne({
          userId: nextPatient.userId,
          appointmentId: nextPatient._id,
          isRead: false,
        });
           
          const message = `Your turn is approaching. Patient ${appointment.token} has been called.`;

if (!existingNotification) {
  await Notification.create({
    userId: nextPatient.userId,
    appointmentId: nextPatient._id,
    message,
  });
}

// SEND PUSH NOTIFICATION
const nextPatientUser = await User.findById(nextPatient.userId);

if (nextPatientUser?.pushSubscription) {
  try {
    await webpush.sendNotification(
      nextPatientUser.pushSubscription,
      JSON.stringify({
        title: "SmartQueue",
        body: message,
        url: "/notifications",
      })
    );
  } catch (pushError) {
    console.error("Push notification error:", pushError);
  }
}

        } // Close nextPatient condition

      return res.status(200).json({
        message: "Next patient called successfully!",
        appointment: updatedAppointment,
        nextPatient: nextPatient || null,
      });

    } catch (error) {
      console.error("Call next patient error:", error);

      return res.status(500).json({
        message: "Failed to call next patient",
        error: error.message,
      });
    }
  }
);


// GET PATIENT NOTIFICATIONS
app.get(
  "/api/notifications",
  authMiddleware,
  async (req, res) => {
    try {
      const notifications = await Notification.find({
        userId: req.user.userId,
      }).sort({ createdAt: -1 });

      res.status(200).json(notifications);
    } catch (error) {
      res.status(500).json({
        message: "Failed to fetch notifications",
        error: error.message,
      });
    }
  }
);

   // GET VAPID PUBLIC KEY
app.get("/api/notifications/public-key", (req, res) => {
  res.json({
    publicKey: process.env.VAPID_PUBLIC_KEY,
  });
});

// SAVE PUSH SUBSCRIPTION
app.post("/api/notifications/subscribe", authMiddleware, async (req, res) => {
  try {
    const subscription = req.body;

    if (!subscription || !subscription.endpoint || !subscription.keys) {
      return res.status(400).json({
        message: "Invalid push subscription",
      });
    }

    await User.findByIdAndUpdate(
      req.user.userId,
      { pushSubscription: subscription }
    );

    res.status(200).json({
      message: "Push subscription saved successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to save push subscription",
      error: error.message,
    });
  }
});

   // MARK NOTIFICATION AS READ
app.put(
  "/api/notifications/:id/read",
  authMiddleware,
  async (req, res) => {
    try {
      const notification = await Notification.findOneAndUpdate(
        {
          _id: req.params.id,
          userId: req.user.userId,
        },
        { isRead: true },
        { new: true }
      );

      if (!notification) {
        return res.status(404).json({
          message: "Notification not found",
        });
      }

      res.status(200).json({
        message: "Notification marked as read",
        notification,
      });
    } catch (error) {
      res.status(500).json({
        message: "Failed to update notification",
        error: error.message,
      });
    }
  }
);


        
// Complete Appointment
app.put(
  "/api/appointments/:id/complete",
  authMiddleware,
  roleMiddleware(["Doctor", "Receptionist"]),
  async (req, res) => {
    try {
      const user = await User.findById(req.user.userId);

      if (!user) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      const appointment = await Appointment.findById(
        req.params.id
      );

      if (!appointment) {
        return res.status(404).json({
          message: "Appointment not found",
        });
      }

      // Complete only appointments currently in consultation
      if (appointment.status !== "In Consultation") {
        return res.status(400).json({
          message: "This appointment is not in consultation.",
        });
      }

      // Doctor can complete only their own appointments
      if (user.role === "Doctor") {
        if (!user.doctorId) {
          return res.status(403).json({
            message: "Doctor account is not linked.",
          });
        }

        if (
          !appointment.doctorId ||
          appointment.doctorId.toString() !==
            user.doctorId.toString()
        ) {
          return res.status(403).json({
            message:
              "Access denied. This appointment belongs to another doctor.",
          });
        }
      }

      // Receptionist can complete appointments for any doctor
      appointment.status = "Completed";

      const updatedAppointment = await appointment.save();

      return res.status(200).json({
        message: "Appointment completed successfully!",
        appointment: updatedAppointment,
      });
    } catch (error) {
      console.error("Complete appointment error:", error);

      return res.status(500).json({
        message: "Failed to complete appointment",
        error: error.message,
      });
    }
  }
);



// ===============================
// DELETE / CANCEL APPOINTMENT
// ===============================

app.delete(
  "/api/appointments/:id/cancel",
  authMiddleware,
  roleMiddleware(["Patient", "Receptionist", "Admin"]),
  async (req, res) => {
    try {
      const appointment = await Appointment.findById(req.params.id);

      if (!appointment) {
        return res.status(404).json({
          message: "Appointment not found",
        });
      }

      // Only Waiting appointments can be cancelled
      if (appointment.status !== "Waiting") {
        return res.status(400).json({
          message: "Only waiting appointments can be cancelled.",
        });
      }

      // Patient can cancel only their own appointment
      if (req.user.role === "Patient") {
        if (
          !appointment.userId ||
          appointment.userId.toString() !== req.user.userId.toString()
        ) {
          return res.status(403).json({
            message: "Access denied. You can cancel only your own appointment.",
          });
        }
      }

      appointment.status = "Cancelled";
      await appointment.save();

      return res.status(200).json({
        message: "Appointment cancelled successfully!",
      });

    } catch (error) {
      console.error("Cancel appointment error:", error);

      return res.status(500).json({
        message: "Failed to cancel appointment",
        error: error.message,
      });
    }
  }
);

      
