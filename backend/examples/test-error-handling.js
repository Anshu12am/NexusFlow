
const {
    executeMathOperation,
    executeActionTrigger
} = require("../src/compiler/node.executors");

const { of } = require("rxjs");

// Test 1: Unsupported Math Operation
try {
    executeMathOperation(of({ value: 50 }), {
        operation: "invalidOperation"
    });
} catch (error) {
    console.log("Math Error Handled:", error.message);
}

// Test 2: Unsupported Action
try {
    executeActionTrigger(of({ value: 90 }), {
        action: "invalidAction"
    });
} catch (error) {
    console.log("Action Error Handled:", error.message);
}
