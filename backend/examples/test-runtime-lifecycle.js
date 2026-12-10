
const { compileGraph } = require("../src/compiler/compiler.service");
const { createRuntime } = require("../src/compiler/runtime.engine");
const { telemetry$ } = require("../src/compiler/telemetry.stream");
const { publishTelemetry } = require("../src/compiler/telemetry.stream");

// Sample workflow
const graph = require("./sample-workflow.json");

// Compile workflow
const result = compileGraph(graph);

if (!result.success) {
    throw new Error("Workflow compilation failed");
}

// Create runtime
const runtime = createRuntime(result.executionPlan);

// Start runtime
runtime.start(telemetry$);

// Publish telemetry
publishTelemetry({
    deviceId: "turbine-01",
    temperature: 85,
    humidity: 60,
    timestamp: new Date()
});

// Stop runtime
setTimeout(() => {
    runtime.stop();
}, 1000);
