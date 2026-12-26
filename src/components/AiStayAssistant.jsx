import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { properties } from "../data/properties";
import {
    calculateRoomPricing,
    getRoomRecommendation,
    ROOM_TYPES,
} from "../utils/roomAllocation";

const quickPrompts = [
    "A beach stay for 4 people for 3 nights",
    "Family trip for 6 people, 2 nights",
    "Something peaceful under ₹6000",
];

const categoryAliases = {
    beach: ["Beach", "boat", "lake"],
    mountain: ["Mountain"],
    villa: ["Villa"],
    apartment: ["Apartment"],
    farmstay: ["Farmstay"],
    cottage: ["Cottage", "peaceful", "quiet", "nature", "calm"],
};

const numberWords = {
    one: 1,
    two: 2,
    three: 3,
    four: 4,
    five: 5,
    six: 6,
    seven: 7,
    eight: 8,
    nine: 9,
    ten: 10,
};

function parseCount(message, patterns) {
    for (const pattern of patterns) {
        const match = message.match(pattern);
        if (!match) continue;
        const value = match[1].toLowerCase();
        if (numberWords[value]) return numberWords[value];
        const number = Number.parseInt(value.replace(/,/g, ""), 10);
        if (Number.isFinite(number)) return number;
    }
    return 0;
}

function readMessage(message) {
    const lower = message.toLowerCase();
    const people = parseCount(lower, [
        /\b(one|two|three|four|five|six|seven|eight|nine|ten|\d+)\s*(?:people|persons|guests|adults|travellers|members)\b/,
        /\b(?:for|with)\s+(one|two|three|four|five|six|seven|eight|nine|ten|\d+)\b/,
    ]);
    const nights = parseCount(lower, [
        /\b(one|two|three|four|five|six|seven|eight|nine|ten|\d+)\s*(?:night|nights|days)\b/,
        /\b(?:stay|trip)\s+(?:of\s+)?(one|two|three|four|five|six|seven|eight|nine|ten|\d+)\s*(?:day|days)\b/,
    ]);
    const budgetMatch = lower.match(/(?:under|below|budget(?: of)?|upto|up to)\s*(?:₹|rs\.?\s*)?(\d[\d,]*)/);

    const category = Object.entries(categoryAliases).find(([, aliases]) =>
        aliases.some((alias) => lower.includes(alias.toLowerCase())),
    )?.[0] || "";

    const location = properties.find((property) =>
        lower.includes(property.location.split(",")[0].toLowerCase()),
    )?.location || "";

    return {
        people,
        nights,
        standaloneCount: parseCount(lower, [
            /^\s*(one|two|three|four|five|six|seven|eight|nine|ten|\d+)\s*$/,
        ]),
        budget: budgetMatch ? Number.parseInt(budgetMatch[1].replace(/,/g, ""), 10) : 0,
        category,
        location,
        roomChoice: getRoomChoice(lower),
        suggestOtherPlaces: /\b(other|different|alternative)\s+(places|stay|stays|houses|properties|options)\b/.test(lower) ||
            /\bsuggest\s+(me\s+)?(some\s+)?(other|different|alternative)\b/.test(lower),
    };
}

function formatRoomList(rooms) {
    return ["large", "medium", "small"]
        .filter((type) => rooms[type] > 0)
        .map((type) => `${rooms[type]} × ${ROOM_TYPES[type].label}`)
        .join(", ");
}

function getRoomChoice(message) {
    const lower = message.toLowerCase();
    if (/(\b1\b|\bone\b)[^\w]*(large|spacious)/.test(lower) || /\blarge\b/.test(lower) && lower.includes("single")) {
        return "large";
    }
    if (/(\b2\b|\btwo\b)[^\w]*(medium)/.test(lower) || /\bmedium\b/.test(lower) && !/\bsmall\b/.test(lower)) {
        return "medium";
    }
    if (/(\b4\b|\bfour\b)[^\w]*(small)/.test(lower) || /\bsmall\b/.test(lower) && !/\bmedium\b/.test(lower)) {
        return "small";
    }
    if (lower === "large" || lower === "large room" || lower.includes("one large")) return "large";
    if (lower === "medium" || lower === "medium rooms" || lower.includes("two medium")) return "medium";
    if (lower === "small" || lower === "small rooms" || lower.includes("four small")) return "small";
    return "";
}

function getRequestedRoomCounts(people, roomChoice) {
    if (roomChoice === "large") return { large: 1, medium: 0, small: 0 };
    if (roomChoice === "medium") return { large: 0, medium: Math.ceil(people / 4), small: 0 };
    if (roomChoice === "small") return { large: 0, medium: 0, small: Math.ceil(people / 2) };
    return null;
}

