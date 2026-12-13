const { filter, map, scan } = require("rxjs/operators");
const { sendWebhook, sendMockSms } = require("../services/webhook.service");

// Execute DataSource Node
const executeDataSource = (telemetry$, config) => {
    if (!config.deviceId || !config.metric) {
        throw new Error("DataSource requires deviceId and metric");
    }

    return telemetry$.pipe(
        filter((data) =>
            data.deviceId === config.deviceId &&
            typeof data[config.metric] === "number"
        ),
        map((data) => ({
            deviceId: data.deviceId,
            value: data[config.metric],
            timestamp: data.timestamp
        }))
    );
};

// Execute MathOperation Node
const executeMathOperation = (source$, config) => {

    if (config.operation === "movingAverage") {

        const windowSize = config.windowSize ?? 5;

        if (!Number.isInteger(windowSize) || windowSize <= 0) {
            throw new Error("windowSize must be a positive integer");
        }

        return source$.pipe(
            scan((state, data) => {

                const values = [
                    ...state.values,
                    data.value
                ].slice(-windowSize);

                const average =
                    values.reduce((sum, value) => sum + value, 0) /
                    values.length;

                return {
                    values,
                    result: {
                        deviceId: data.deviceId,
                        value: average,
                        timestamp: data.timestamp
                    }
                };

            }, { values: [], result: null }),

            map((state) => state.result)
        );
    }

    throw new Error(
        `Unsupported math operation: ${config.operation}`
    );
};

// Execute ActionTrigger Node
const executeActionTrigger = (source$, config) => {

    if (config.action === "logAlert") {

        return source$.pipe(
            map((data) => {

                if (data.triggered === true) {

                    console.log("ALERT TRIGGERED!", {
                        deviceId: data.deviceId,
                        temperature: data.value,
                        threshold: data.threshold
                    });

                    const alertPayload = {
    type: "TEMPERATURE_ALERT",
    deviceId: data.deviceId,
    temperature: data.value,
    threshold: data.threshold,

    alertType: config.alertType || "TEMPERATURE_ALERT",

    recipient: config.recipient || "mock-user",

    message: config.message ||
        `High temperature detected on ${data.deviceId}!`,

    timestamp: data.timestamp || new Date().toISOString()
};

                    // Execute external webhook if URL is configured
                    if (config.webhookUrl) {
                        sendWebhook(config.webhookUrl, alertPayload)
                            .then((result) => {
                                console.log("Webhook Successful:", result);
                            })
                            .catch((error) => {
                                console.error("Webhook Failed:", error.message);
                            });
                    }

                    // Execute mock SMS if enabled
                    if (config.sendSms === true) {
                        sendMockSms(alertPayload)
                            .then((result) => {
                                console.log("SMS Result:", result);
                            })
                            .catch((error) => {
                                console.error("SMS Failed:", error.message);
                            });
                    }
                }

                return data;
            })
        );
    }

    throw new Error(`Unsupported action: ${config.action}`);
};

module.exports = {
    executeDataSource,
    executeMathOperation,
    executeActionTrigger
};
