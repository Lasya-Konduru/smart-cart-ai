const path = require("path");
const crypto = require("crypto");
const express = require("express");
const Razorpay = require("razorpay");
require("dotenv").config();

const products = require("./products.json");

const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;

if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
    console.warn("⚠️  RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET missing in .env");
}

const razorpay = new Razorpay({
    key_id: RAZORPAY_KEY_ID || "missing",
    key_secret: RAZORPAY_KEY_SECRET || "missing"
});

const app = express();
app.use(express.json());

// Only public/ is served, so server.js and .env stay private.
app.use(express.static(path.join(__dirname, "public")));

// The server owns the prices. The browser only says WHAT it wants.
const priceByName = new Map(products.map(p => [p.name, p.price]));

function calculateTotal(items) {
    if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
        return null;
    }

    let total = 0;

    for (const item of items) {
        const price = priceByName.get(item && item.name);
        const quantity = Number(item && item.quantity);

        if (price === undefined || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
            return null;
        }

        total += price * quantity;
    }

    return total;
}

app.post("/create-order", async (req, res) => {
    try {
        const total = calculateTotal(req.body.items);

        if (total === null) {
            return res.status(400).json({ error: "Invalid cart" });
        }

        const order = await razorpay.orders.create({
            amount: total * 100,
            currency: "INR",
            receipt: "smartcart_" + Date.now()
        });

        res.json({ ...order, keyId: RAZORPAY_KEY_ID });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Unable to create Razorpay order" });
    }
});

// Confirms the payment really came from Razorpay.
app.post("/verify-payment", (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};

    if (![razorpay_order_id, razorpay_payment_id, razorpay_signature].every(v => typeof v === "string" && v)) {
        return res.status(400).json({ verified: false, error: "Missing payment details" });
    }

    const expected = crypto
        .createHmac("sha256", RAZORPAY_KEY_SECRET || "")
        .update(razorpay_order_id + "|" + razorpay_payment_id)
        .digest("hex");

    const a = Buffer.from(expected);
    const b = Buffer.from(razorpay_signature);
    const verified = a.length === b.length && crypto.timingSafeEqual(a, b);

    if (!verified) {
        return res.status(400).json({ verified: false, error: "Signature mismatch" });
    }

    res.json({ verified: true });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Smart Cart AI running on http://localhost:${PORT}`);
});