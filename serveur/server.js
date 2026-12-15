// Serveur de paiement (Node + Express + Stripe) — MODE TEST
// La clé secrète est lue dans le fichier .env : elle ne doit jamais aller dans l'application.
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

const app = express();
app.use(cors());
app.use(express.json());

// Test rapide : ouvre http://TON_IP:3000 dans le navigateur du téléphone
app.get("/", (req, res) => {
  res.send("Serveur de paiement OK");
});

app.post("/create-payment-intent", async (req, res) => {
  try {
    // L'application envoie le total en euros ; Stripe veut des centimes.
    const amount = Math.round(Number(req.body.amount) * 100);

    // Stripe refuse les montants inférieurs à 0,50 EUR.
    if (!Number.isFinite(amount) || amount < 50) {
      return res
        .status(400)
        .json({ error: "Montant invalide (minimum 0,50 EUR)." });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: "eur",
      automatic_payment_methods: { enabled: true },
    });

    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// "0.0.0.0" : le téléphone du réseau Wi-Fi peut joindre le serveur
app.listen(3000, "0.0.0.0", () => {
  console.log("Serveur de paiement démarré sur le port 3000");
});
