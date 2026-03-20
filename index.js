// index.js
const express = require("express");
const bodyParser = require("body-parser");

const app = express();
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

// ✅ FIXED PORT
const PORT = process.env.PORT || 3000;

// Fake database (for now)
let users = [];

// USSD API endpoint
app.post("/api/ussd", (req, res) => {
    const { phoneNumber, text } = req.body;

    let response = "";

    if (text === "") {
        response = `CON Welcome
1. Register
2. View Profile`;
    }

    else if (text === "1") {
        response = "CON Enter Full Name:";
    }

    else if (text.startsWith("1*")) {
        const data = text.split("*");

        if (data.length === 2) {
            response = "CON Create PIN (4 digits):";
        }

        else if (data.length === 3) {
            const name = data[1];
            const pin = data[2];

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

    else if (text === "2") {
        response = "CON Enter PIN:";
    }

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