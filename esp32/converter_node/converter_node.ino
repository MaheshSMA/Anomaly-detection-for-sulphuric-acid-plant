#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>

const char* WIFI_SSID = "YOUR_WIFI_NAME";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";
const char* MQTT_HOST = "192.168.1.100";
const int MQTT_PORT = 1883;
const char* MQTT_CLIENT_ID = "esp32-converter-node";
const char* MQTT_TOPIC = "plant/converter/telemetry";
const char* MQTT_CONTROL_TOPIC = "plant/converter/control";

WiFiClient wifiClient;
PubSubClient mqttClient(wifiClient);

unsigned long lastPublishAt = 0;
const unsigned long PUBLISH_INTERVAL_MS = 1000;

String currentMode = "normal";

float randomFloat(float minValue, float maxValue) {
  return minValue + ((float)random(0, 10000) / 10000.0f) * (maxValue - minValue);
}

void connectWiFi() {
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
  }
}

void connectMQTT() {
  while (!mqttClient.connected()) {
    mqttClient.connect(MQTT_CLIENT_ID);
    mqttClient.subscribe(MQTT_CONTROL_TOPIC);
    delay(500);
  }
}

void onMessage(char* topic, byte* payload, unsigned int length) {
  if (String(topic) != MQTT_CONTROL_TOPIC) {
    return;
  }

  JsonDocument doc;
  DeserializationError error = deserializeJson(doc, payload, length);
  if (error) {
    return;
  }

  const char* mode = doc["mode"] | "normal";
  currentMode = String(mode);
}

void buildValues(float values[4]) {
  values[0] = randomFloat(380.0f, 420.0f);
  values[1] = randomFloat(2.5f, 3.0f);
  values[2] = randomFloat(340.0f, 370.0f);
  values[3] = randomFloat(2.2f, 2.6f);

  if (currentMode == "drift") {
    values[0] += 60.0f;
    values[1] += 1.0f;
  }

  if (currentMode == "spike") {
    values[0] += 150.0f;
  }
}

void publishTelemetry() {
  float values[4];
  buildValues(values);

  JsonDocument doc;
  doc["node"] = "converter";
  JsonArray valueArray = doc["values"].to<JsonArray>();
  for (int i = 0; i < 4; i++) {
    valueArray.add(values[i]);
  }

  char payload[256];
  serializeJson(doc, payload);
  mqttClient.publish(MQTT_TOPIC, payload);
}

void setup() {
  randomSeed(analogRead(0));
  connectWiFi();
  mqttClient.setServer(MQTT_HOST, MQTT_PORT);
  mqttClient.setCallback(onMessage);
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    connectWiFi();
  }

  if (!mqttClient.connected()) {
    connectMQTT();
  }

  mqttClient.loop();

  if (millis() - lastPublishAt >= PUBLISH_INTERVAL_MS) {
    lastPublishAt = millis();
    publishTelemetry();
  }
}
