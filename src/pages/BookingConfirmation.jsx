import { Link, useParams } from "react-router-dom";
import { useState } from "react";
import { supabase } from "../lib/supabase";

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;
const prettyDate = (value) => value ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${value}T12:00:00`)) : "—";

function BookingConfirmation() {
    const { bookingId } = useParams();
    const [downloading, setDownloading] = useState(false);
    const [downloadError, setDownloadError] = useState("");
    const bookings = JSON.parse(localStorage.getItem("staysBookings") || "[]");
    const booking = bookings.find((item) => item.bookingId === bookingId);

    if (!booking) {
        return <main className="booking-confirmation-page"><section className="receipt-card receipt-not-found"><h1>Booking not found</h1><p>This booking may have been cleared from this browser.</p><Link to="/">Return to STAYS</Link></section></main>;
    }

    const handleDownload = async () => {
        if (downloading) return;
        setDownloading(true);
        setDownloadError("");

        try {
            const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
            if (sessionError) throw sessionError;
            const user = sessionData.session?.user;
            if (!user) throw new Error("Please verify with Google before downloading and saving the receipt.");

            const { data: property, error: propertyError } = await supabase
                .from("properties")
                .select("id, base_price")
                .eq("external_id", Number(booking.propertyId))
                .single();
            if (propertyError) throw propertyError;
            if (!property) throw new Error("This property could not be found in Supabase.");

            const rooms = booking.rooms || {};
            const adults = Number(booking.guestCounts?.adults ?? booking.adults ?? booking.guests ?? 1);
            const children = Number(booking.guestCounts?.children ?? booking.children ?? 0);
            const guests = adults + children;
            const subtotal = Number(booking.accommodationSubtotal ?? booking.subtotal ?? 0);
            const maintenance = Number(booking.maintenanceCharge ?? booking.feesAndTaxes ?? 0);
            const total = Number(booking.finalTotal ?? booking.total ?? subtotal + maintenance);
            const roomsCount = Number(rooms.large || 0) + Number(rooms.medium || 0) + Number(rooms.small || 0);

            const record = {
                booking_reference: booking.bookingId,
                legacy_booking_id: booking.bookingId,
                customer_id: user.id,
                guest_email: user.email || null,
                guest_name: user.user_metadata?.full_name || user.user_metadata?.name || null,
                property_id: property.id,
                property_external_id: Number(booking.propertyId),
                property_name: booking.propertyName,
                property_location: booking.location,
                property_image_url: booking.image,
                room_type: ["large", "medium", "small"].filter((type) => Number(rooms[type] || 0) > 0).join(", "),
                room_breakdown: rooms,
                rooms_count: roomsCount,
                large_rooms: Number(rooms.large || 0),
                medium_rooms: Number(rooms.medium || 0),
                small_rooms: Number(rooms.small || 0),
                check_in: booking.checkIn,
                check_out: booking.checkOut,
                nights: Number(booking.nights),
                adults_count: adults,
                children_count: children,
                adults,
                children,
                guests,
                guests_count: guests,
                base_price: Number(property.base_price || booking.basePrice || 0),
                large_surcharge: Number(booking.largeSurcharge ?? 3500),
                accommodation_subtotal: subtotal,
                maintenance_charge: maintenance,
                final_total: total,
                total_amount: total,
                currency: "INR",
                booking_status: "confirmed",
                payment_status: "pending",
                created_at: booking.createdAt || new Date().toISOString(),
            };

            const { data: existingRows, error: existingError } = await supabase
                .from("bookings")
                .select("id")
                .eq("booking_reference", booking.bookingId)
                .limit(1);
            if (existingError) throw existingError;

            if (existingRows?.length) {
                const { error: updateError } = await supabase
                    .from("bookings")
                    .update(record)
                    .eq("id", existingRows[0].id);
                if (updateError) throw updateError;
            } else {
                const { error: insertError } = await supabase
                    .from("bookings")
                    .insert(record);
                if (insertError) throw insertError;
            }

            window.setTimeout(() => {
                window.print();
                window.setTimeout(() => setDownloading(false), 300);
            }, 100);
        } catch (error) {
            console.error("Supabase receipt save failed:", error);
            const isPermissionError =
                error?.code === "42501" ||
                error?.message?.toLowerCase().includes("permission denied");
            setDownloadError(
                isPermissionError
                    ? "Supabase database access is not configured. Run supabase_setup.sql in the Supabase SQL Editor."
                    : error.message || "Unable to save this receipt to Supabase.",
            );
            setDownloading(false);
        }
    };

    const verifyUrl = `${window.location.origin}/verify/${encodeURIComponent(booking.bookingId)}`;
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=8&data=${encodeURIComponent(verifyUrl)}`;
    const roomLabels = booking.rooms
        ? ["large", "medium", "small"]
            .filter((type) => booking.rooms[type] > 0)
            .map((type) => `${booking.rooms[type]} ${type[0].toUpperCase()}${type.slice(1)} Room${booking.rooms[type] === 1 ? "" : "s"}`)
            .join(" · ")
        : "Room allocation on receipt";

    return (
        <main className="booking-confirmation-page">
            <div className="receipt-actions no-print">
                <Link to="/">← Back to STAYS</Link>
                <button
                    type="button"
                    onClick={handleDownload}
                    disabled={downloading}
                >
                    {downloading ? "Preparing PDF..." : "↓ Download receipt / Save as PDF"}
                </button>
                {downloadError && <p className="booking-error" role="alert">{downloadError}</p>}

            </div>
            <article className="receipt-card" id="stays-receipt">
                <header className="receipt-brand-row"><div className="receipt-brand-mark">⌂</div><div><strong>STAYS</strong><span>YOUR STAY, BEAUTIFULLY SORTED.</span></div></header>
                <section className="receipt-success"><span className="receipt-check">✓</span><p>BOOKING CONFIRMED</p><h1>Your STAYS booking is confirmed.</h1><span>Booking reference: <strong>{booking.bookingId}</strong></span></section>
                <div className="receipt-property"><img src={booking.image} alt={booking.propertyName} /><div><span>YOUR STAY</span><h2>{booking.propertyName}</h2><p>{booking.location}</p></div></div>
                <div className="receipt-section-title">GUEST &amp; STAY DETAILS</div>
                <div className="receipt-details-grid">
                    <div><span>CHECK-IN</span><strong>{prettyDate(booking.checkIn)}</strong></div>
                    <div><span>CHECK-OUT</span><strong>{prettyDate(booking.checkOut)}</strong></div>
                    <div><span>DURATION</span><strong>{booking.nights} {booking.nights === 1 ? "night" : "nights"}</strong></div>
                    <div><span>GUESTS</span><strong>{booking.adults ?? booking.guests} adults · {booking.children ?? 0} children</strong></div>
                    <div><span>ROOMS</span><strong>{roomLabels}</strong></div>
                </div>
                <div className="receipt-section-title">PRICE SUMMARY</div>
                <div className="receipt-price-lines">
                    {booking.rooms?.small > 0 && <div><span>{booking.rooms.small} × Small Room · base</span><strong>{money(booking.rooms.small * (booking.basePrice || 0))} × {booking.nights} nights</strong></div>}
                    {booking.rooms?.medium > 0 && <div><span>{booking.rooms.medium} × Medium Room · base</span><strong>{money(booking.rooms.medium * (booking.basePrice || 0))} × {booking.nights} nights</strong></div>}
                    {booking.rooms?.large > 0 && <div><span>{booking.rooms.large} × Large Room</span><strong>{money(booking.rooms.large * ((booking.basePrice || 0) + (booking.largeSurcharge || 3500)))} × {booking.nights} nights</strong></div>}
                    <div><span>Accommodation subtotal</span><strong>{money(booking.accommodationSubtotal ?? booking.subtotal)}</strong></div>
                    <div><span>Maintenance Charge</span><strong>{money(booking.maintenanceCharge ?? booking.feesAndTaxes)}</strong></div>
                    <div className="receipt-grand-total"><span>Final total</span><strong>{money(booking.finalTotal ?? booking.total)}</strong></div>
                </div>
                <footer className="receipt-footer"><div><h3>YOUR DIGITAL BOOKING PASS</h3><p>Demo QR for this browser-saved booking. Backend verification will be connected in the next stage.</p><small>Created {prettyDate(booking.createdAt.slice(0, 10))}</small></div><img className="receipt-qr" src={qrUrl} alt={`QR code for booking ${booking.bookingId}`} /></footer>
                <div className="receipt-bottom-note">Thank you for choosing STAYS · We hope you have a wonderful trip.</div>
            </article>
        </main>
    );
}

export default BookingConfirmation;
