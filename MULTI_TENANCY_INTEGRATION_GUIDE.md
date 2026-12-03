# Multi-Tenancy Integration Guide

## Overview

The WhatsApp Platform now includes comprehensive multi-tenancy support, allowing multiple external apps to share the WhatsApp gateway without conflicts. Each app operates as an isolated tenant with its own connection details, API key, and routing configuration.

## Key Concepts

### Multi-Tenancy Architecture

**Tenant Isolation**: Each connected app (app) is a separate tenant in the system:
- Unique Tenant ID (equals App ID)
- Isolated message processing
- Independent routing rules
- Dedicated API keys for authentication
- Separate webhook endpoints

### Connection Workflow

```
User App → Gateway API → Router (by keyword/tenant) → Specific App Webhook → User App
```

## Connection Details Dashboard

The enhanced App Management Dashboard now displays complete connection information for each app:

### Sections Available

#### 1. **Multi-Tenancy Configuration**
- Displays Tenant ID (equals App ID)
- Shows isolation and security guarantees
- Confirms independent message processing

#### 2. **API Connection Details**
All connection information with one-click copy buttons:
- **API Endpoint**: Base URL for API calls
- **Webhook URL**: Endpoint where messages are delivered
- **Webhook Path**: Relative path for webhook routing
- **API Key**: Authentication credential (X-APP-KEY header)
- **Routing Keyword**: Keyword trigger for message routing

#### 3. **Configuration Object (JSON)**
Complete app configuration in JSON format:
```json
{
  "tenantId": 1,
  "appName": "Orders Service",
  "keyword": "ORDER",
  "apiKey": "your-api-key-here",
  "webhookUrl": "https://gateway.example.com/webhook/app/orders-service",
  "apiEndpoint": "https://gateway.example.com/api/apps/1",
  "sessionEnabled": true,
  "sessionTimeoutMinutes": 15,
  "rateLimitRpm": 100
}
```

#### 4. **Integration Examples**
Ready-to-use code examples in multiple languages:
- cURL
- Python
- Node.js

Each example includes:
- Correct API endpoint
- Required headers (X-APP-KEY)
- Sample payload format
- Error handling patterns

#### 5. **Required HTTP Headers**
Essential headers for all requests:
```
Content-Type: application/json
X-APP-KEY: {your-api-key}
```

#### 6. **Webhook Message Format**
Standard message format sent to your webhook:
```json
{
  "from": "+1234567890",
  "to": "+9876543210",
  "body": "User message content",
  "messageId": "wamid.xxx",
  "timestamp": 1234567890,
  "tenantId": 1,
  "direction": "inbound"
}
```

#### 7. **App Features & Configuration**
Quick reference for app settings:
- Keyword Routing status (Required/Optional)
- Session Routing (Enabled/Disabled)
- Session Timeout duration
- Rate Limit settings
- Default App status

## How to Use Connection Details

### For Developers

1. **Click "🔌 Connection Details" button** on any app card
2. **Copy desired connection information**:
   - Use individual copy buttons for specific fields
   - Use "Copy JSON" for entire configuration
   - Use code example buttons for integration code
3. **Paste into your app configuration**
4. **Implement webhook handler** using provided format
5. **Test connection** using Message Tester

### Step-by-Step Integration

#### Step 1: Get Connection Details
1. Navigate to App Management
2. Expand the app you want to integrate with
3. Click "🔌 Connection Details"
4. Copy the Webhook URL and API Key

#### Step 2: Configure Your App
Add the connection details to your app configuration:
```bash
WHATSAPP_GATEWAY_WEBHOOK_URL=https://gateway.example.com/webhook/app/orders-service
WHATSAPP_GATEWAY_API_KEY=your-api-key-here
WHATSAPP_TENANT_ID=1
```

#### Step 3: Implement Webhook Handler
Create an endpoint that accepts messages:
```javascript
app.post('/webhook', (req, res) => {
  const { from, to, body, messageId, timestamp, tenantId } = req.body;
  
  // Verify authentication
  const apiKey = req.headers['x-app-key'];
  if (apiKey !== process.env.WHATSAPP_GATEWAY_API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  // Process message
  console.log(`Tenant ${tenantId}: ${from} → ${body}`);
  
  // Send response
  res.json({ success: true, messageId });
});
```

