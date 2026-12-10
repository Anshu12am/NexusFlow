const {
    executeDataSource,
    executeMathOperation,
    executeActionTrigger
} = require("./node.executors");

const { evaluateRule } = require("./rule.evaluator");

let runtimeSubscription = null;

// Validate Execution Plan
const validateExecutionPlan = (executionPlan) => {
    if (!Array.isArray(executionPlan) || executionPlan.length === 0) {
        throw new Error("Invalid execution plan: Plan must be a non-empty array");
    }

    const supportedNodes = [
        "dataSource",
        "mathOperation",
        "actionTrigger"
    ];

    for (const step of executionPlan) {
        if (!step || !supportedNodes.includes(step.nodeType)) {
            throw new Error(
                `Unsupported node type: ${step?.nodeType}`
            );
        }

        if (!step.config || typeof step.config !== "object") {
            throw new Error(
                `Invalid configuration for node: ${step.nodeId}`
            );
        }
    }
};

// Create Runtime
module.exports.createRuntime = (executionPlan) => {

    // Validate before creating runtime
    validateExecutionPlan(executionPlan);

    const runtime = (telemetry$) => {

        if (!telemetry$ || typeof telemetry$.pipe !== "function") {
            throw new Error("Invalid telemetry Observable");
        }

        let currentStream = telemetry$;

        for (const step of executionPlan) {
            const config = step.config;

            if (step.nodeType === "dataSource") {
                currentStream = executeDataSource(
                    currentStream,
                    config
                );
            }

            else if (step.nodeType === "mathOperation") {
                currentStream = executeMathOperation(
                    currentStream,
                    config
                );
            }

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

    // Start Runtime
    runtime.start = (telemetry$, observer = {}) => {

        // Stop previous subscription if running
        if (runtimeSubscription && !runtimeSubscription.closed) {
            runtimeSubscription.unsubscribe();
        }

        const output$ = runtime(telemetry$);

        runtimeSubscription = output$.subscribe({
            next: observer.next || ((data) => console.log("Processed Data:", data)),

            error: observer.error || ((error) => {
                console.error("Runtime Error:", error.message);
            }),

            complete: observer.complete || (() => {
                console.log("Runtime Completed");
            })
        });

        console.log("Runtime Started");

        return runtimeSubscription;
    };

    // Stop Runtime
    runtime.stop = () => {

        if (runtimeSubscription && !runtimeSubscription.closed) {
            runtimeSubscription.unsubscribe();
            runtimeSubscription = null;
            console.log("Runtime Stopped");
        }
    };

    return runtime;
};
