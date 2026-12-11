const {
    sendWebhook
} = require("../src/services/webhook.service");

const testExternalWebhook = async () => {
    try {
        const result = await sendWebhook(
            "https://httpbin.org/post",
            {
                type: "TEMPERATURE_ALERT",
                deviceId: "turbine-01",
                temperature: 85,
                threshold: 80,
                message: "High temperature detected!"
            }
        );

        console.log("External Webhook Successful:", result);

    } catch (error) {
        console.error("External Webhook Failed:", error.message);
    }
};

testExternalWebhook();
