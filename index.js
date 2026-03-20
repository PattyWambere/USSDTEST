// index.js
const express = require("express");
const bodyParser = require("body-parser");

const app = express();
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

const PORT = 3000;

// Fake database (for now)
let users = [];

// USSD API endpoint
app.post("/api/ussd", (req, res) => {
    const { sessionId, phoneNumber, text } = req.body;

    let response = "";

    // MAIN MENU
    if (text === "") {
        response = `CON Welcome
1. Register
2. View Profile`;
    }

    // REGISTER → ENTER NAME
    else if (text === "1") {
        response = "CON Enter Full Name:";
    }

    // REGISTER FLOW
    else if (text.startsWith("1*")) {
        const data = text.split("*");

        // 1*Name → ask PIN
        if (data.length === 2) {
            response = "CON Create PIN (4 digits):";
        }

        // 1*Name*PIN → save user
        else if (data.length === 3) {
            const name = data[1];
            const pin = data[2];

            // Save user
            const existingUser = users.find(u => u.phone === phoneNumber);

            if (existingUser) {
                existingUser.name = name;
                existingUser.pin = pin;
            } else {
                users.push({ phone: phoneNumber, name, pin });
            }

            response = "END Registration successful ✅";
        }
    }

    // VIEW PROFILE → ASK PIN
    else if (text === "2") {
        response = "CON Enter PIN:";
    }

    // VIEW PROFILE → VALIDATE
    else if (text.startsWith("2*")) {
        const pin = text.split("*")[1];

        const user = users.find(
            u => u.phone === phoneNumber && u.pin === pin
        );

        if (user) {
            response = `END Name: ${user.name}
Phone: ${user.phone}`;
        } else {
            response = "END Invalid PIN ❌";
        }
    }

    res.set("Content-Type", "text/plain");
    res.send(response);
});

// Start server
app.listen(PORT, () => {
    console.log(`USSD API running on port ${PORT}`);
});