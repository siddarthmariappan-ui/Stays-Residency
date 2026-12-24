export const ROOM_TYPES = {
    large: {
        label: "Large Room",
        capacity: 8,
        inventory: 5,
    },
    medium: {
        label: "Medium Room",
        capacity: 4,
        inventory: 6,
    },
    small: {
        label: "Small Room",
        capacity: 2,
        inventory: 4,
    },
};

const getAvailable = (type, inventory) =>
    inventory[type]?.available ?? inventory[type]?.inventory ?? ROOM_TYPES[type].inventory;

const fitsRecommendation = (recommendation, inventory) =>
    ["large", "medium", "small"].every((type) => recommendation[type] <= getAvailable(type, inventory));

export function getRoomRecommendation(headCount, inventory = ROOM_TYPES) {
    if (headCount <= 0) return { large: 0, medium: 0, small: 0 };

    let recommendation;
    if (headCount <= 3) recommendation = { large: 0, medium: 0, small: 1 };
    else if (headCount <= 5) recommendation = { large: 0, medium: 1, small: 0 };
    else if (headCount <= 8) recommendation = { large: 1, medium: 0, small: 0 };
    else if (headCount <= 12) recommendation = { large: 0, medium: 3, small: 0 };
    else if (headCount <= 16) recommendation = { large: 2, medium: 0, small: 0 };
    else return findBestRoomCombination(headCount, inventory);

    if (headCount === 9 && fitsRecommendation(recommendation, inventory)) {
        return { large: 0, medium: 3, small: 0 };
    }
    return fitsRecommendation(recommendation, inventory)
        ? recommendation
        : findBestRoomCombination(headCount, inventory);
}

export function findBestRoomCombination(headCount, inventory = ROOM_TYPES) {
    if (headCount <= 0) return { large: 0, medium: 0, small: 0 };

    let best = null;
    for (let large = 0; large <= getAvailable("large", inventory); large += 1) {
        for (let medium = 0; medium <= getAvailable("medium", inventory); medium += 1) {
            for (let small = 0; small <= getAvailable("small", inventory); small += 1) {
                const rooms = { large, medium, small };
                const capacity =
                    large * (inventory.large?.adultCapacity ?? ROOM_TYPES.large.capacity) +
                    medium * (inventory.medium?.adultCapacity ?? ROOM_TYPES.medium.capacity) +
                    small * (inventory.small?.adultCapacity ?? ROOM_TYPES.small.capacity);
                if (capacity < headCount) continue;

                const waste = capacity - headCount;
                const roomCount = large + medium + small;
                const rank = [waste, roomCount, -large, -medium, -small];
                let isBetter = !best;
                if (best) {
                    for (let index = 0; index < rank.length; index += 1) {
                        if (rank[index] === best.rank[index]) continue;
                        isBetter = rank[index] < best.rank[index];
                        break;
                    }
                }
                if (isBetter) best = { rooms, rank };
            }
        }
    }

    return best?.rooms || { large: 0, medium: 0, small: 0 };
}

export function getRecommendedRoomType(headCount, recommendation) {
    if (headCount <= 0) return "";
    if (headCount <= 3) return "small";
    if (headCount <= 5) return "medium";
    if (headCount <= 8) return "large";
    if (headCount <= 12) return "medium";
    if (headCount <= 16) return "large";
    return ["large", "medium", "small"].find((type) => recommendation?.[type] > 0) || "";
}

export function calculateRoomPricing(basePrice, rooms, nights) {
    const smallCharge = (rooms.small || 0) * basePrice;
    const mediumCharge = (rooms.medium || 0) * basePrice;
    const largeSurcharge = (rooms.large || 0) * 3500;
    const largeBaseCharge = (rooms.large || 0) * basePrice;
    const largeRoomCharge = (rooms.large || 0) * (basePrice + 3500);
    const nightlySubtotal = smallCharge + mediumCharge + largeBaseCharge + largeSurcharge;
    return {
        basePrice,
        largeSurchargePerRoom: 3500,
        smallCharge,
        mediumCharge,
        largeBaseCharge,
        largeSurcharge,
        largeRoomCharge,
        nightlySubtotal,
        accommodationSubtotal: nightlySubtotal * nights,
    };
}

export function calculateMaintenanceCharge(propertyId, checkIn, checkOut, rooms) {
    const chargeRanges = {
        small: [1500, 1599],
        medium: [1600, 1799],
        large: [1800, 2000],
    };
    return ["large", "medium", "small"].reduce((total, type) => {
        const count = Number(rooms[type] || 0);
        const [min, max] = chargeRanges[type];
        let roomCharge = 0;
        for (let index = 0; index < count; index += 1) {
            roomCharge += min + Math.floor(Math.random() * (max - min + 1));
        }
        return total + roomCharge;
    }, 0);
}
