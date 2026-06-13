#include "SerialCommandManager.h"
#include "CommandDispatcher.h"
#include "DisplayManager.h"
#include "Globals.h"
#include "UpdateManager.h"
#include <ArduinoJson.h>

#define SERIAL_COMMAND_MAX_LINE 10000

SerialCommandManager_ &SerialCommandManager_::getInstance()
{
    static SerialCommandManager_ instance;
    return instance;
}

SerialCommandManager_ &SerialCommandManager = SerialCommandManager_::getInstance();
static bool usbOfflineAppMode = false;

void SerialCommandManager_::setup()
{
    buffer.reserve(512);
}

void SerialCommandManager_::tick()
{
    while (Serial.available())
    {
        char incoming = Serial.read();
        if (incoming == '\n')
        {
            processLine(buffer);
            buffer = "";
            continue;
        }

        if (incoming == '\r')
            continue;

        if (buffer.length() < SERIAL_COMMAND_MAX_LINE)
        {
            buffer += incoming;
        }
        else
        {
            buffer = "";
        }
    }
}

static void writeResponse(const String &id, const CommandResult &result)
{
    DynamicJsonDocument responseDoc(result.body.length() + 1024);
    responseDoc["id"] = id;
    responseDoc["ok"] = result.status >= 200 && result.status < 300;
    responseDoc["status"] = result.status;
    responseDoc["contentType"] = result.contentType;

    DynamicJsonDocument bodyDoc(result.body.length() + 256);
    DeserializationError bodyError = deserializeJson(bodyDoc, result.body);
    if (!bodyError)
    {
        responseDoc["data"] = bodyDoc.as<JsonVariant>();
    }
    else
    {
        responseDoc["data"] = result.body;
    }

    serializeJson(responseDoc, Serial);
    Serial.println();
    Serial.flush();
}

static void activateUsbOfflineAppMode()
{
    if (!AP_MODE || usbOfflineAppMode)
        return;

    usbOfflineAppMode = true;
    AP_MODE = false;
    DisplayManager.loadNativeApps();
    DisplayManager.loadCustomApps();
    DisplayManager.applyAllSettings();
}

void SerialCommandManager_::processLine(const String &line)
{
    String trimmed = line;
    trimmed.trim();
    if (!trimmed.startsWith("{"))
        return;

    DynamicJsonDocument doc(trimmed.length() + 1024);
    DeserializationError error = deserializeJson(doc, trimmed);
    if (error)
    {
        CommandResult result;
        result.status = 400;
        result.body = "InvalidJson";
        writeResponse("", result);
        return;
    }

    String id = doc["id"] | "";
    String method = doc["method"] | "GET";
    String path = doc["path"] | "";
    String payload;

    USB_CONTROL_CONNECTED = true;
    activateUsbOfflineAppMode();

    if (doc["payload"].is<const char *>())
    {
        payload = doc["payload"].as<String>();
    }
    else if (!doc["payload"].isNull())
    {
        serializeJson(doc["payload"], payload);
    }

    CommandResult result = CommandDispatcher.dispatch(method, path, payload);
    writeResponse(id, result);

    if (result.firmwareUpdate)
    {
        delay(200);
        UpdateManager.updateFirmware();
    }

    if (result.restart)
    {
        delay(200);
        ESP.restart();
    }
}
