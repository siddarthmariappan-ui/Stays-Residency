import express from "express";
import cors from "cors";
import Database from "better-sqlite3";

/* global process */

const app = express();
const db = new Database("stays.sqlite");

app.use(cors());
app.use(express.json());

db.exec(`
    CREATE TABLE IF NOT EXISTS bookings (
        id TEXT PRIMARY KEY,
        property_id INTEGER NOT NULL,
        property_name TEXT NOT NULL DEFAULT '',
        guest_name TEXT NOT NULL DEFAULT '',
        guest_email TEXT NOT NULL DEFAULT '',
        check_in TEXT NOT NULL,
        check_out TEXT NOT NULL,
        nights INTEGER NOT NULL DEFAULT 1,
        large_rooms INTEGER NOT NULL DEFAULT 0,
        medium_rooms INTEGER NOT NULL DEFAULT 0,
        small_rooms INTEGER NOT NULL DEFAULT 0,
        adults INTEGER NOT NULL DEFAULT 0,
        children INTEGER NOT NULL DEFAULT 0,
        guests INTEGER NOT NULL DEFAULT 0,
        base_price INTEGER NOT NULL DEFAULT 0,
        large_surcharge INTEGER NOT NULL DEFAULT 3500,
        accommodation_subtotal INTEGER NOT NULL DEFAULT 0,
        fees_and_taxes INTEGER NOT NULL DEFAULT 0,
        maintenance_charge INTEGER NOT NULL DEFAULT 0,
        final_total INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'confirmed',
        created_at TEXT NOT NULL
    );
`);

const migrationColumns = {
    property_name: "TEXT NOT NULL DEFAULT ''",
    guest_name: "TEXT NOT NULL DEFAULT ''",
    guest_email: "TEXT NOT NULL DEFAULT ''",
    nights: "INTEGER NOT NULL DEFAULT 1",
    adults: "INTEGER NOT NULL DEFAULT 0",
    children: "INTEGER NOT NULL DEFAULT 0",
    base_price: "INTEGER NOT NULL DEFAULT 0",
    large_surcharge: "INTEGER NOT NULL DEFAULT 3500",
    accommodation_subtotal: "INTEGER NOT NULL DEFAULT 0",
    fees_and_taxes: "INTEGER NOT NULL DEFAULT 0",
    maintenance_charge: "INTEGER NOT NULL DEFAULT 0",
    final_total: "INTEGER NOT NULL DEFAULT 0",
    status: "TEXT NOT NULL DEFAULT 'confirmed'",
};

const existingColumns = new Set(
    db.prepare("PRAGMA table_info(bookings)").all().map((column) => column.name),
);
for (const [column, definition] of Object.entries(migrationColumns)) {
    if (!existingColumns.has(column)) {
        db.exec(`ALTER TABLE bookings ADD COLUMN ${column} ${definition}`);
    }
}

const propertyConfig = {
    1: { name: "Beach House", price: 4500 },
    2: { name: "Mountain Cabin", price: 5500 },
    3: { name: "Luxury Villa", price: 10000 },
    4: { name: "City Apartment", price: 8500 },
    5: { name: "Boathouse", price: 6500 },
    6: { name: "Cottage", price: 5000 },
    7: { name: "Farmstay", price: 4000 },
    8: { name: "Ice House", price: 7500 },
    9: { name: "Lakeview", price: 6000 },
    10: { name: "Resort", price: 12000 },
    11: { name: "Rooftop House", price: 7000 },
    12: { name: "Tiny House", price: 3500 },
    13: { name: "Treehouse", price: 8000 },
};

const inventoryByProperty = Object.fromEntries(
    Array.from({ length: 13 }, (_, index) => [
        index + 1,
        {
            large: { available: 5, capacity: 8, childCapacity: 4 },
            medium: { available: 6, capacity: 4, childCapacity: 2 },
            small: { available: 4, capacity: 2, childCapacity: 1 },
        },
    ]),
);

const getInventory = (propertyId) => inventoryByProperty[propertyId];
const validateDates = (checkIn, checkOut) =>
    typeof checkIn === "string" &&
    typeof checkOut === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(checkIn) &&
    /^\d{4}-\d{2}-\d{2}$/.test(checkOut) &&
    checkOut > checkIn;

const getNightCount = (checkIn, checkOut) =>
    Math.round(
        (new Date(`${checkOut}T12:00:00`) - new Date(`${checkIn}T12:00:00`)) / 86400000,
    );

const calculateMaintenanceCharge = (requestedCharge) =>
    Number.isFinite(Number(requestedCharge)) ? Math.max(0, Number(requestedCharge)) : 0;

const getUsedRooms = (propertyId, checkIn, checkOut) => {
    const rows = db.prepare(`
        SELECT large_rooms, medium_rooms, small_rooms
        FROM bookings
        WHERE property_id = ?
          AND status = 'confirmed'
          AND check_in < ?
          AND check_out > ?
    `).all(propertyId, checkOut, checkIn);

    return rows.reduce(
        (used, row) => ({
            large: used.large + row.large_rooms,
            medium: used.medium + row.medium_rooms,
            small: used.small + row.small_rooms,
        }),
        { large: 0, medium: 0, small: 0 },
    );
};

