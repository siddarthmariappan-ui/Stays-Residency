import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { properties } from "../data/properties";
import { getRoomRecommendation, getRecommendedRoomType, calculateRoomPricing, calculateMaintenanceCharge, ROOM_TYPES } from "../utils/roomAllocation";

const createBookingId = () => {
    const timestamp = Date.now().toString(36).toUpperCase();
    const randomPart = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `STY-${timestamp}-${randomPart}`;
};

function PropertyDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const bookingConfirmationStarted = useRef(false);
    const [saved, setSaved] = useState(false);
    const [checkIn, setCheckIn] = useState("");
    const [checkOut, setCheckOut] = useState("");
    const [dateError, setDateError] = useState("");
    const [phoneModalOpen, setPhoneModalOpen] = useState(false);
    const [phoneNumber, setPhoneNumber] = useState("");
    const [phoneError, setPhoneError] = useState("");
    const [guestMenuOpen, setGuestMenuOpen] = useState(false);
    const [bookingError, setBookingError] = useState("");
    const [maintenanceCharge, setMaintenanceCharge] = useState(0);
    const [guestCounts, setGuestCounts] = useState({
        adults: 0,
        children: 0,
    });
    const [guestError, setGuestError] = useState("");
    const [roomCounts, setRoomCounts] = useState({ large: 0, medium: 0, small: 0 });
    const [recommendedRoom, setRecommendedRoom] = useState("");
    const [availableRoomInventory, setAvailableRoomInventory] = useState({ large: 5, medium: 6, small: 4 });


    const now = new Date();
    const today = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0"),
    ].join("-");

    const getNextDay = (dateString) => {
        const nextDay = new Date(`${dateString}T12:00:00`);
        nextDay.setDate(nextDay.getDate() + 1);
        return [
            nextDay.getFullYear(),
            String(nextDay.getMonth() + 1).padStart(2, "0"),
            String(nextDay.getDate()).padStart(2, "0"),
        ].join("-");
    };

    const property = properties.find(
        (item) => item.id === Number(id)
    );

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        if (params.get("login") !== "complete" || !property) return;
        if (bookingConfirmationStarted.current) return;
        bookingConfirmationStarted.current = true;

        const bookingCheckIn = params.get("checkIn") || "";
        const bookingCheckOut = params.get("checkOut") || "";
        const savedDates = JSON.parse(sessionStorage.getItem("reservationDates") || "{}");
        const guestsParam = params.get("guests");
        const savedGuestCounts = JSON.parse(sessionStorage.getItem("reservationGuests") || "null");
        const savedRoomCounts = (() => {
            try {
                return params.get("rooms")
                    ? JSON.parse(params.get("rooms"))
                    : JSON.parse(sessionStorage.getItem("reservationRooms") || "null");
            } catch {
                return JSON.parse(sessionStorage.getItem("reservationRooms") || "null");
            }
        })();
        let bookingGuests = 0;
        if (guestsParam) {
            bookingGuests = Math.max(0, Number.parseInt(guestsParam, 10) || 0);
        } else if (savedGuestCounts) {
            bookingGuests = (savedGuestCounts.adults || 0) + (savedGuestCounts.children || 0);
        }

        params.delete("login");
        params.delete("checkIn");
        params.delete("checkOut");
        params.delete("guests");
        params.delete("rooms");
        const cleanSearch = params.toString();
        window.history.replaceState({}, "", `${window.location.pathname}${cleanSearch ? `?${cleanSearch}` : ""}`);

        const finalCheckIn = bookingCheckIn || savedDates.checkIn || "";
        const finalCheckOut = bookingCheckOut || savedDates.checkOut || "";
        const bookingNights = Math.round((new Date(`${finalCheckOut}T12:00:00`) - new Date(`${finalCheckIn}T12:00:00`) ) / 86400000);
        if (!finalCheckIn || !finalCheckOut || bookingNights < 1 || bookingGuests < 1) return;

        const bookingRooms = savedRoomCounts || { large: 0, medium: 0, small: 0 };
        const roomPricing = calculateRoomPricing(property.price, bookingRooms, bookingNights);
        const roomSubtotalPerNight = roomPricing.nightlySubtotal;
        const subtotal = roomPricing.accommodationSubtotal;
        const savedMaintenanceCharge = Number(sessionStorage.getItem("reservationMaintenanceCharge") || 0);
        const maintenanceCharge = savedMaintenanceCharge;
        const bookingId = createBookingId();
        const booking = {
            bookingId,
            propertyId: property.id,
            propertyName: property.name,
            location: property.location,
            image: property.image,
            checkIn: finalCheckIn,
            checkOut: finalCheckOut,
            nights: bookingNights,
            guests: bookingGuests,
            guestCounts: savedGuestCounts,
            rooms: bookingRooms,
            roomSubtotalPerNight,
            pricePerNight: roomSubtotalPerNight || property.price,
            subtotal,
            maintenanceCharge,
            feesAndTaxes: maintenanceCharge,
            total: subtotal + maintenanceCharge,
            createdAt: new Date().toISOString(),
        };
        const existing = JSON.parse(localStorage.getItem("staysBookings") || "[]");

        const confirmBooking = async () => {
            try {
                const response = await fetch("/api/bookings", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        bookingId,
                        propertyId: property.id,
                        checkIn: finalCheckIn,
                        checkOut: finalCheckOut,
                        adults: savedGuestCounts?.adults || 0,
                        children: savedGuestCounts?.children || 0,
                        rooms: bookingRooms,
                        maintenanceCharge,
                    }),
                });
                const result = await response.json();
                if (!response.ok) {
                    setBookingError(result.error || "The selected rooms are no longer available.");
                    return;
                }

                const confirmedBooking = {
                    ...booking,
                    ...result.booking,
                    location: property.location,
                    image: property.image,
                };
                localStorage.setItem("staysBookings", JSON.stringify([confirmedBooking, ...existing]));
                sessionStorage.removeItem("reservationDates");
                sessionStorage.removeItem("reservationGuests");
                sessionStorage.removeItem("reservationRooms");
                sessionStorage.removeItem("reservationReturnTo");
                sessionStorage.removeItem("reservationMaintenanceCharge");
                navigate(`/booking-confirmation/${bookingId}`, { replace: true });
            } catch (error) {
                setBookingError(error.message || "The booking service is unavailable. Please keep this page open and try again.");
            }
        };

        confirmBooking();
    }, [id, property, navigate]);

    useEffect(() => {
        if (!property) return;
        if (!checkIn || !checkOut) {
            return;
        }
        const controller = new AbortController();
        fetch(`/api/availability/${property.id}?checkIn=${encodeURIComponent(checkIn)}&checkOut=${encodeURIComponent(checkOut)}`, { signal: controller.signal })
            .then((response) => response.json())
            .then((result) => {
                if (result.available) setAvailableRoomInventory(result.available);
            })
            .catch((error) => {
                if (error.name !== "AbortError") {
                    setAvailableRoomInventory({
                        large: property.roomInventory.large.available,
                        medium: property.roomInventory.medium.available,
                        small: property.roomInventory.small.available,
                    });
                }
            });
        return () => controller.abort();
    }, [property, checkIn, checkOut]);

    if (!property) {
        return (
            <main className="not-found-page">
                <div className="not-found-card">
                    <span>⌂</span>
                    <h2>Property not found!</h2>
                    <button type="button" onClick={() => navigate("/")}>Back to Home</button>
                </div>
            </main>
        );
    }

    const guestCount = guestCounts.adults + guestCounts.children;
    const roomCapacity = ["large", "medium", "small"].reduce(
        (capacity, type) => capacity + roomCounts[type] * property.roomInventory[type].adultCapacity,
        0,
    );
    const childCapacity = ["large", "medium", "small"].reduce(
        (capacity, type) => capacity + roomCounts[type] * property.roomInventory[type].childCapacity,
        0,
    );
    const maximumGuests = ["large", "medium", "small"].reduce(
        (capacity, type) => capacity + property.roomInventory[type].available * property.roomInventory[type].adultCapacity,
        0,
    );
    const city = property.location.split(",")[0];
    const nights = checkIn && checkOut && checkOut > checkIn
        ? Math.round(
            (new Date(`${checkOut}T12:00:00`) -
             new Date(`${checkIn}T12:00:00`)) / 86400000
          )
        : 0;
    const roomPricing = calculateRoomPricing(property.price, roomCounts, nights);
    const roomSubtotalPerNight = roomPricing.nightlySubtotal;
    const subtotal = roomPricing.accommodationSubtotal;
    const bookingTotal = subtotal + maintenanceCharge;


    const formatDate = (dateString) => {
        if (!dateString) return "Add date";
        return new Intl.DateTimeFormat("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        }).format(new Date(`${dateString}T12:00:00`));
    };

    const handleCheckInChange = (event) => {
        const selectedDate = event.target.value;
        setCheckIn(selectedDate);
        setCheckOut("");
        setMaintenanceCharge(0);
        sessionStorage.removeItem("reservationMaintenanceCharge");

        if (selectedDate && selectedDate < today) {
            setDateError("Choose a appropriate date");
        } else {
            setDateError("");
        }
    };

    const handleCheckOutChange = (event) => {
        const selectedDate = event.target.value;
        setCheckOut(selectedDate);
        setMaintenanceCharge(0);
        sessionStorage.removeItem("reservationMaintenanceCharge");

        if (selectedDate && (!checkIn || selectedDate <= checkIn)) {
            setDateError("Choose a appropriate date");
        } else if (selectedDate && selectedDate < today) {
            setDateError("Choose a appropriate date");
        } else {
            setDateError("");
        }
    };

    const changeGuestCount = (type, change) => {
        setMaintenanceCharge(0);
        sessionStorage.removeItem("reservationMaintenanceCharge");
        setGuestCounts((current) => {
            const nextValue = Math.max(0, current[type] + change);
            const nextCounts = { ...current, [type]: nextValue };
            const nextGuestCount = nextCounts.adults + nextCounts.children;

            if (nextGuestCount > maximumGuests) {
                setGuestError(`This stay accommodates up to ${maximumGuests} guests`);
                return current;
            }

            setGuestError("");
            if (property) {
            const recommendationInventory = {
                large: { ...property.roomInventory.large, available: availableRoomInventory.large },
                medium: { ...property.roomInventory.medium, available: availableRoomInventory.medium },
                small: { ...property.roomInventory.small, available: availableRoomInventory.small },
            };
            const recommended = getRoomRecommendation(nextGuestCount, recommendationInventory);
            setRoomCounts(recommended);
            setRecommendedRoom(getRecommendedRoomType(nextGuestCount, recommended));
            }
            return nextCounts;
        });
    };

    const changeRoomCount = (type, change) => {
        setMaintenanceCharge(0);
        sessionStorage.removeItem("reservationMaintenanceCharge");
        setRoomCounts((current) => {
            const nextCount = Math.max(0, current[type] + change);
            if (nextCount > availableRoomInventory[type]) {
                setGuestError(`Only ${availableRoomInventory[type]} ${ROOM_TYPES[type].label}${availableRoomInventory[type] === 1 ? " is" : "s are"} available`);
                return current;
            }

            const nextRooms = { ...current, [type]: nextCount };
            const nextCapacity = ["large", "medium", "small"].reduce(
                (capacity, roomType) => capacity + nextRooms[roomType] * property.roomInventory[roomType].adultCapacity,
                0,
            );
            const nextChildCapacity = ["large", "medium", "small"].reduce(
                (capacity, roomType) => capacity + nextRooms[roomType] * property.roomInventory[roomType].childCapacity,
                0,
            );
            if (change > 0 && nextCapacity < guestCounts.adults + guestCounts.children) {
                setGuestError("Select enough room capacity for all adults and children");
                return current;
            }
            if (change > 0 && nextChildCapacity < guestCounts.children) {
                setGuestError("Select enough child occupancy capacity");
                return current;
            }

            setGuestError("");
            setRecommendedRoom("");
            return nextRooms;
        });
    };

    const handleGuestsDone = () => {
        if (!checkIn || !checkOut || nights < 1) {
            setDateError("Choose valid check-in and check-out dates");
            setGuestMenuOpen(false);
            return;
        }
        if (guestCount < 1) {
            setGuestError("Select at least one guest");
            return;
        }
        if (roomCapacity < guestCount) {
            setGuestError("Room capacity must cover all adults and children");
            return;
        }
        if (guestCounts.children > ["large", "medium", "small"].reduce(
            (capacity, type) => capacity + roomCounts[type] * property.roomInventory[type].childCapacity,
            0,
        )) {
            setGuestError("Selected rooms do not have enough child occupancy capacity");
            return;
        }

        setGuestError("");
        const nextMaintenanceCharge = calculateMaintenanceCharge(property.id, checkIn, checkOut, roomCounts);
        setMaintenanceCharge(nextMaintenanceCharge);
        sessionStorage.setItem("reservationMaintenanceCharge", String(nextMaintenanceCharge));
        setGuestMenuOpen(false);
    };

    const handleReserve = async () => {
        setBookingError("");
        if (!checkIn || !checkOut) {
            setDateError("Choose a appropriate date");
            return;
        }
        if (checkIn < today || checkOut <= checkIn || checkOut < today) {
            setDateError("Choose a appropriate date");
            return;
        }
        if (guestCount < 1) {
            setGuestError("Select at least one guest");
            setGuestMenuOpen(true);
            return;
        }
        if (roomCapacity < guestCount) {
            setGuestError("Room capacity must cover all adults and children");
            setGuestMenuOpen(true);
            return;
        }
        if (childCapacity < guestCounts.children) {
            setGuestError("Selected rooms do not have enough child occupancy capacity");
            setGuestMenuOpen(true);
            return;
        }
        const unavailableRoom = ["large", "medium", "small"].find(
            (type) => roomCounts[type] > availableRoomInventory[type],
        );
        if (unavailableRoom) {
            setGuestError(`Only ${availableRoomInventory[unavailableRoom]} ${ROOM_TYPES[unavailableRoom].label}${availableRoomInventory[unavailableRoom] === 1 ? " is" : "s are"} available for these dates`);
            setGuestMenuOpen(true);
            return;
        }
        if (guestCount > maximumGuests) {
            setGuestError(`This stay accommodates up to ${maximumGuests} guests`);
            setGuestMenuOpen(true);
            return;
        }

        try {
            const availabilityResponse = await fetch(`/api/availability/${property.id}?checkIn=${encodeURIComponent(checkIn)}&checkOut=${encodeURIComponent(checkOut)}`);
            const availability = await availabilityResponse.json();
            if (!availabilityResponse.ok) throw new Error(availability.error || "Unable to check room availability.");

            const unavailableRoom = ["large", "medium", "small"].find(
                (type) => roomCounts[type] > availability.available[type],
            );
            if (unavailableRoom) {
                setGuestError(`Only ${availability.available[unavailableRoom]} ${ROOM_TYPES[unavailableRoom].label}${availability.available[unavailableRoom] === 1 ? " is" : "s are"} available for these dates`);
                setGuestMenuOpen(true);
                return;
            }
        } catch (error) {
            setGuestError(error.message || "Room availability service is unavailable.");
            setGuestMenuOpen(true);
            return;
        }

        setDateError("");
        setGuestError("");
        const separator = window.location.search ? "&" : "?";
        const returnTo = `${window.location.pathname}${window.location.search}${separator}login=complete&checkIn=${encodeURIComponent(checkIn)}&checkOut=${encodeURIComponent(checkOut)}&guests=${guestCount}&rooms=${encodeURIComponent(JSON.stringify(roomCounts))}`;
        sessionStorage.setItem("reservationReturnTo", returnTo);
        sessionStorage.setItem("reservationDates", JSON.stringify({ checkIn, checkOut }));
        sessionStorage.setItem("reservationGuests", JSON.stringify(guestCounts));
        sessionStorage.setItem("reservationRooms", JSON.stringify(roomCounts));
        sessionStorage.setItem("reservationMaintenanceCharge", String(maintenanceCharge));
        navigate("/reserve-login", { state: { returnTo } });
    };

    const handleWhatsAppConfirmation = (event) => {
        event.preventDefault();
        const digitsOnly = phoneNumber.replace(/\D/g, "");

        if (digitsOnly.length < 10 || digitsOnly.length > 15) {
            setPhoneError("Enter a valid phone number with country code.");
            return;
        }

        const checkInDate = new Date(`${checkIn}T12:00:00`);
        const checkOutDate = new Date(`${checkOut}T12:00:00`);
        const nights = Math.round((checkOutDate - checkInDate) / 86400000);
        const total = nights * roomSubtotalPerNight;
        const roomDetails = ["large", "medium", "small"]
            .filter((type) => roomCounts[type] > 0)
            .map((type) => `${roomCounts[type]} × ${ROOM_TYPES[type].label}`)
            .join(", ") || "No rooms selected";
        const message = [
            "🏡 STAYS Reservation Details",
            "",
            `Stay: ${property.name}`,
            `Location: ${property.location}`,
            `Check-in: ${formatDate(checkIn)}`,
            `Check-out: ${formatDate(checkOut)}`,
            `Guests: ${guestCount}`,
            `Rooms: ${roomDetails}`,
            `Adult capacity: ${roomCapacity}`,
            `Nights: ${nights}`,
            `Price per night: ₹${property.price.toLocaleString("en-IN")}`,
            `Estimated total: ₹${total.toLocaleString("en-IN")}`,
            "",
            "Your stay details are confirmed.",
        ].join("\n");

        const whatsappUrl = `https://wa.me/${digitsOnly}?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, "_blank", "noopener,noreferrer");
        setPhoneModalOpen(false);
        setPhoneError("");
    };

    const shareProperty = async () => {
        if (navigator.share) {
            await navigator.share({
                title: property.name,
                text: `View ${property.name} in ${property.location}`,
                url: window.location.href,
            });
        } else if (navigator.clipboard) {
            await navigator.clipboard.writeText(window.location.href);
        }
    };

    return (
        <main className="property-details-page">
            <header className="property-details-topbar">
                <button className="details-back-button" type="button" onClick={() => navigate("/")} aria-label="Back to home">
                    ← <span>Back to stays</span>
                </button>
                <div className="details-actions">
                    <button type="button" onClick={shareProperty}><span aria-hidden="true">↗</span> Share</button>
                    <button type="button" className={saved ? "saved" : ""} onClick={() => setSaved((current) => !current)} aria-pressed={saved}>
                        <span aria-hidden="true">{saved ? "♥" : "♡"}</span> {saved ? "Saved" : "Save"}
                    </button>
                </div>
            </header>

            <section className="property-details-intro stays-property-heading">
                <div className="stays-property-title">
                    <div>
                        <h1>{property.name}</h1>
                        <p className="details-location">⌖ {property.location} <span>·</span> <strong>★ 4.9</strong> <u>124 reviews</u> <span>·</span> <span className="verified-stay">✓ Verified stay</span></p>
                    </div>
                    <p className="stays-property-description">Experience a thoughtful blend of comfort and local character. Enjoy a memorable stay with the space, amenities and privacy you need.</p>
                </div>
            </section>

            <section className="property-gallery stays-property-gallery" aria-label="Property photos">
                <img className="gallery-image gallery-image-1" src={property.image} alt={property.name} />
                <div className="gallery-photo-count">▣ 1 / 1</div>
                <div className="gallery-overlay"><span>✦ A stay to remember</span></div>
            </section>

            <section className="stays-booking-overview" aria-label="Booking details">
                <div className="stays-booking-field">
                    <label htmlFor="stays-checkin">▦ <span>Check-in</span></label>
                    <input id="stays-checkin" type="date" value={checkIn} min={today} onChange={handleCheckInChange} />
                </div>
                <div className="stays-booking-field">
                    <label htmlFor="stays-checkout">▦ <span>Check-out</span></label>
                    <input id="stays-checkout" type="date" value={checkOut} min={checkIn && checkIn >= today ? getNextDay(checkIn) : today} onChange={handleCheckOutChange} />
                </div>
                <div className="stays-booking-field stays-duration-field">
                    <label>▤ <span>Duration</span></label>
                    <strong>{nights} {nights === 1 ? "Night" : "Nights"}</strong>
                </div>
                <div className="stays-booking-field stays-guests-field">
                    <button
                        type="button"
                        className="stays-guests-toggle"
                        aria-expanded={guestMenuOpen}
                        aria-haspopup="dialog"
                        onClick={() => setGuestMenuOpen((open) => !open)}
                    >
                        <span>♧ <small>Guests</small></span>
                        <strong>{guestCount > 0 ? `${guestCount} ${guestCount === 1 ? "Guest" : "Guests"}` : "Select guests"} <b>{guestMenuOpen ? "⌃" : "⌄"}</b></strong>
                    </button>
                    {guestMenuOpen && (
                        <div className="stays-guests-menu" role="dialog" aria-label="Select guests">
                            <div className="stays-guests-menu-column">
                                {[
                                    ["adults", "Adults", "13+"],
                                    ["children", "Children", "2-12"],
                                ].map(([type, title, subtitle]) => (
                                    <div className="stays-guests-row" key={type}>
                                        <div><strong>{title}</strong><small>{subtitle}</small></div>
                                        <div className="stays-guests-stepper">
                                            <button type="button" aria-label={`Remove ${title.toLowerCase()}`} onClick={() => changeGuestCount(type, -1)} disabled={guestCounts[type] === 0}>−</button>
                                            <span>{guestCounts[type]}</span>
                                            <button type="button" aria-label={`Add ${title.toLowerCase()}`} onClick={() => changeGuestCount(type, 1)}>+</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="stays-rooms-menu-column" aria-label="Available rooms">
                                <div className="stays-rooms-menu-title">Available Rooms</div>
                                <div className="stays-room-selection" aria-label="Automatic room selection">
                                    {["large", "medium", "small"].map((type) => {
                                        const room = property.roomInventory[type];
                                        const label = ROOM_TYPES[type].label;
                                        const available = availableRoomInventory[type];
                                        return (
                                            <div className={`stays-room-card${recommendedRoom === type ? " recommended" : ""}${roomCounts[type] > 0 ? " selected" : ""}`} key={type}>
                                                {recommendedRoom === type && <span className="stays-room-recommended">Recommended</span>}
                                                <div className="stays-room-card-heading">
                                                    <strong>{label}</strong>
                                                    <span>{room.adultCapacity} guests / room</span>
                                                </div>
                                                <div className="stays-room-card-meta">
                                                    <span>{available} available</span>
                                                    <strong>₹{room.pricePerNight.toLocaleString("en-IN")}/night</strong>
                                                </div>
                                                <div className="stays-room-stepper">
                                                    <button type="button" aria-label={`Remove ${label}`} onClick={() => changeRoomCount(type, -1)} disabled={roomCounts[type] === 0}>−</button>
                                                    <span>{roomCounts[type]} selected</span>
                                                    <button type="button" aria-label={`Add ${label}`} onClick={() => changeRoomCount(type, 1)} disabled={roomCounts[type] >= available}>+</button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                            {guestError && <p className="stays-guests-error" role="alert">{guestError}</p>}
                            <button type="button" className="stays-guests-done" onClick={handleGuestsDone}>Done</button>
                        </div>
                    )}
                </div>
            </section>
            {dateError && <p className="booking-error stays-date-error" role="alert">{dateError}</p>}
            {bookingError && <p className="booking-error stays-date-error" role="alert">{bookingError}</p>}

            <section className="stays-price-reserve-row" aria-label="Price and reservation">
                <div className="stays-price-card">
                    <img src={property.image} alt="" />
                    <div className="stays-nightly-price"><strong>₹{roomSubtotalPerNight.toLocaleString("en-IN")}</strong><span>/ night</span><small>{nights} {nights === 1 ? "Night" : "Nights"} · {roomCapacity} adult capacity</small></div>
                    <div className="stays-price-breakdown">
                        {roomCounts.small > 0 && <div><span>{roomCounts.small} × Small · base</span><strong>₹{roomPricing.smallCharge.toLocaleString("en-IN")}/night</strong></div>}
                        {roomCounts.medium > 0 && <div><span>{roomCounts.medium} × Medium · base</span><strong>₹{roomPricing.mediumCharge.toLocaleString("en-IN")}/night</strong></div>}
                        {roomCounts.large > 0 && <div><span>{roomCounts.large} × Large</span><strong>₹{roomPricing.largeRoomCharge.toLocaleString("en-IN")}/night</strong></div>}
                        <div><span>Accommodation subtotal</span><strong>₹{subtotal.toLocaleString("en-IN")}</strong></div>
                        <div><span>Maintenance Charge</span><strong>₹{maintenanceCharge.toLocaleString("en-IN")}</strong></div>
                        <div className="stays-total-line"><span>Total</span><strong>₹{bookingTotal.toLocaleString("en-IN")}</strong></div>
                    </div>
                </div>
                <aside className="stays-reserve-card">
                    <button type="button" className="reserve-button" onClick={handleReserve}>Continue to Reserve <span>→</span></button>
                    <p>♢ Secure &amp; Encrypted</p>
                </aside>
            </section>

            <section className="property-details-content stays-details-content">
                <div className="property-main-details">
                    <div className="host-summary">
                        <div>
                            <h2>{property.houseType || property.category} in {city}</h2>
                            <p className="property-summary">{guestCount} guests · {property.beds} bedrooms · {property.beds} beds · {property.beds === 1 ? 1 : 2} bathrooms</p>
                        </div>
                        <div className="host-avatar">S</div>
                    </div>
                    <div className="detail-divider" />
                    <div className="detail-feature"><span>✦</span><div><strong>Thoughtfully selected stay</strong><p>A comfortable place for your next getaway.</p></div></div>
                    <div className="detail-divider" />
                    <div className="property-description">
                        <h3>About this place</h3>
                        {property.description
                            ? property.description.split("\\n").map((line) => <p key={line}>{line}</p>)
                            : <p>Enjoy a comfortable stay with a peaceful setting and easy access to local attractions.</p>}
                    </div>
                </div>
                <aside className="stays-amenities-card">
                    <h3>Your stay, made comfortable</h3>
                    <div>⌂ <span>Private and comfortable space</span></div>
                    <div>✧ <span>Thoughtfully selected amenities</span></div>
                    <div>♧ <span>Support when you need it</span></div>
                </aside>
            </section>

            {phoneModalOpen && (
                <div className="phone-modal-backdrop" role="presentation" onMouseDown={(event) => {
                    if (event.target === event.currentTarget) setPhoneModalOpen(false);
                }}>
                    <div className="phone-modal" role="dialog" aria-modal="true" aria-labelledby="phone-modal-title">
                        <button
                            type="button"
                            className="phone-modal-close"
                            aria-label="Close"
                            onClick={() => setPhoneModalOpen(false)}
                        >
                            ×
                        </button>
                        <span className="phone-modal-icon" aria-hidden="true">◉</span>
                        <h2 id="phone-modal-title">Confirm on WhatsApp</h2>
                        <p>Enter your phone number with the country code. We will open WhatsApp with your stay details.</p>
                        <form onSubmit={handleWhatsAppConfirmation}>
                            <label htmlFor="whatsapp-phone">Phone number</label>
                            <input
                                id="whatsapp-phone"
                                type="tel"
                                value={phoneNumber}
                                onChange={(event) => {
                                    setPhoneNumber(event.target.value);
                                    setPhoneError("");
                                }}
                                placeholder="+91 98765 43210"
                                autoComplete="tel"
                            />
                            {phoneError && <p className="phone-error" role="alert">{phoneError}</p>}
                            <button type="submit" className="whatsapp-confirm-button">Continue to WhatsApp</button>
                        </form>
                    </div>
                </div>
            )}
        </main>
    );
}

export default PropertyDetails;