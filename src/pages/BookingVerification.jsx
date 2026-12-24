import { Link, useParams } from "react-router-dom";

function BookingVerification() {
    const { bookingId } = useParams();
    const bookings = JSON.parse(localStorage.getItem("staysBookings") || "[]");
    const booking = bookings.find((item) => item.bookingId === bookingId);

    const roomLabels = booking?.rooms
        ? ["large", "medium", "small"]
            .filter((type) => booking.rooms[type] > 0)
            .map((type) => `${booking.rooms[type]} ${type} room${booking.rooms[type] === 1 ? "" : "s"}`)
            .join(", ")
        : "";

    return (
        <main className="booking-confirmation-page">
            <section className="receipt-card verification-card">
                <div className="receipt-brand-row"><div className="receipt-brand-mark">⌂</div><div><strong>STAYS</strong><span>BOOKING VERIFICATION</span></div></div>
                {booking ? (
                    <>
                        <span className="receipt-status">DEMO RECORD FOUND</span>
                        <h1>Booking record found</h1>
                        <p><strong>{booking.propertyName}</strong></p>
                        <p>{booking.bookingId}</p>
                        <p>{booking.checkIn} → {booking.checkOut}</p>
                        <p>{booking.guests} guests · {roomLabels || "Room details unavailable"} · ₹{Number(booking.total).toLocaleString("en-IN")}</p>
                    </>
                ) : (
                    <>
                        <h1>Booking not verified</h1>
                        <p>This prototype checks records saved in this browser only. Server-side verification will be added with the backend.</p>
                    </>
                )}
                <Link to="/">Return to STAYS</Link>
            </section>
        </main>
    );
}

export default BookingVerification;
