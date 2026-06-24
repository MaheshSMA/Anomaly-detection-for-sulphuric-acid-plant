#include <ESP8266WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>

const char* WIFI_SSID = "Madhav_Keshava";
const char* WIFI_PASSWORD = "Radhe_Radhe";
const char* MQTT_HOST = "10.124.130.146";
const int MQTT_PORT = 1883;
const char* MQTT_CLIENT_ID = "esp8266-converter-node";
const char* MQTT_TOPIC = "plant/converter/telemetry";
const char* MQTT_CONTROL_TOPIC = "plant/converter/control";

WiFiClient wifiClient;
PubSubClient mqttClient(wifiClient);

unsigned long lastPublishAt = 0;
const unsigned long PUBLISH_INTERVAL_MS = 1000;

String currentMode = "normal";

void logLine(const String& message) {
  Serial.print("[converter] ");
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
  Serial.print("[converter] IP: ");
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
    Serial.print("[converter] MQTT connect failed, state=");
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
  Serial.print("[converter] Control mode: ");
  Serial.println(currentMode);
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
  Serial.print("[converter] Published: ");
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
