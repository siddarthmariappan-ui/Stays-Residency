import { useEffect, useState } from "react";
import Navbar from "../components/navbar.jsx";
import SearchBar from "../components/SearchBar.jsx";
import PropertyCard from "../components/PropertyCard.jsx";
import { properties } from "../data/properties.js";
import "../App.css";

function Home() {
    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");

    useEffect(() => {
        console.log("You are searching for: " + search);
    }, [search]);

    const categories = [
        "All",
        "Beach",
        "Mountain",
        "Villa",
        "Apartment",
        "Farmstay",
        "Cottage"
    ];

    const filteredProperties = properties.filter((property) => {
        const searchText = search.toLowerCase();
        const matchesSearch =
            property.name.toLowerCase().includes(searchText) ||
            property.location.toLowerCase().includes(searchText);
        const matchesCategory =
            selectedCategory === "All" ||
            property.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    return (
        <div className="home-page">
            <Navbar />
            <main>
                <section className="hero-section">
                    <div className="hero-copy">
                        <span className="eyebrow">FIND YOUR PLACE</span>
                        <h1>Find a stay that <span>feels like yours</span></h1>
                        <p>Thoughtfully selected homes, beautiful destinations, and memorable experiences across India.</p>
                    </div>
                    <SearchBar search={search} setSearch={setSearch} />
                </section>

                <section className="discovery-section" id="stays">
                    <div className="section-heading">
                        <div>
                            <h2>Explore stays</h2>
                        </div>
                        <span className="results-count">{filteredProperties.length} stays to explore</span>
                    </div>

                    <div className="category-list" aria-label="Filter properties by category">
                        {categories.map((category) => (
                            <button
                                key={category}
                                type="button"
                                className={`category-button${selectedCategory === category ? " active" : ""}`}
                                onClick={() => setSelectedCategory(category)}
                                aria-pressed={selectedCategory === category}
                            >
                                {category}
                            </button>
                        ))}
                    </div>

                    {filteredProperties.length > 0 ? (
                        <div className="property-list">
                            {filteredProperties.map((property) => (
                                <PropertyCard
                                    key={property.id}
                                    id={property.id}
                                    image={property.image}
                                    name={property.name}
                                    price={property.price}
                                    location={property.location}
                                    category={property.category}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <span aria-hidden="true">⌕</span>
                            <h3>No stays found</h3>
                            <p>Try another destination or choose a different category.</p>
                            <button type="button" onClick={() => { setSearch(""); setSelectedCategory("All"); }}>
                                Clear filters
                            </button>
                        </div>
                    )}
                </section>
            </main>

            <footer className="site-footer" id="about">
                <div className="footer-main">
                    <div className="footer-brand-column">
                        <span className="footer-brand">STAYS</span>
                        <p>Discover thoughtful stays, beautiful destinations, and memorable experiences around the world.</p>
                        <p className="footer-note">Your next getaway begins with a place that feels right.</p>
                    </div>
                    <div className="footer-about">
                        <strong>About STAYS</strong>
                        <a href="#about">How it works</a>
                        <a href="#about">Our story</a>
                        <a href="#about">Newsroom</a>
                        <a href="#about">Careers</a>
                    </div>
                    <div className="footer-links">
                        <strong>Explore</strong>
                        <a href="#stays">Explore stays</a>
                        <a href="#stays">Beach houses</a>
                        <a href="#stays">Mountain stays</a>
                        <a href="#stays">Villas</a>
                    </div>
                    <div className="footer-links" id="contact">
                        <strong>Guest support</strong>
                        <a href="#about">Help Centre</a>
                        <a href="#about">Safety information</a>
                        <a href="#about">Cancellation options</a>
                        <a href="#about">Contact us</a>
                    </div>
                </div>
                <div className="footer-bottom">
                    <span>© 2026 STAYS. All rights reserved.</span>
                    <span>Made for memorable stays.</span>
                </div>
            </footer>
        </div>
    );
}

export default Home;