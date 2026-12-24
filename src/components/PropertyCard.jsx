import { Link } from "react-router-dom";
import { useState } from "react";

function PropertyCard(props) {
    const [isFavourite, setIsFavourite] = useState(
        () => localStorage.getItem(`favourite-${props.id}`) === "true",
    );

    const handleSetFavourite = () => {
        setIsFavourite((current) => {
            const nextValue = !current;
            localStorage.setItem(`favourite-${props.id}`, String(nextValue));
            return nextValue;
        });
    };

    return (
        <article className="property-card">
            <Link to={`/property/${props.id}`} className="property-card-link">
                <div className="property-image">
                    <img src={props.image} alt={props.name} loading="lazy" />
                    <span className="guest-favourite">Guest favourite</span>
                </div>
                <div className="property-card-info">
                    <div className="property-card-heading">
                        <h3>{props.name}</h3>
                        <span className="property-rating-small">★ 4.9</span>
                    </div>
                    <p className="property-location">{props.location}</p>
                    <p className="property-price">
                        <strong>₹{Number(props.price).toLocaleString("en-IN")}</strong> <span>night</span>
                    </p>
                </div>
            </Link>
            <button
                className={`favourite-button${isFavourite ? " is-favourite" : ""}`}
                type="button"
                aria-label={isFavourite ? `Remove ${props.name} from favourites` : `Add ${props.name} to favourites`}
                aria-pressed={isFavourite}
                title={isFavourite ? "Remove from favourites" : "Add to favourites"}
                onClick={handleSetFavourite}
            >
                {isFavourite ? "♥" : "♡"}
            </button>
        </article>
    );
}

export default PropertyCard;