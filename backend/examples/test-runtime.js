const fs = require("fs");

const { compileGraph } = require("../src/compiler/compiler.service");
const { createRuntime } = require("../src/compiler/runtime.engine");

const {
    telemetry$,
    publishTelemetry
} = require("../src/compiler/telemetry.stream");

// STEP 1: Read sample workflow
const workflow = JSON.parse(
    fs.readFileSync("./examples/sample-workflow.json", "utf-8")
);

// STEP 2: Compile workflow
const result = compileGraph(workflow);

console.log("Execution Plan:", result);

// STEP 3: Create Runtime
const runtime = createRuntime(result.executionPlan);

// STEP 4: Start Runtime
runtime.start(telemetry$, {
    next: (data) => {
        console.log("Processed Data:", data);
    },
    error: (error) => {
        console.error("Runtime Error:", error.message);
    }
});

// STEP 5: Publish telemetry
const readings = [70, 85, 90, 95, 100];

readings.forEach((temperature) => {
    publishTelemetry({
        deviceId: "turbine-01",
        temperature,
        timestamp: new Date()
    });
});

// STEP 6: Stop Runtime after processing
setTimeout(() => {
    runtime.stop();
}, 3000);