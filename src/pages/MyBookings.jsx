import { Link } from "react-router-dom";
import { useState } from "react";

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;
const prettyDate = (value) => value
    ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" })
        .format(new Date(`${value}T12:00:00`))
    : "—";

function MyBookings() {
    const [bookings, setBookings] = useState(() =>
        JSON.parse(localStorage.getItem("staysBookings") || "[]").filter((booking) =>
            booking.status === "confirmed" || booking.status === undefined,
        ),
    );

    const clearBookingHistory = () => {
        if (!window.confirm("Delete all booking history from this browser?")) return;
        localStorage.removeItem("staysBookings");
        setBookings([]);
    };

    return (
        <main className="my-bookings-page">
            <div className="my-bookings-header">
                <div>
                    <Link to="/" className="my-bookings-back">← Back to STAYS</Link>
                    <span className="my-bookings-eyebrow">YOUR STAYS</span>
                    <h1>My Bookings</h1>
                </div>
                <div className="my-bookings-actions">
                    {bookings.length > 0 && (
                        <button type="button" className="my-bookings-print" onClick={() => window.print()}>Download receipts</button>
                    )}
                    {bookings.length > 0 && (
                        <button type="button" className="my-bookings-clear" onClick={clearBookingHistory}>Clear history</button>
                    )}
                </div>
            </div>

            {bookings.length === 0 ? (
                <section className="my-bookings-empty">
                    <span>⌂</span>
                    <h2>No bookings yet</h2>
                    <p>Your successful reservations and receipts will appear here.</p>
                    <Link to="/">Explore stays</Link>
                </section>
            ) : (
                <div className="my-bookings-list">
                    {bookings.map((booking) => {
                        const verifyUrl = `${window.location.origin}/verify/${encodeURIComponent(booking.bookingId)}`;
                        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=8&data=${encodeURIComponent(verifyUrl)}`;
                        const rooms = booking.rooms || {};
                        return (
                            <article className="receipt-card my-booking-receipt" key={booking.bookingId}>
                                <header className="receipt-brand-row">
                                    <div className="receipt-brand-mark">⌂</div>
                                    <div><strong>STAYS</strong><span>BOOKING RECEIPT</span></div>
                                    <span className="receipt-status">Confirmed</span>
                                </header>

                                <section className="receipt-success my-booking-success">
                                    <span className="receipt-check">✓</span>
                                    <p>BOOKING CONFIRMED</p>
                                    <h2>{booking.propertyName}</h2>
                                    <span>Booking reference: <strong>{booking.bookingId}</strong></span>
                                </section>

                                <div className="receipt-property">
                                    {booking.image && <img src={booking.image} alt={booking.propertyName} />}
                                    <div><span>YOUR STAY</span><h2>{booking.propertyName}</h2><p>{booking.location || "STAYS"}</p></div>
                                </div>

                                <div className="receipt-section-title">GUEST &amp; STAY DETAILS</div>
                                <div className="receipt-details-grid">
                                    <div><span>CHECK-IN</span><strong>{prettyDate(booking.checkIn)}</strong></div>
                                    <div><span>CHECK-OUT</span><strong>{prettyDate(booking.checkOut)}</strong></div>
                                    <div><span>DURATION</span><strong>{booking.nights} {booking.nights === 1 ? "night" : "nights"}</strong></div>
                                    <div><span>GUESTS</span><strong>{booking.adults ?? booking.guests} adults · {booking.children ?? 0} children</strong></div>
                                    <div><span>LARGE ROOMS</span><strong>{rooms.large || 0}</strong></div>
                                    <div><span>MEDIUM ROOMS</span><strong>{rooms.medium || 0}</strong></div>
                                    <div><span>SMALL ROOMS</span><strong>{rooms.small || 0}</strong></div>
                                </div>

                                <div className="receipt-section-title">PRICE SUMMARY</div>
                                <div className="receipt-price-lines">
                                    {rooms.small > 0 && <div><span>{rooms.small} × Small Room</span><strong>{money(rooms.small * (booking.basePrice || 0))} × {booking.nights} nights</strong></div>}
                                    {rooms.medium > 0 && <div><span>{rooms.medium} × Medium Room</span><strong>{money(rooms.medium * (booking.basePrice || 0))} × {booking.nights} nights</strong></div>}
                                    {rooms.large > 0 && <div><span>{rooms.large} × Large Room</span><strong>{money(rooms.large * ((booking.basePrice || 0) + (booking.largeSurcharge || 3500)))} × {booking.nights} nights</strong></div>}
                                    <div><span>Accommodation subtotal</span><strong>{money(booking.accommodationSubtotal ?? booking.subtotal)}</strong></div>
                                    <div><span>Maintenance Charge</span><strong>{money(booking.maintenanceCharge ?? booking.feesAndTaxes)}</strong></div>
                                    <div className="receipt-grand-total"><span>Final total</span><strong>{money(booking.finalTotal ?? booking.total)}</strong></div>
                                </div>

                                <footer className="receipt-footer">
                                    <div>
                                        <h3>YOUR DIGITAL BOOKING PASS</h3>
                                        <p>Scan the QR code to verify this booking reference.</p>
                                        <Link to={`/booking-confirmation/${encodeURIComponent(booking.bookingId)}`}>Open full receipt</Link>
                                    </div>
                                    <img className="receipt-qr" src={qrUrl} alt={`QR code for booking ${booking.bookingId}`} />
                                </footer>
                            </article>
                        );
                    })}
                </div>
            )}
        </main>
    );
}

export default MyBookings;
