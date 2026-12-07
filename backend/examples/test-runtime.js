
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


// STEP 4: Subscribe to Runtime
runtime(telemetry$).subscribe((data) => {
    console.log("Processed Data:", data);
});


// STEP 5: Send sample sensor data
publishTelemetry({
    deviceId: "turbine-01",
    temperature: 70,
    timestamp: new Date()
});

publishTelemetry({
    deviceId: "turbine-01",
    temperature: 85,
    timestamp: new Date()
});

publishTelemetry({
    deviceId: "turbine-01",
    temperature: 90,
    timestamp: new Date()
});

publishTelemetry({
    deviceId: "turbine-01",
    temperature: 95,
    timestamp: new Date()
});

publishTelemetry({
    deviceId: "turbine-01",
    temperature: 100,
    timestamp: new Date()
});
