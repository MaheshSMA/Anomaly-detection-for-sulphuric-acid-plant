#include <ESP8266WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>

const char* WIFI_SSID = "YOUR_WIFI_NAME";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";
const char* MQTT_HOST = "192.168.1.100";
const int MQTT_PORT = 1883;
const char* MQTT_CLIENT_ID = "esp8266-furnace-node";
const char* MQTT_TOPIC = "plant/furnace/telemetry";
const char* MQTT_CONTROL_TOPIC = "plant/furnace/control";

WiFiClient wifiClient;
PubSubClient mqttClient(wifiClient);

unsigned long lastPublishAt = 0;
const unsigned long PUBLISH_INTERVAL_MS = 1000;

String currentMode = "normal";

void logLine(const String& message) {
  Serial.print("[furnace] ");
  Serial.println(message);
}

float randomFloat(float minValue, float maxValue) {
  return minValue + ((float)random(0, 10000) / 10000.0f) * (maxValue - minValue);
}

void connectWiFi() {
  logLine("Connecting to WiFi...");
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
  }
  logLine("WiFi connected");
  Serial.print("[furnace] IP: ");
  Serial.println(WiFi.localIP());
}

void connectMQTT() {
  logLine("Connecting to MQTT...");
  while (!mqttClient.connected()) {
    if (mqttClient.connect(MQTT_CLIENT_ID)) {
      mqttClient.subscribe(MQTT_CONTROL_TOPIC);
      logLine("MQTT connected");
      return;
    }
    Serial.print("[furnace] MQTT connect failed, state=");
    Serial.println(mqttClient.state());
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
  Serial.print("[furnace] Control mode: ");
  Serial.println(currentMode);
}

void buildValues(float values[3]) {
  values[0] = randomFloat(100.0f, 130.0f);
  values[1] = randomFloat(330.0f, 360.0f);
  values[2] = randomFloat(2.0f, 2.5f);

  if (currentMode == "drift") {
    values[1] += 50.0f;
  }

  if (currentMode == "spike") {
    values[1] += 120.0f;
  }
}

void publishTelemetry() {
  float values[3];
  buildValues(values);

  JsonDocument doc;
  doc["node"] = "furnace";
  JsonArray valueArray = doc["values"].to<JsonArray>();
  for (int i = 0; i < 3; i++) {
    valueArray.add(values[i]);
  }

  char payload[256];
  serializeJson(doc, payload);
  mqttClient.publish(MQTT_TOPIC, payload);
  Serial.print("[furnace] Published: ");
  Serial.println(payload);
}

void setup() {
  Serial.begin(115200);
  delay(100);
  logLine("Booting node");
  randomSeed(analogRead(A0));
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