#### Step 4: Test Integration
1. Click "📨 Test Messages" in the app card
2. Send test inbound/outbound messages
3. Verify webhook receives messages correctly
4. Check message logs in dashboard

## API Formats

### Authentication

All requests must include:
```
X-APP-KEY: {your-api-key}
```

### Message Inbound (Webhook POST)

**URL**: Your configured webhook endpoint

**Headers**:
```
Content-Type: application/json
X-APP-KEY: {gateway-api-key}
```

**Body**:
```json
{
  "from": "+1234567890",
  "to": "+9876543210", 
  "body": "Message content",
  "messageId": "wamid.xxx",
  "timestamp": 1703001600,
  "tenantId": 1,
  "direction": "inbound"
}
```

**Response** (Expected):
```json
{
  "success": true,
  "messageId": "wamid.xxx",
  "processed": true
}
```

### Message Outbound (API POST)

**URL**: `https://gateway.example.com/api/apps/{app-id}/send`

**Headers**:
```
Content-Type: application/json
X-APP-KEY: {your-api-key}
```

**Body**:
```json
{
  "to": "+9876543210",
  "body": "Reply message",
  "messageId": "optional-message-id"
}
```

**Response** (Expected):
```json
{
  "success": true,
  "messageId": "wamid.yyy",
  "status": "sent"
}
```

## Routing Logic

### Keyword-Based Routing

Messages are routed based on the keyword:
- **User Message**: "ORDER 12345"
- **Router matches**: "ORDER" keyword
- **Routes to**: App with keyword "ORDER"
- **Webhook Call**: Delivers full message to webhook

### Session Routing

If session routing is enabled:
- Maintains conversation state between messages
- Routes continuation messages to same app
- Respects session timeout (default: 15 minutes)
- Useful for multi-turn conversations

### Default App

If no keyword match found:
- Checks if app is marked as "Default App"
- Routes unmatched messages to default app
- Useful for catch-all handling
- Only one default app allowed

### Rate Limiting

Each app has a rate limit (default: 100 req/min):
- Tracks requests per minute
- Returns 429 if limit exceeded
- Applies to both inbound and outbound
- Configurable per app

## Webhook Endpoint Requirements

Your webhook endpoint must:

1. **Accept POST requests**
   - Content-Type: application/json
   - X-APP-KEY header validation

2. **Validate Requests**
   - Check X-APP-KEY header matches your API key
   - Verify message payload structure
   - Validate timestamp (optional, for security)

3. **Process Messages**
   - Extract message details
   - Perform business logic
   - Log for debugging

4. **Return Success**
   - HTTP 200 status
   - JSON response with messageId
   - Should respond within 30 seconds

5. **Handle Errors**
   - Return appropriate HTTP status
   - Log errors for debugging
   - Retry logic on client side

## Code Examples

### Python Integration

```python
from flask import Flask, request, jsonify
import os

app = Flask(__name__)
API_KEY = os.environ.get('WHATSAPP_API_KEY')

@app.route('/webhook', methods=['POST'])
def webhook():
    # Verify authentication
    auth_header = request.headers.get('X-APP-KEY', '')
    if auth_header != API_KEY:
        return {'error': 'Unauthorized'}, 401
    
    # Parse message
    data = request.get_json()
    message_from = data.get('from')
    message_body = data.get('body')
    tenant_id = data.get('tenantId')
    
    # Process
    print(f"Tenant {tenant_id}: {message_from} → {message_body}")
    
    # Respond
    return {
        'success': True,
        'messageId': data.get('messageId')
    }, 200

if __name__ == '__main__':
    app.run(port=5000)
```

### Node.js Integration

```javascript
const express = require('express');
const app = express();

app.use(express.json());

const API_KEY = process.env.WHATSAPP_API_KEY;

app.post('/webhook', (req, res) => {
  // Verify authentication
  const authKey = req.headers['x-app-key'];
  if (authKey !== API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  // Parse message
  const { from, body, tenantId, messageId } = req.body;
  
  // Process
  console.log(`Tenant ${tenantId}: ${from} → ${body}`);
  
  // Respond
  res.json({
    success: true,
    messageId: messageId
  });
});

app.listen(3000, () => {
  console.log('Webhook server running on port 3000');
});
```

