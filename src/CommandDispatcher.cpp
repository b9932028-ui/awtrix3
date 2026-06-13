#include "CommandDispatcher.h"
#include "DisplayManager.h"
#include "PeripheryManager.h"
#include "PowerManager.h"
#include "ServerManager.h"
#include "UpdateManager.h"
#include "Globals.h"

CommandDispatcher_ &CommandDispatcher_::getInstance()
{
    static CommandDispatcher_ instance;
    return instance;
}

CommandDispatcher_ &CommandDispatcher = CommandDispatcher_::getInstance();

static String pathWithoutQuery(const String &path)
{
    int queryIndex = path.indexOf('?');
    return queryIndex >= 0 ? path.substring(0, queryIndex) : path;
}

static int hexValue(char c)
{
    if (c >= '0' && c <= '9')
        return c - '0';
    if (c >= 'a' && c <= 'f')
        return c - 'a' + 10;
    if (c >= 'A' && c <= 'F')
        return c - 'A' + 10;
    return -1;
}

static String urlDecode(const String &value)
{
    String decoded;
    decoded.reserve(value.length());
    for (int i = 0; i < value.length(); i++)
    {
        char c = value[i];
        if (c == '+')
        {
            decoded += ' ';
        }
        else if (c == '%' && i + 2 < value.length())
        {
            int high = hexValue(value[i + 1]);
            int low = hexValue(value[i + 2]);
            if (high >= 0 && low >= 0)
            {
                decoded += char((high << 4) | low);
                i += 2;
            }
            else
            {
                decoded += c;
            }
        }
        else
        {
            decoded += c;
        }
    }
    return decoded;
}

static String queryValue(const String &path, const String &key)
{
    int queryIndex = path.indexOf('?');
    if (queryIndex < 0)
        return "";

    String query = path.substring(queryIndex + 1);
    String needle = key + "=";
    int start = query.indexOf(needle);
    if (start < 0)
        return "";

    start += needle.length();
    int end = query.indexOf('&', start);
    String value = end >= 0 ? query.substring(start, end) : query.substring(start);
    return urlDecode(value);
}

static CommandResult textResult(int status, const String &body)
{
    CommandResult result;
    result.status = status;
    result.contentType = "text/plain";
    result.body = body;
    return result;
}

static CommandResult jsonResult(const String &body)
{
    CommandResult result;
    result.status = 200;
    result.contentType = "application/json";
    result.body = body;
    return result;
}

CommandResult CommandDispatcher_::dispatch(const String &method, const String &path, const String &payload)
{
    String route = pathWithoutQuery(path);
    String verb = method;
    verb.toUpperCase();

    if (verb == "GET")
    {
        if (route == "/api/loop")
            return jsonResult(DisplayManager.getAppsAsJson());
        if (route == "/api/effects")
            return jsonResult(DisplayManager.getEffectNames());
        if (route == "/api/transitions")
            return jsonResult(DisplayManager.getTransitionNames());
        if (route == "/api/apps")
            return jsonResult(DisplayManager.getAppsWithIcon());
        if (route == "/api/custom")
        {
            String name = queryValue(path, "name");
            return jsonResult(name.length() > 0 ? DisplayManager.getCustomAppAsJson(name) : DisplayManager.getCustomAppsAsJson());
        }
        if (route == "/api/settings")
            return jsonResult(DisplayManager.getSettings());
        if (route == "/api/stats")
            return jsonResult(DisplayManager.getStats());
        if (route == "/api/screen")
            return jsonResult(DisplayManager.ledsAsJson());
        if (route == "/version")
            return textResult(200, VERSION);
    }

    if (verb != "POST" && verb != "ANY")
        return textResult(405, "MethodNotAllowed");

    if (route == "/api/power")
    {
        DisplayManager.powerStateParse(payload.c_str());
        return textResult(200, "OK");
    }

    if (route == "/api/sleep")
    {
        DisplayManager.setPower(false);
        PowerManager.sleepParser(payload.c_str());
        return textResult(200, "OK");
    }

    if (route == "/api/reboot")
    {
        CommandResult result = textResult(200, "OK");
        result.restart = true;
        return result;
    }

    if (route == "/api/rtttl")
    {
        PeripheryManager.playRTTTLString(payload);
        return textResult(200, "OK");
    }

    if (route == "/api/sound")
    {
        return PeripheryManager.parseSound(payload.c_str())
                   ? textResult(200, "OK")
                   : textResult(404, "FileNotFound");
    }

    if (route == "/api/moodlight")
    {
        return DisplayManager.moodlight(payload.c_str())
                   ? textResult(200, "OK")
                   : textResult(500, "ErrorParsingJson");
    }

    if (route == "/api/notify")
    {
        return DisplayManager.generateNotification(1, payload.c_str())
                   ? textResult(200, "OK")
                   : textResult(500, "ErrorParsingJson");
    }

    if (route == "/api/nextapp")
    {
        DisplayManager.nextApp();
        return textResult(200, "OK");
    }

    if (route == "/api/previousapp")
    {
        DisplayManager.previousApp();
        return textResult(200, "OK");
    }

    if (route == "/api/notify/dismiss")
    {
        DisplayManager.dismissNotify();
        return textResult(200, "OK");
    }

    if (route == "/api/apps")
    {
        DisplayManager.updateAppVector(payload.c_str());
        return textResult(200, "OK");
    }

    if (route == "/api/switch")
    {
        return DisplayManager.switchToApp(payload.c_str())
                   ? textResult(200, "OK")
                   : textResult(500, "FAILED");
    }

    if (route == "/api/settings")
    {
        DisplayManager.setNewSettings(payload.c_str());
        return textResult(200, "OK");
    }

    if (route == "/api/erase")
    {
        ServerManager.erase();
        CommandResult result = textResult(200, "OK");
        result.restart = true;
        return result;
    }

    if (route == "/api/resetSettings")
    {
        formatSettings();
        CommandResult result = textResult(200, "OK");
        result.restart = true;
        return result;
    }

    if (route == "/api/forgetWifi")
    {
        ServerManager.forgetWifi();
        CommandResult result = textResult(200, "OK");
        result.restart = true;
        return result;
    }

    if (route == "/api/reorder")
    {
        DisplayManager.reorderApps(payload);
        return textResult(200, "OK");
    }

    if (route == "/api/custom")
    {
        String name = queryValue(path, "name");
        return DisplayManager.parseCustomPage(name, payload.c_str(), false)
                   ? textResult(200, "OK")
                   : textResult(500, "ErrorParsingJson");
    }

    if (route == "/api/indicator1" || route == "/api/indicator2" || route == "/api/indicator3")
    {
        uint8_t indicator = route.endsWith("1") ? 1 : route.endsWith("2") ? 2
                                                                          : 3;
        return DisplayManager.indicatorParser(indicator, payload.c_str())
                   ? textResult(200, "OK")
                   : textResult(500, "ErrorParsingJson");
    }

    if (route == "/api/doupdate")
    {
        if (UpdateManager.checkUpdate(true))
        {
            CommandResult result = textResult(200, "OK");
            result.firmwareUpdate = true;
            return result;
        }
        return textResult(404, "NoUpdateFound");
    }

    if (route == "/api/r2d2")
    {
        PeripheryManager.r2d2(payload.c_str());
        return textResult(200, "OK");
    }

    return textResult(404, "NotFound");
}