app.get("/api/availability/:propertyId", (req, res) => {
    const propertyId = Number(req.params.propertyId);
    const { checkIn, checkOut } = req.query;
    if (!propertyConfig[propertyId] || !validateDates(checkIn, checkOut)) {
        return res.status(400).json({ error: "Valid property, check-in and check-out dates are required." });
    }

    const used = getUsedRooms(propertyId, checkIn, checkOut);
    const inventory = getInventory(propertyId);
    res.json({
        available: {
            large: Math.max(0, inventory.large.available - used.large),
            medium: Math.max(0, inventory.medium.available - used.medium),
            small: Math.max(0, inventory.small.available - used.small),
        },
    });
});

app.post("/api/bookings", (req, res) => {
    const {
        bookingId,
        propertyId,
        checkIn,
        checkOut,
        adults,
        children = 0,
        rooms,
        maintenanceCharge: requestedMaintenanceCharge = 0,
        guestName = "",
        guestEmail = "",
    } = req.body;

    if (!bookingId || !propertyConfig[propertyId] || !validateDates(checkIn, checkOut)) {
        return res.status(400).json({ error: "Invalid booking details." });
    }

    const existing = db.prepare("SELECT * FROM bookings WHERE id = ?").get(bookingId);
    if (existing) {
        return res.status(200).json({
            bookingId,
            booking: {
                bookingId,
                propertyId,
                propertyName: existing.property_name || propertyConfig[propertyId].name,
                checkIn: existing.check_in,
                checkOut: existing.check_out,
                nights: existing.nights,
                adults: existing.adults,
                children: existing.children,
                guests: existing.guests,
                rooms: {
                    large: existing.large_rooms,
                    medium: existing.medium_rooms,
                    small: existing.small_rooms,
                },
                basePrice: existing.base_price,
                largeSurcharge: existing.large_surcharge,
                accommodationSubtotal: existing.accommodation_subtotal,
                maintenanceCharge: existing.maintenance_charge,
                feesAndTaxes: existing.fees_and_taxes,
                finalTotal: existing.final_total,
                status: "confirmed",
            },
        });
    }
    if (!rooms || ["large", "medium", "small"].some((type) => !Number.isInteger(rooms[type]) || rooms[type] < 0)) {
        return res.status(400).json({ error: "Invalid room quantities." });
    }
    if (!Number.isInteger(adults) || adults < 0 || !Number.isInteger(children) || children < 0 || adults + children < 1) {
        return res.status(400).json({ error: "Invalid adult or child count." });
    }

    const inventory = getInventory(propertyId);
    const adultCapacity =
        rooms.large * inventory.large.capacity +
        rooms.medium * inventory.medium.capacity +
        rooms.small * inventory.small.capacity;
    const childCapacity =
        rooms.large * inventory.large.childCapacity +
        rooms.medium * inventory.medium.childCapacity +
        rooms.small * inventory.small.childCapacity;
    if (adultCapacity < adults) {
        return res.status(400).json({ error: "Room capacity must cover all adults." });
    }
    if (childCapacity < children) {
        return res.status(400).json({ error: "Selected rooms do not have enough child occupancy capacity." });
    }
    if (adultCapacity < adults + children) {
        return res.status(400).json({ error: "Room capacity must cover the total headcount of adults and children." });
    }

    const nights = getNightCount(checkIn, checkOut);
    const basePrice = propertyConfig[propertyId].price;
    const nightlySubtotal =
        rooms.small * basePrice +
        rooms.medium * basePrice +
        rooms.large * (basePrice + 3500);
    const accommodationSubtotal = nightlySubtotal * nights;
    const maintenanceCharge = calculateMaintenanceCharge(requestedMaintenanceCharge);
    const finalTotal = accommodationSubtotal + maintenanceCharge;

    try {
        const transaction = db.transaction(() => {
            const used = getUsedRooms(propertyId, checkIn, checkOut);
            for (const type of ["large", "medium", "small"]) {
                if (used[type] + rooms[type] > inventory[type].available) {
                    throw new Error(`Only ${Math.max(0, inventory[type].available - used[type])} ${type} rooms are available.`);
                }
            }

            db.prepare(`
                INSERT INTO bookings (
                    id, property_id, property_name, guest_name, guest_email,
                    check_in, check_out, nights,
                    large_rooms, medium_rooms, small_rooms,
                    adults, children, guests,
                    base_price, large_surcharge,
                    accommodation_subtotal, fees_and_taxes, maintenance_charge, final_total,
                    status, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).run(
                bookingId,
                propertyId,
                propertyConfig[propertyId].name,
                guestName,
                guestEmail,
                checkIn,
                checkOut,
                nights,
                rooms.large,
                rooms.medium,
                rooms.small,
                adults,
                children,
                adults + children,
                basePrice,
                3500,
                accommodationSubtotal,
                maintenanceCharge,
                maintenanceCharge,
                finalTotal,
                "confirmed",
                new Date().toISOString(),
            );
        });

        transaction();
        res.status(201).json({
            bookingId,
            booking: {
                bookingId,
                propertyId,
                propertyName: propertyConfig[propertyId].name,
                checkIn,
                checkOut,
                nights,
                adults,
                children,
                guests: adults + children,
                rooms,
                basePrice,
                largeSurcharge: 3500,
                accommodationSubtotal,
                maintenanceCharge,
                feesAndTaxes: maintenanceCharge,
                finalTotal,
                status: "confirmed",
            },
        });
    } catch (error) {
        const duplicate = error.code === "SQLITE_CONSTRAINT_PRIMARYKEY";
        res.status(duplicate ? 409 : 400).json({
            error: duplicate ? "This booking has already been confirmed." : error.message,
        });
    }
});

const port = Number(process.env.PORT || 4174);
app.listen(port, () => {
    console.log(`STAYS booking API listening on http://localhost:${port}`);
});
