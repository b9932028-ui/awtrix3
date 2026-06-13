#ifndef SerialCommandManager_h
#define SerialCommandManager_h

#include <Arduino.h>

class SerialCommandManager_
{
private:
    SerialCommandManager_() = default;
    String buffer;
    void processLine(const String &line);

public:
    static SerialCommandManager_ &getInstance();
    void setup();
    void tick();
};

extern SerialCommandManager_ &SerialCommandManager;

#endif
