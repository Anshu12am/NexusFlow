const sendWebhook = async (webhookUrl, payload) => {

    if (!webhookUrl) {
        throw new Error("Webhook URL is required");
    }

    if (!payload || typeof payload !== "object") {
        throw new Error("Valid webhook payload is required");
    }

    const response = await fetch(webhookUrl, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    });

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
        return await sendWebhook(mockSmsUrl, smsPayload);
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
    sendMockSms
};
