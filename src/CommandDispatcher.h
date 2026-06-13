#ifndef CommandDispatcher_h
#define CommandDispatcher_h

#include <Arduino.h>

struct CommandResult
{
    int status = 200;
    String contentType = "text/plain";
    String body = "OK";
    bool restart = false;
    bool firmwareUpdate = false;
};

class CommandDispatcher_
{
private:
    CommandDispatcher_() = default;

public:
    static CommandDispatcher_ &getInstance();
    CommandResult dispatch(const String &method, const String &path, const String &payload);
};

extern CommandDispatcher_ &CommandDispatcher;

#endif
