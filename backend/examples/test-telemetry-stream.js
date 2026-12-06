const {
    telemetry$,
    publishTelemetry
} = require("../src/compiler/telemetry.stream");

// Subscribe to telemetry stream
telemetry$.subscribe((data) => {
    console.log("Received Telemetry:", data);
});

// Send sample sensor data
publishTelemetry({
    deviceId: "sensor-101",
    temperature: 85,
    humidity: 60,
    timestamp: new Date()
});

publishTelemetry({
    deviceId: "sensor-102",
    temperature: 72,
    humidity: 55,
    timestamp: new Date()
});
