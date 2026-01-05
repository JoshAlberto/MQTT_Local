// publish_from_excel.js
import fs from "fs";
import mqtt from "mqtt";
import xlsx from "xlsx";

const EXCEL_PATH = "./parking_config.xlsx";
const MQTT_URL = "mqtt://host.docker.internal:1883";
const TOPIC_TEMPLATE = "parking/{parking_id}/spots/{spot_id}/state";

function mustGet(value, name) {
  if (value === undefined || value === null || value === "") {
    throw new Error(`Missing required field: ${name}`);
  }
  return value;
}

function toBool(v) {
  // Esperamos "true"/"false" en minúsculas (como has dicho que lo dejarás)
  if (typeof v === "boolean") return v;
  if (typeof v === "string") {
    const s = v.trim().toLowerCase();
    if (s === "true") return true;
    if (s === "false") return false;
  }
  throw new Error(`Invalid boolean value: ${v} (use "true" or "false")`);
}

if (!fs.existsSync(EXCEL_PATH)) {
  console.error(`Excel not found at ${EXCEL_PATH}`);
  process.exit(1);
}

const wb = xlsx.readFile(EXCEL_PATH);
const sheetName = "Initial_State";
const ws = wb.Sheets[sheetName];

if (!ws) {
  console.error(`Sheet "${sheetName}" not found in ${EXCEL_PATH}`);
  console.error(`Available sheets: ${wb.SheetNames.join(", ")}`);
  process.exit(1);
}

const rows = xlsx.utils.sheet_to_json(ws, { defval: "" });

if (rows.length === 0) {
  console.error(`No rows found in "${sheetName}"`);
  process.exit(1);
}

const client = mqtt.connect(MQTT_URL, { clean: true });

client.on("connect", async () => {
  console.log("Connected to MQTT:", MQTT_URL);

  let ok = 0;
  for (const r of rows) {
    const parking_id = mustGet(r.parking_id, "parking_id");
    const spot_id = mustGet(r.spot_id, "spot_id");
    const occupied = toBool(mustGet(r.occupied, "occupied"));
    const device_id = r.device_id || "seed";
    const ts = r.ts || new Date().toISOString();

    const topic = TOPIC_TEMPLATE.replace("{parking_id}", parking_id).replace(
      "{spot_id}",
      spot_id
    );

    const payload = JSON.stringify({ occupied, ts, deviceId: device_id });

    await new Promise((resolve, reject) => {
      client.publish(topic, payload, { qos: 1, retain: true }, (err) => {
        if (err) return reject(err);
        console.log("Published retained:", topic, payload);
        ok += 1;
        resolve();
      });
    });
  }

  console.log(`Done. Published ${ok} retained messages.`);
  client.end(true);
});

client.on("error", (err) => {
  console.error("MQTT error:", err.message);
  process.exit(1);
});
