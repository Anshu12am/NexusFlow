
const { filter, map, tap } = require("rxjs/operators");

module.exports.createRuntime = (executionPlan) => {

    let values = [];

    const operators = [];

    for (const step of executionPlan) {

        const config = step.config;

        // DataSource Node
        if (step.nodeType === "dataSource") {

            operators.push(
                filter((data) => data.deviceId === config.deviceId),

                map((data) => {
                    return {
                        deviceId: data.deviceId,
                        value: data[config.metric],
                        timestamp: data.timestamp
                    };
                }),

                filter((data) => typeof data.value === "number")
            );
        }

        // MathOperation Node
        else if (step.nodeType === "mathOperation") {

            if (config.operation === "movingAverage") {

                const windowSize = config.windowSize || 5;

                operators.push(
                    map((data) => {

                        values.push(data.value);

                        if (values.length > windowSize) {
                            values.shift();
                        }

                        let total = 0;

                        for (let i = 0; i < values.length; i++) {
                            total = total + values[i];
                        }

                        let average = total / values.length;

                        return {
                            deviceId: data.deviceId,
                            value: average,
                            timestamp: data.timestamp
                        };
                    })
                );
            }
        }

        // ActionTrigger Node
        else if (step.nodeType === "actionTrigger") {

            operators.push(
                map((data) => {

                    if (data.value > config.threshold) {
                        data.triggered = true;
                    } else {
                        data.triggered = false;
                    }

                    data.action = config.action;

                    return data;
                }),

                tap((data) => {
                    if (data.triggered === true && data.action === "logAlert") {
                        console.log("Temperature Alert:", data.value);
                    }
                })
            );
        }
    }

    return (telemetry$) => telemetry$.pipe(...operators);
};
