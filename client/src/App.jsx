import { useEffect, useState } from "react";

function App() {

    const [events, setEvents] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [form, setForm] = useState({
        name: "",
        category: "Music",
        location: "",
        date: "",
        description: ""
    });

    // Get events from backend
    async function getEvents() {
        try {
            const response = await fetch("/api/events");

            if (!response.ok) {
                throw new Error("Unable to load events");
            }

            const data = await response.json();

            setEvents(data);
            setError("");

        } catch (err) {
            setError("Could not connect to the server.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        getEvents();
    }, []);

    // Add a new event
    async function addEvent(e) {

        e.preventDefault();

        try {
            const response = await fetch("/api/events", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(form)
            });

            if (!response.ok) {
                throw new Error("Could not add event");
            }

            const newEvent = await response.json();

            setEvents(previous => [...previous, newEvent]);

            setForm({
                name: "",
                category: "Music",
                location: "",
                date: "",
                description: ""
            });

            setShowForm(false);
            setMessage("Event added successfully!");
            setError("");

        } catch (err) {
            setError("Please check your event details and try again.");
        }
    }

    // Register for event
    async function registerEvent(id) {

        try {
            const response = await fetch(
                `/api/events/${id}/register`,
                {
                    method: "POST"
                }
            );

            if (!response.ok) {
                throw new Error("Registration failed");
            }

            const updatedEvent = await response.json();

            setEvents(previous =>
                previous.map(event =>
                    event.id === id ? updatedEvent : event
                )
            );

            setMessage("You have registered successfully!");

        } catch (err) {
            setError("Could not register for this event.");
        }
    }

    // Delete event
    async function deleteEvent(id) {

        try {
            const response = await fetch(
                `/api/events/${id}`,
                {
                    method: "DELETE"
                }
            );

            if (!response.ok) {
                throw new Error("Delete failed");
            }

            setEvents(previous =>
                previous.filter(event => event.id !== id)
            );

            setMessage("Event deleted successfully!");

        } catch (err) {
            setError("Could not delete event.");
        }
    }

    // Search and filter events
    const filteredEvents = events.filter(event => {

        const matchesSearch =
            event.name.toLowerCase().includes(search.toLowerCase()) ||
            event.location.toLowerCase().includes(search.toLowerCase());

        const matchesCategory =
            category === "All" || event.category === category;

        return matchesSearch && matchesCategory;
    });

    // Format date
    function formatDate(date) {
        return new Date(date + "T00:00:00").toLocaleDateString(
            "en-GB",
            {
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );
    }

    return (

        <div className="app">

            {/* Navigation */}

            <nav className="navbar">

                <div className="logo">
                    <span>✦</span> EventEase
                </div>

                <div className="nav-links">
                    <a href="#home">Home</a>
                    <a href="#events">Explore Events</a>

                    <button
                        onClick={() => setShowForm(!showForm)}
                    >
                        + Create Event
                    </button>
                </div>

            </nav>

            {/* Hero section */}

            <section className="hero" id="home">

                <div className="hero-content">

                    <span className="hero-label">
                        DISCOVER • CONNECT • EXPERIENCE
                    </span>

                    <h1>
                        Find Events.
                        <br />
                        Make Memories.
                    </h1>

                    <p>
                        Discover exciting local events and connect
                        with people who share your interests.
                    </p>

                    <a href="#events" className="hero-button">
                        Explore Events →
                    </a>

                </div>

            </section>

            {/* Main section */}

            <main className="main-content" id="events">

                <div className="section-heading">

                    <div>
                        <span className="small-heading">
                            WHAT'S HAPPENING
                        </span>

                        <h2>Explore Events</h2>

                        <p>
                            Find something exciting to do.
                        </p>
                    </div>

                    <div className="event-count">
                        {events.length} Events Available
                    </div>

                </div>

                {/* Messages */}

                {error && (
                    <div className="message error">
                        {error}
                        <button onClick={getEvents}>Retry</button>
                    </div>
                )}

                {message && (
                    <div className="message success">
                        {message}
                        <button onClick={() => setMessage("")}>
                            ✕
                        </button>
                    </div>
                )}

                {/* Search */}

                <div className="search-section">

                    <input
                        type="text"
                        placeholder=" Search events or locations..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />

                    <button
                        onClick={() => setShowForm(!showForm)}
                    >
                        + Create Event
                    </button>

                </div>

                {/* Add event form */}

                {showForm && (

                    <section className="form-card">

                        <h2>Create a New Event</h2>

                        <form onSubmit={addEvent}>

                            <label>Event Name</label>

                            <input
                                type="text"
                                placeholder="Enter event name"
                                value={form.name}
                                onChange={e =>
                                    setForm({
                                        ...form,
                                        name: e.target.value
                                    })
                                }
                                required
                            />

                            <label>Category</label>

                            <select
                                value={form.category}
                                onChange={e =>
                                    setForm({
                                        ...form,
                                        category: e.target.value
                                    })
                                }
                            >
                                <option>Music</option>
                                <option>Sports</option>
                                <option>Workshop</option>
                                <option>Community</option>
                                <option>Education</option>
                            </select>

                            <label>Location</label>

                            <input
                                type="text"
                                placeholder="Enter location"
                                value={form.location}
                                onChange={e =>
                                    setForm({
                                        ...form,
                                        location: e.target.value
                                    })
                                }
                                required
                            />

                            <label>Event Date</label>

                            <input
                                type="date"
                                min={new Date().toLocaleDateString("en-CA")}
                                value={form.date}
                                onChange={e =>
                                    setForm({
                                        ...form,
                                        date: e.target.value
                                    })
                                }
                                required
                            />

                            <label>Description</label>

                            <textarea
                                placeholder="Describe your event"
                                value={form.description}
                                onChange={e =>
                                    setForm({
                                        ...form,
                                        description: e.target.value
                                    })
                                }
                                required
                            />

                            <div className="form-buttons">

                                <button type="submit">
                                    Save Event
                                </button>

                                <button
                                    type="button"
                                    className="cancel"
                                    onClick={() => setShowForm(false)}
                                >
                                    Cancel
                                </button>

                            </div>

                        </form>

                    </section>

                )}

                {/* Category filters */}

                <div className="categories">

                    {[
                        "All",
                        "Music",
                        "Sports",
                        "Workshop",
                        "Community",
                        "Education"
                    ].map(cat => (

                        <button
                            key={cat}
                            className={category === cat ? "active" : ""}
                            onClick={() => setCategory(cat)}
                        >
                            {cat}
                        </button>

                    ))}

                </div>

                {/* Events list */}

                {loading ? (

                    <p className="empty">Loading events...</p>

                ) : (

                    <div className="event-grid">

                        {filteredEvents.map(event => (

                            <article className="event-card" key={event.id}>

                                <div className={`event-image ${event.category.toLowerCase()}`}>
                                    {event.category === "Music" && "🎵"}
                                    {event.category === "Sports" && "⚽"}
                                    {event.category === "Workshop" && "🎨"}
                                    {event.category === "Community" && "🤝"}
                                    {event.category === "Education" && "📚"}
                                </div>

                                <div className="event-details">

                                    <span className="category-tag">
                                        {event.category}
                                    </span>

                                    <h3>{event.name}</h3>

                                    <p className="description">
                                        {event.description}
                                    </p>

                                    <div className="event-info">
                                        <span>
                                             {formatDate(event.date)}
                                        </span>

                                        <span>
                                             {event.location}
                                        </span>
                                    </div>

                                    <div className="event-footer">

                                        <span>
                                             {event.registrations} registered
                                        </span>

                                        <button
                                            onClick={() => registerEvent(event.id)}
                                        >
                                            Register
                                        </button>

                                    </div>

                                    <button
                                        className="delete-event"
                                        onClick={() => deleteEvent(event.id)}
                                    >
                                        Delete event
                                    </button>

                                </div>

                            </article>

                        ))}

                    </div>

                )}

                {!loading && filteredEvents.length === 0 && (
                    <div className="empty">
                        <h3>No events found</h3>
                        <p>Try another search or category.</p>
                    </div>
                )}

            </main>

            {/* Footer */}

            <footer>
                <h2>EventEase</h2>
                <p>Discover events. Connect with people. Make memories.</p>
                <p>Copyright! 2026 EventEase</p>
            </footer>

        </div>
    );
}

export default App;