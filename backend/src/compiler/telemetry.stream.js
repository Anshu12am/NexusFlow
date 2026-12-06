
const { Subject } = require("rxjs");

// Create a shared telemetry stream
const telemetrySubject = new Subject();

// Observable that other modules can subscribe to
const telemetry$ = telemetrySubject.asObservable();

// Function to send telemetry data into the stream
const publishTelemetry = (data) => {
    telemetrySubject.next(data);
};

module.exports = {
    telemetry$,
    publishTelemetry
};
