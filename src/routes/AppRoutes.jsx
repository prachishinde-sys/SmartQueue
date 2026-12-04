import { Routes, Route } from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute";

import AddDoctor from "../pages/AddDoctor";
import AddClinic from "../pages/AddClinic";
import Home from "../pages/Home";
import Clinics from "../pages/Clinics";
import ClinicDetails from "../pages/ClinicDetails";
import BookAppointment from "../pages/BookAppointment";
import DatePicker from "../pages/DatePicker";
import TimePicker from "../pages/TimePicker";
import AppointmentConfirmation from "../pages/AppointmentConfirmation";
import LiveQueue from "../pages/LiveQueue";
import CancelAppointment from "../pages/CancelAppointment";
import PatientDashboard from "../pages/PatientDashboard";
import ReceptionDashboard from "../pages/ReceptionDashboard";
import WalkInPatient from "../pages/WalkInPatientPage";
import CommonQueue from "../pages/CommonQueue";
import CurrentPatient from "../pages/CurrentPatient";
import DoctorDashboard from "../pages/DoctorDashboard";
import ManageClinic from "../pages/ManageClinic";
import EditDoctor from "../pages/EditDoctor";
import RemoveDoctor from "../pages/RemoveDoctor";
import RemoveDoctorConfirmation from "../pages/RemoveDoctorConfirmation";
import RemoveClinic from "../pages/RemoveClinic";
import RemoveClinicConfirmation from "../pages/RemoveClinicConfirmation";
import Login from "../pages/Login";
import Signup from "../pages/Signup";
import Doctors from "../pages/Doctors";
import About from "../pages/About";
import PatientInformation from "../pages/PatientInformation";
import Chatbot from "../components/Chatbot";

function AppRoutes() {
  return (
    <>
      <Chatbot />

      <Routes>
      <Route path="/" element={<Home />} />

      <Route
        path="/patient-information"
        element={
        <ProtectedRoute allowedRoles={["Patient", "Receptionist"]}>
        <PatientInformation />
        </ProtectedRoute>
       }
       />

      <Route path="/clinics" element={<Clinics />} />

      <Route path="/clinic-details" element={<ClinicDetails />} />

      <Route path="/book-appointment" element={<BookAppointment />} />

      <Route path="/date-picker" element={<DatePicker />} />

      <Route path="/time-picker" element={<TimePicker />} />

      <Route
          path="/add-clinic"
          element={
     <ProtectedRoute allowedRoles={["Admin"]}>
      <AddClinic />
    </ProtectedRoute>
       }
      />
      
        <Route
          path="/add-doctor"
          element={
         <ProtectedRoute allowedRoles={["Admin"]}>
         <AddDoctor />
          </ProtectedRoute>
        }
       />

      <Route
        path="/appointment-confirmation"
        element={
          <ProtectedRoute>
            <AppointmentConfirmation />
          </ProtectedRoute>
        }
      />

      <Route
        path="/live-queue"
        element={
          <ProtectedRoute>
            <LiveQueue />
          </ProtectedRoute>
        }
      />

      <Route
        path="/cancel-appointment"
        element={
          <ProtectedRoute>
            <CancelAppointment />
          </ProtectedRoute>
        }
      />

      <Route
        path="/patient-dashboard"
        element={
          <ProtectedRoute allowedRoles={["Patient"]}>
            <PatientDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/reception-dashboard"
        element={
          <ProtectedRoute allowedRoles={["Receptionist"]}>
            <ReceptionDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/walk-in-patient"
        element={
          <ProtectedRoute>
            <WalkInPatient />
          </ProtectedRoute>
        }
      />

      <Route
        path="/common-queue"
        element={
          <ProtectedRoute>
            <CommonQueue />
          </ProtectedRoute>
        }
      />

      <Route
        path="/current-patient"
        element={
          <ProtectedRoute>
            <CurrentPatient />
          </ProtectedRoute>
        }
      />

      <Route
        path="/doctor-dashboard"
        element={
          <ProtectedRoute allowedRoles={["Doctor"]}>
          <DoctorDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/manage-clinic"
        element={
           <ProtectedRoute allowedRoles={["Admin"]}>
            <ManageClinic />
          </ProtectedRoute>
        }
      />

      <Route
        path="/edit-doctor"
        element={
          <ProtectedRoute>
            <EditDoctor />
          </ProtectedRoute>
        }
      />

      <Route
        path="/remove-doctor"
        element={
          <ProtectedRoute>
            <RemoveDoctor />
          </ProtectedRoute>
        }
      />

      <Route
        path="/remove-doctor-confirmation"
        element={
          <ProtectedRoute>
            <RemoveDoctorConfirmation />
          </ProtectedRoute>
        }
      />

      <Route
        path="/remove-clinic"
        element={
          <ProtectedRoute>
            <RemoveClinic />
          </ProtectedRoute>
        }
      />

      <Route
        path="/remove-clinic-confirmation"
        element={
          <ProtectedRoute>
            <RemoveClinicConfirmation />
          </ProtectedRoute>
        }
      />

      <Route path="/login" element={<Login />} />

      <Route path="/signup" element={<Signup />} />

      <Route path="/doctors" element={<Doctors />} />

      <Route path="/about" element={<About />} />
        </Routes>
    </>
  );
}

export default AppRoutes;