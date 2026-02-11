const express = require("express");
const mqtt = require("mqtt");

const app = express();
app.use(express.json());

// ===== MQTT CONFIG (HiveMQ Cloud) =====
const MQTT_URL = "mqtts://ISI_URL_HIVEMQ:8883";
const MQTT_OPTIONS = {
  username: "ISI_USERNAME_HIVEMQ",
  password: "ISI_PASSWORD_HIVEMQ",
};

// ===== DATA OEE =====
let oeeData = {
  machine: "MC01",
  status: 0,
  good: 0,
  reject: 0,
  cycle: 0,
};

// ===== CONNECT MQTT =====
const client = mqtt.connect(MQTT_URL, MQTT_OPTIONS);

client.on("connect", () => {
  console.log("✅ MQTT Connected");
  client.subscribe("oee/+/telemetry");
});

client.on("message", (topic, message) => {
  try {
    const data = JSON.parse(message.toString());
    oeeData = { ...oeeData, ...data };
    console.log("📩 MQTT Data:", oeeData);
  } catch (err) {
    console.error("❌ JSON Error");
  }
});

// ===== API =====
app.get("/", (req, res) => {
  res.send("OEE Backend Running");
});

app.get("/api/oee", (req, res) => {
  res.json(oeeData);
});

// ===== SERVER =====
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("🚀 Server running on port", PORT);
});
