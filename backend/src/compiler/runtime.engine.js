const {
    executeDataSource,
    executeMathOperation,
    executeActionTrigger
} = require("./node.executors");

const { evaluateRule } = require("./rule.evaluator");

const { pipe } = require("rxjs");

// Create Runtime Engine
module.exports.createRuntime = (executionPlan) => {

    return (telemetry$) => {

        let currentStream = telemetry$;

        for (const step of executionPlan) {

            const config = step.config;

            // DataSource Node
            if (step.nodeType === "dataSource") {

                currentStream = executeDataSource(
                    currentStream,
                    config
                );
            }

            // MathOperation Node
            else if (step.nodeType === "mathOperation") {

                currentStream = executeMathOperation(
                    currentStream,
                    config
                );
            }

            // ActionTrigger Node
            else if (step.nodeType === "actionTrigger") {

                currentStream = evaluateRule(
                    currentStream,
                    config
                );

                currentStream = executeActionTrigger(
                    currentStream,
                    config
                );
            }
        }

        return currentStream;
    };
};
