import { Route, Routes } from "react-router-dom";
import Layout from "./components/layout/Layout";
import ProtectedRoute from "./routes/ProtectedRoute";
import AdminBookings from "./pages/Admin/AdminBookings";
import AdminLayout from "./pages/Admin/AdminLayout";
import ManageEvents from "./pages/Admin/ManageEvents";
import Overview from "./pages/Admin/Overview";
import EventDetails from "./pages/EventDetails/EventDetails";
import Events from "./pages/Events/Events";
import Home from "./pages/Home/Home";
import Login from "./pages/Login/Login";
import MyBookings from "./pages/MyBookings/MyBookings";
import Register from "./pages/Register/Register";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="events" element={<Events />} />
        <Route path="events/:id" element={<EventDetails />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route element={<ProtectedRoute />}><Route path="my-bookings" element={<MyBookings />} /></Route>
        <Route element={<ProtectedRoute admin />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<Overview />} />
            <Route path="events" element={<ManageEvents />} />
            <Route path="bookings" element={<AdminBookings />} />
          </Route>
        </Route>
        <Route path="*" element={<div className="py-32 text-center"><p className="font-display text-6xl">404</p><p className="mt-2 text-paper/60">This page left before the show.</p></div>} />
      </Route>
    </Routes>
  );
}
