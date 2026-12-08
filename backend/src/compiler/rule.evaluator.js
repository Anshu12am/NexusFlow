
const { map } = require("rxjs/operators");

// Evaluate temperature rule
const evaluateRule = (source$, config) => {

    return source$.pipe(
        map((data) => {

            const threshold = config.threshold;

            const triggered = data.value > threshold;

            if (triggered) {
                console.log("RULE MATCHED:", {
                    deviceId: data.deviceId,
                    value: data.value,
                    threshold
                });
            }

            return {
                ...data,
                threshold,
                triggered
            };
        })
    );
};

module.exports = {
    evaluateRule
};