### cURL Example

```bash
# Send test inbound message
curl -X POST "https://gateway.example.com/webhook/app/orders-service" \
  -H "Content-Type: application/json" \
  -H "X-APP-KEY: your-api-key-here" \
  -d '{
    "from": "+1234567890",
    "to": "+9876543210",
    "body": "ORDER 12345",
    "messageId": "wamid.test.123",
    "timestamp": '$(date +%s)',
    "tenantId": 1,
    "direction": "inbound"
  }'

# Send outbound message
curl -X POST "https://gateway.example.com/api/apps/1/send" \
  -H "Content-Type: application/json" \
  -H "X-APP-KEY: your-api-key-here" \
  -d '{
    "to": "+1234567890",
    "body": "Order #12345 confirmed!",
    "messageId": "out.123"
  }'
```

## Security Considerations

### API Key Security

1. **Never commit API keys** to version control
2. **Store in environment variables** or secrets manager
3. **Rotate keys regularly** using "🔄 Rotate Key" button
4. **Use separate keys** for different environments (dev, staging, prod)
5. **Restrict key access** to authorized personnel only

### Request Validation

1. **Always verify X-APP-KEY header**
2. **Validate message payload** structure
3. **Check tenant ID** matches your app
4. **Log suspicious requests** for security audit
5. **Implement rate limiting** on your side

### Webhook Endpoint Security

1. **Use HTTPS only** for webhook URLs
2. **Implement request signing** (optional, for extra security)
3. **Set timeout limits** (30 seconds recommended)
4. **Validate origin** of requests
5. **Monitor webhook logs** for anomalies

## Troubleshooting

### Webhook Not Receiving Messages

**Problem**: Messages not arriving at webhook endpoint

**Solutions**:
1. ✓ Verify webhook URL is accessible from internet
2. ✓ Check firewall/security group rules
3. ✓ Ensure endpoint returns 200 HTTP status
4. ✓ Check API key in X-APP-KEY header
5. ✓ Review webhook logs in dashboard

### Authentication Failures

**Problem**: "X-APP-KEY: Unauthorized" errors

**Solutions**:
1. ✓ Copy correct API key from connection details
2. ✓ Verify key hasn't been rotated recently
3. ✓ Check header name is exactly "X-APP-KEY"
4. ✓ Ensure no leading/trailing whitespace in key
5. ✓ Request new key if needed

### Rate Limiting Issues

**Problem**: Receiving 429 Too Many Requests

**Solutions**:
1. ✓ Check current rate limit in app configuration
2. ✓ Implement request queuing on your side
3. ✓ Request higher rate limit increase
4. ✓ Optimize message processing efficiency
5. ✓ Contact support for adjustment

### Message Routing Issues

**Problem**: Messages going to wrong app or default app

**Solutions**:
1. ✓ Verify keyword in message matches app keyword
2. ✓ Check keyword case (must be uppercase)
3. ✓ Ensure app is set as "Active"
4. ✓ Review routing configuration
5. ✓ Check if session routing is interfering

## Best Practices

### 1. Connection Management
- Document connection details separately for each environment
- Use configuration management for sensitive data
- Implement key rotation every 90 days
- Maintain backup connection credentials

### 2. Error Handling
- Implement retry logic with exponential backoff
- Log all webhook invocations
- Alert on repeated failures
- Implement dead letter queues

### 3. Performance
- Process webhooks asynchronously
- Implement connection pooling
- Use caching for frequently accessed data
- Monitor response times

### 4. Monitoring
- Track webhook success/failure rates
- Monitor API key usage
- Alert on rate limiting hits
- Review logs regularly

### 5. Testing
- Use Message Tester regularly
- Test with different message formats
- Verify webhook timeout handling
- Load test before production

## Support & Resources

For additional help:
1. **Connection Details**: Available in App Management dashboard
2. **Message Tester**: Built-in testing tool (📨 Test Messages)
3. **API Documentation**: Review provided code examples
4. **Logs**: Check webhook logs and message logs
5. **Team Contact**: Reach out to platform support

---

**Version**: 1.0
**Last Updated**: 2026-12-03
**Status**: Production Ready ✅
