const sendWebhookWithRetry = async (
    webhookUrl,
    payload,
    maxRetries = 3
) => {

    for (let attempt = 1; attempt <= maxRetries; attempt++) {

        try {
            const result = await sendWebhook(webhookUrl, payload);

            console.log(`Webhook successful on attempt ${attempt}`);

            return result;

        } catch (error) {

            console.error(
                `Webhook attempt ${attempt} failed:`,
                error.message
            );

            if (attempt === maxRetries) {
                throw error;
            }
        }
    }
};

const sendWebhook = async (webhookUrl, payload) => {

    if (!webhookUrl) {
        throw new Error("Webhook URL is required");
    }

    if (!payload || typeof payload !== "object") {
        throw new Error("Valid webhook payload is required");
    }

   
const controller = new AbortController();

const timeout = setTimeout(() => {
    controller.abort();
}, 5000);

let response;

try {
    response = await fetch(webhookUrl, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload),
        signal: controller.signal
    });
} catch (error) {

    if (error.name === "AbortError") {
        throw new Error("Webhook request timed out after 5 seconds");
    }

    throw error;

} finally {
    clearTimeout(timeout);
}


    const responseText = await response.text();

    let responseData;

    try {
        responseData = responseText
            ? JSON.parse(responseText)
            : null;
    } catch {
        responseData = responseText;
    }

    if (!response.ok) {
        throw new Error(
            `Webhook request failed: ${response.status}`
        );
    }

    return {
        success: true,
        status: response.status,
        data: responseData
    };
};


// Mock SMS Alert Service

const sendMockSms = async (alertData) => {

    const {
        deviceId,
        temperature,
        threshold,
        timestamp,
        recipient = "mock-user",
        message,
        alertType = "TEMPERATURE_ALERT"
    } = alertData;

    const smsPayload = {
        type: "SMS_ALERT",
        alertType,
        recipient,
        message: message ||
            `ALERT! Device ${deviceId} temperature is ${temperature}°C. Threshold: ${threshold}°C`,
        deviceId,
        temperature,
        threshold,
        timestamp: timestamp || new Date().toISOString()
    };

    const mockSmsUrl = process.env.MOCK_SMS_WEBHOOK_URL;

    if (mockSmsUrl) {
    return await sendWebhookWithRetry(
        mockSmsUrl,
        smsPayload,
        3
    );
}

    console.log("MOCK SMS SENT:", smsPayload);

    return {
        success: true,
        simulated: true,
        data: smsPayload
    };
};

module.exports = {
    sendWebhook,
    sendWebhookWithRetry,
    sendMockSms
};
