const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

const FILE = path.join(__dirname, "events.json");

// Read events
function getEvents() {
    return JSON.parse(fs.readFileSync(FILE, "utf8"));
}

// Save events
function saveEvents(events) {
    fs.writeFileSync(FILE, JSON.stringify(events, null, 2));
}

// GET - Display all events
app.get("/api/events", (req, res) => {
    res.json(getEvents());
});

// POST - Add a new event
app.post("/api/events", (req, res) => {
    const {
        name,
        category,
        location,
        date,
        description
    } = req.body;

    if (
        !name?.trim() ||
        !category ||
        !location?.trim() ||
        !date ||
        !description?.trim() ||
        Number.isNaN(Date.parse(date))
    ) {
        return res.status(400).json({
            message: "Please complete all event fields correctly."
        });
    }

    const events = getEvents();

    const newEvent = {
        id: Date.now().toString(),
        name: name.trim(),
        category,
        location: location.trim(),
        date,
        description: description.trim(),
        registrations: 0
    };

    events.push(newEvent);
    saveEvents(events);

    res.status(201).json(newEvent);
});

// POST - Register for an event
app.post("/api/events/:id/register", (req, res) => {
    const events = getEvents();

    const event = events.find(
        item => item.id === req.params.id
    );

    if (!event) {
        return res.status(404).json({
            message: "Event not found."
        });
    }

    event.registrations += 1;

    saveEvents(events);

    res.json(event);
});

// DELETE - Remove an event
app.delete("/api/events/:id", (req, res) => {
    const events = getEvents();

    const updatedEvents = events.filter(
        event => event.id !== req.params.id
    );

    if (updatedEvents.length === events.length) {
        return res.status(404).json({
            message: "Event not found."
        });
    }

    saveEvents(updatedEvents);

    res.json({
        message: "Event deleted successfully."
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`EventEase server running at http://localhost:${PORT}`);
});