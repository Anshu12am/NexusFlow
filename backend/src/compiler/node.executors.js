const { filter, map, scan } = require("rxjs/operators");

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
                }

                return data;
            })
        );
    }

    throw new Error(
        `Unsupported action: ${config.action}`
    );
};

module.exports = {
    executeDataSource,
    executeMathOperation,
    executeActionTrigger
};