function AiStayAssistant() {
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const [input, setInput] = useState("");
    const [context, setContext] = useState({
        people: 0,
        nights: 0,
        budget: 0,
        category: "",
        location: "",
        roomChoice: "",
        suggestedIds: [],
    });
    const [messages, setMessages] = useState([
        {
            role: "assistant",
            text: "Hi! Tell me how many people are travelling, how many nights, and any preferred place or vibe.",
        },
    ]);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        if (open) messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, open]);

    const recommend = (request) => {
        let standalonePeople = 0;
        let standaloneNights = 0;
        if (request.standaloneCount) {
            if (!context.people) standalonePeople = request.standaloneCount;
            else if (!context.nights) standaloneNights = request.standaloneCount;
        }

        const nextContext = {
            people: request.people || standalonePeople || context.people,
            nights: request.nights || standaloneNights || context.nights,
            budget: request.budget || context.budget,
            category: request.category || context.category,
            location: request.location || context.location,
            roomChoice: request.roomChoice || context.roomChoice,
            suggestedIds: context.suggestedIds || [],
        };
        setContext(nextContext);

        if (!nextContext.people) {
            return "How many people are travelling?";
        }
        if (!nextContext.nights) {
            return `Great — for ${nextContext.people} ${nextContext.people === 1 ? "person" : "people"}, how many nights are you planning to stay?`;
        }

        if (!nextContext.roomChoice) {
            const largeCount = 1;
            const mediumCount = Math.ceil(nextContext.people / 4);
            const smallCount = Math.ceil(nextContext.people / 2);
            return {
                text: `For ${nextContext.people} ${nextContext.people === 1 ? "guest" : "guests"}, which room setup would you prefer?`,
                choices: [
                    { value: "large", label: `${largeCount} Large Room` },
                    { value: "medium", label: `${mediumCount} Medium Rooms` },
                    { value: "small", label: `${smallCount} Small Rooms` },
                ],
            };
        }

        let suitable = properties.map((property) => {
            const inventory = {
                large: property.roomInventory.large,
                medium: property.roomInventory.medium,
                small: property.roomInventory.small,
            };
            const chosenRooms = getRequestedRoomCounts(nextContext.people, nextContext.roomChoice);
            const rooms = chosenRooms && ["large", "medium", "small"].every((type) =>
                chosenRooms[type] <= (inventory[type].available || 0),
            ) ? chosenRooms : getRoomRecommendation(nextContext.people, inventory);
            const roomCount = rooms.large + rooms.medium + rooms.small;
            return { property, rooms, roomCount };
        }).filter(({ roomCount }) => roomCount > 0);

        if (nextContext.category && !request.suggestOtherPlaces) {
            suitable = suitable.filter(({ property }) =>
                property.category.toLowerCase() === nextContext.category ||
                (nextContext.category === "beach" && property.category === "Beach"),
            );
        }
        if (nextContext.location && !request.suggestOtherPlaces) {
            suitable = suitable.filter(({ property }) =>
                property.location.toLowerCase().includes(nextContext.location.toLowerCase()),
            );
        }
        if (nextContext.budget && !request.suggestOtherPlaces) {
            suitable = suitable.filter(({ property, rooms }) =>
                calculateRoomPricing(property.price, rooms, nextContext.nights).nightlySubtotal <= nextContext.budget,
            );
        }

        suitable.sort((a, b) => {
            const aTotal = calculateRoomPricing(a.property.price, a.rooms, nextContext.nights).accommodationSubtotal;
            const bTotal = calculateRoomPricing(b.property.price, b.rooms, nextContext.nights).accommodationSubtotal;
            return a.roomCount - b.roomCount || aTotal - bTotal;
        });

        if (request.suggestOtherPlaces) {
            const alternatives = suitable.filter(({ property }) =>
                !nextContext.suggestedIds.includes(property.id),
            );
            if (alternatives.length) {
                const cards = alternatives.slice(0, 3);
                setContext({
                    ...nextContext,
                    suggestedIds: [...new Set([...nextContext.suggestedIds, ...cards.map(({ property }) => property.id)])],
                });
                return {
                    text: "Here are some other stays you may like:",
                    cards,
                    nights: nextContext.nights,
                    suggestOthers: true,
                };
            }
            if (nextContext.suggestedIds.length) {
                setContext({ ...nextContext, suggestedIds: [] });
            }
            const rotatedCards = suitable.slice(0, 3);
            setContext({
                ...nextContext,
                suggestedIds: rotatedCards.map(({ property }) => property.id),
            });
            return {
                text: "These are additional options with other locations:",
                cards: rotatedCards,
                nights: nextContext.nights,
                suggestOthers: true,
            };
        }

        if (!suitable.length) {
            return {
                text: "I couldn't find an exact match for those preferences. Try fewer people, fewer nights, another location, or a higher budget.",
                cards: [],
            };
        }

        const cards = suitable.slice(0, 3);
        setContext({
            ...nextContext,
            suggestedIds: cards.map(({ property }) => property.id),
        });
        return {
            text: `Based on ${nextContext.people} ${nextContext.people === 1 ? "guest" : "guests"} for ${nextContext.nights} ${nextContext.nights === 1 ? "night" : "nights"}, these stays fit best:`,
            cards,
            nights: nextContext.nights,
            suggestOthers: true,
        };
    };

    const sendMessage = (value) => {
        const text = value.trim();
        if (!text) return;

        const request = readMessage(text);
        const result = recommend(request);
        setMessages((current) => [
            ...current,
            { role: "user", text },
            typeof result === "string"
                ? { role: "assistant", text: result }
                : { role: "assistant", ...result },
        ]);
        setInput("");
    };

    return (
        <div className={`ai-assistant${open ? " is-open" : ""}`}>
            {open && (
                <section className="ai-assistant-panel" aria-label="STAYS AI assistant">
                    <header className="ai-assistant-header">
                        <div>
                            <span className="ai-assistant-avatar" aria-hidden="true">✦</span>
                            <div>
                                <strong>STAYS AI</strong>
                                <span><i /> Online</span>
                            </div>
                        </div>
                        <button type="button" aria-label="Close assistant" onClick={() => setOpen(false)}>×</button>
                    </header>

                    <div className="ai-assistant-messages" aria-live="polite">
                        {messages.map((message, index) => (
                            <div key={`${message.role}-${index}`} className={`ai-message ${message.role}`}>
                                {message.role === "assistant" && <span className="ai-message-avatar" aria-hidden="true">✦</span>}
                                <div className="ai-message-content">
                                    <p>{message.text}</p>
                                    {message.choices?.length > 0 && (
                                        <div className="ai-room-choices">
                                            {message.choices.map((choice) => (
                                                <button type="button" key={choice.value} onClick={() => sendMessage(choice.label)}>
                                                    {choice.label}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                    {message.cards?.map(({ property, rooms }) => {
                                        const pricing = calculateRoomPricing(property.price, rooms, message.nights || context.nights);
                                        return (
                                            <article className="ai-recommendation" key={property.id}>
                                                <img src={property.image} alt="" />
                                                <div>
                                                    <strong>{property.name}</strong>
                                                    <span>{property.location}</span>
                                                    <small>{formatRoomList(rooms)}</small>
                                                    <b>₹{pricing.accommodationSubtotal.toLocaleString("en-IN")} total</b>
                                                </div>
                                                <button type="button" onClick={() => navigate(`/property/${property.id}?guests=${context.people}&nights=${context.nights}&rooms=${encodeURIComponent(JSON.stringify(rooms))}`)}>
                                                    View
                                                </button>
                                            </article>
                                        );
                                    })}
                                    {message.suggestOthers && (
                                        <button
                                            type="button"
                                            className="ai-suggest-more"
                                            onClick={() => sendMessage("Suggest me some other places")}
                                        >
                                            Suggest me some other places
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                        {messages.length === 1 && (
                            <div className="ai-quick-prompts" aria-label="Suggested prompts">
                                {quickPrompts.map((prompt) => (
                                    <button type="button" key={prompt} onClick={() => sendMessage(prompt)}>{prompt}</button>
                                ))}
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <form className="ai-assistant-input" onSubmit={(event) => { event.preventDefault(); sendMessage(input); }}>
                        <input
                            value={input}
                            onChange={(event) => setInput(event.target.value)}
                            placeholder="Describe your ideal stay..."
                            aria-label="Message STAYS AI"
                        />
                        <button type="submit" aria-label="Send message" disabled={!input.trim()}>
                            <span aria-hidden="true">➤</span>
                        </button>
                    </form>
                </section>
            )}

            {!open && (
                <button className="ai-assistant-launcher" type="button" aria-label="Open STAYS AI assistant" onClick={() => setOpen(true)}>
                    <span aria-hidden="true">✦</span>
                    <b>Ask STAYS AI</b>
                </button>
            )}
        </div>
    );
}

export default AiStayAssistant;
