import beachHouseImage from "../assets/beach-house.jpg";
import mountainCabinImage from "../assets/mountain-villa.jpg";
import luxuryHouse from "../assets/luxury-villa.jpg";
import apartmentImage from "../assets/apartment.jpg";
import boatHouseImage from "../assets/boathouse.jpg";
import cottageImage from "../assets/cottage.jpg";
import farmStyleImage from "../assets/farmstay.jpg";
import iceHouseImage from "../assets/icehouse.jpg";
import lakeViewImage from "../assets/lakeview.jpg";
import resortImage from "../assets/resorts.jpg";
import rooftopImage from "../assets/rooftophouse.jpg";
import tinyHouseImage from "../assets/tinyhouse.jpg";
import treeHouseImage from "../assets/treehouse.jpg";

const createRoomInventory = (basePrice, overrides = {}) => ({
    large: {
        available: overrides.large?.available ?? 5,
        adultCapacity: overrides.large?.adultCapacity ?? 8,
        childCapacity: overrides.large?.childCapacity ?? 4,
        pricePerNight: overrides.large?.pricePerNight ?? basePrice + 3500,
    },
    medium: {
        available: overrides.medium?.available ?? 6,
        adultCapacity: overrides.medium?.adultCapacity ?? 4,
        childCapacity: overrides.medium?.childCapacity ?? 2,
        pricePerNight: overrides.medium?.pricePerNight ?? basePrice,
    },
    small: {
        available: overrides.small?.available ?? 4,
        adultCapacity: overrides.small?.adultCapacity ?? 2,
        childCapacity: overrides.small?.childCapacity ?? 1,
        pricePerNight: overrides.small?.pricePerNight ?? basePrice,
    },
});

export const properties = [
    { id: 1, image: beachHouseImage, name: "Beach House", price: 4500, location: "Goa, India", category: "Beach", houseType: "Beach House", beds: 3, roomInventory: createRoomInventory(4500), description: "Welcome to a calm coastal retreat where you can enjoy the entire beach house and peaceful surroundings.\nWake up to ocean views, fresh sea air and beautiful sunsets just a short walk away.\nIdeal for families and friends looking for a relaxing getaway near Goa." },
    { id: 2, image: mountainCabinImage, name: "Mountain Cabin", price: 5500, location: "Ooty, India", category: "Mountain", houseType: "Mountain Cabin", beds: 2, roomInventory: createRoomInventory(5500), description: "Welcome to a cosy cabin surrounded by misty hills and green plantations.\nThe cabin offers complete privacy, refreshing weather and scenic mountain views.\nPerfect for couples and nature lovers seeking a quiet escape." },
    { id: 3, image: luxuryHouse, name: "Luxury Villa", price: 10000, location: "Kochi, India", category: "Villa", houseType: "Luxury Villa", beds: 4, roomInventory: createRoomInventory(10000), description: "You can access the entire villa and its peaceful outdoor spaces for your stay.\nEnjoy elegant interiors, modern comforts and a private setting close to Kochi.\nIt is a beautiful choice for families, celebrations and memorable weekends." },
    { id: 4, image: apartmentImage, name: "City Apartment", price: 8500, location: "Mumbai, India", category: "Apartment", houseType: "City Apartment", beds: 2, roomInventory: createRoomInventory(8500), description: "Enjoy a fully private apartment in the heart of Mumbai with modern amenities.\nEasy access to shopping, restaurants and popular city attractions makes every day convenient.\nA comfortable and stylish stay for work trips or city holidays." },
    { id: 5, image: boatHouseImage, name: "Boathouse", price: 6500, location: "Alappuzha, India", category: "Beach", houseType: "Traditional Boathouse", beds: 2, roomInventory: createRoomInventory(6500), description: "Experience slow living on a private boathouse surrounded by peaceful backwaters.\nWatch village life, birds and sunset views from the deck as you drift through the waterways.\nThe stay includes warm hospitality and an authentic Kerala experience." },
    { id: 6, image: cottageImage, name: "Cottage", price: 5000, location: "Manali, India", category: "Mountain", houseType: "Hill Cottage", beds: 3, roomInventory: createRoomInventory(5000), description: "A warm cottage retreat nestled among mountains and tall pine trees.\nEnjoy crisp mountain air, peaceful mornings and easy access to Manali's attractions.\nPerfect for families and friends who love cool weather and nature." },
    { id: 7, image: farmStyleImage, name: "Farmstay", price: 4000, location: "Coorg, India", category: "Farmstay", houseType: "Coffee Farmstay", beds: 2, roomInventory: createRoomInventory(4000), description: "Stay close to nature inside a peaceful coffee plantation in Coorg.\nThe property offers fresh air, plantation walks and beautiful views across the hills.\nGuests love the quiet location and relaxed countryside atmosphere." },
    { id: 8, image: iceHouseImage, name: "Ice House", price: 7500, location: "Manali, India", category: "Mountain", houseType: "Alpine House", beds: 3, roomInventory: createRoomInventory(7500), description: "Welcome to a cosy alpine home with warm interiors and snowy mountain scenery.\nEnjoy complete privacy, beautiful views and easy access to local cafés and trails.\nIt is ideal for winter trips and peaceful family holidays." },
    { id: 9, image: lakeViewImage, name: "Lakeview", price: 6000, location: "Nainital, India", category: "Beach", houseType: "Lakeview House", beds: 2, roomInventory: createRoomInventory(6000), description: "Relax in a comfortable home overlooking a calm and scenic lake.\nYou can enjoy sunrise views, nearby walking paths and peaceful evenings.\nThe location is convenient for exploring Nainital and nearby viewpoints." },
    { id: 10, image: resortImage, name: "Resort", price: 12000, location: "Goa, India", category: "Beach", houseType: "Luxury Resort", beds: 5, roomInventory: createRoomInventory(12000), description: "Enjoy a spacious resort stay with tropical gardens and premium facilities.\nThe property combines comfort, privacy and easy access to the beach.\nIt is a great choice for group holidays and special celebrations." },
    { id: 11, image: rooftopImage, name: "Rooftop House", price: 7000, location: "Jaipur, India", category: "Apartment", houseType: "Rooftop Apartment", beds: 2, roomInventory: createRoomInventory(7000), description: "Stay in a bright rooftop home with open views across Jaipur.\nEnjoy a private terrace, comfortable interiors and convenient access to historic attractions.\nThe space is suited for couples, solo travellers and small families." },
    { id: 12, image: tinyHouseImage, name: "Tiny House", price: 3500, location: "Kerala, India", category: "Cottage", houseType: "Tiny House", beds: 1, roomInventory: createRoomInventory(3500), description: "A charming tiny home designed for a simple and peaceful stay.\nSurrounded by greenery, it offers privacy and a refreshing break from busy city life.\nPerfect for solo travellers or couples seeking a minimal nature retreat." },
    { id: 13, image: treeHouseImage, name: "Treehouse", price: 8000, location: "Wayanad, India", category: "Cottage", houseType: "Forest Treehouse", beds: 2, roomInventory: createRoomInventory(8000), description: "Welcome to a secluded treehouse high among lush forest greenery.\nEnjoy birdsong, cool air and sweeping views across the plantation landscape.\nThe peaceful setting makes it perfect for a memorable romantic escape." }
    ];