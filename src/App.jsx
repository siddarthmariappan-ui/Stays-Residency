
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home.jsx";
import PropertyDetails from "./pages/PropertyDetails.jsx";
import AccountLogin from "./pages/AccountLogin.jsx";
import BookingConfirmation from "./pages/BookingConfirmation.jsx";
import BookingVerification from "./pages/BookingVerification.jsx";
import MyBookings from "./pages/MyBookings.jsx";
import AiStayAssistant from "./components/AiStayAssistant.jsx";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/property/:id" element={<PropertyDetails />} />
                <Route path="/reserve-login" element={<AccountLogin />} />
                <Route
                    path="/booking-confirmation/:bookingId"
                    element={<BookingConfirmation />}
                />
                <Route path="/verify/:bookingId" element={<BookingVerification />} />
                <Route path="/my-bookings" element={<MyBookings />} />
            </Routes>
            <AiStayAssistant />
        </BrowserRouter>
    );
}

export default App;
