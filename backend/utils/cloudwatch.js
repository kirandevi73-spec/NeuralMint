const { CloudWatchLogsClient, PutLogEventsCommand, CreateLogGroupCommand, CreateLogStreamCommand } = require("@aws-sdk/client-cloudwatch-logs");

const client = new CloudWatchLogsClient({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || ""
  }
});

const LOG_GROUP = "/ai-marketplace/logs";
const LOG_STREAM = `app-${Date.now()}`;

async function initLogStream() {
  try {
    await client.send(new CreateLogGroupCommand({ logGroupName: LOG_GROUP }));
  } catch (e) { /* group may already exist */ }
  try {
    await client.send(new CreateLogStreamCommand({ logGroupName: LOG_GROUP, logStreamName: LOG_STREAM }));
  } catch (e) { /* stream may already exist */ }
}

async function logEvent(message, type = "INFO") {
  try {
    await client.send(new PutLogEventsCommand({
      logGroupName: LOG_GROUP,
      logStreamName: LOG_STREAM,
      logEvents: [{ timestamp: Date.now(), message: `[${type}] ${message}` }]
    }));
  } catch (err) {
    console.log(`[CloudWatch Fallback] [${type}] ${message}`);
  }
}

module.exports = { initLogStream, logEvent };
