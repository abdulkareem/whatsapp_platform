# API Key Testing Guide

**Date**: Current Update  
**Status**: ✅ Ready for Testing  
**Features**: API Key Input, Multi-Key Testing, Integration Instructions

## Overview

The Message Tester now includes **API Key Configuration** allowing you to:

1. **Test Individual API Keys** - Verify each app's API key works correctly
2. **Test Message Routing** - Confirm inbound/outbound message handling with specific credentials
3. **Share Credentials** - Easily share API keys with other apps/integrations
4. **Validate Integration** - Test before sharing keys with external systems

---

## Quick Start

### Step 1: Access Message Tester

1. Go to **App Management** page
2. Find your app in the list
3. Click the **📨 Test Messages** button

### Step 2: Configure API Key (Optional but Recommended)

1. Click the **🔑 API Key Configuration** section to expand it
2. Enter your app's API key in the **App API Key (X-APP-KEY)** field
3. The key will be used for all test requests

### Step 3: Test Messages

1. **Test Inbound Messages**:
   - Enter sender phone number (e.g., +12025551234)
   - Enter message content
   - Click **📩 Send Inbound**
   - See result in Test Results section

2. **Test Outbound Messages**:
   - Enter recipient phone number
   - Enter message content
   - Click **📤 Send Outbound**
   - See result in Test Results section

### Step 4: Review Results

- ✅ **SUCCESS**: Message was processed/sent successfully
- ❌ **ERROR**: Shows specific error message and solution
- ⏳ **PENDING**: Request is being processed

---

## Finding Your API Key

### Method 1: From App Management Page

1. Go to **App Management**
2. Find your app in the list
3. Look for the **API Keys** section in the app card
4. Click the copy icon next to your API key
5. Use in Message Tester

### Method 2: From App Settings

1. Click **⚙️ Settings** on the app card
2. Navigate to **Credentials** or **API Keys** tab
3. Copy your Active API Key
4. Use in Message Tester

---

## How API Key Testing Works

### Without API Key
```
Frontend → POST /api/test/outbound (no headers)
           ↓
Backend → Validates request
         ↓
         Sends to WhatsApp API
         ↓
         Returns result
```

**Result**: Tests basic functionality with default WhatsApp configuration

### With API Key
```
Frontend → POST /api/test/outbound (with X-APP-KEY header)
           ↓
Backend → Validates API key
         ↓
         Verifies app is active
         ↓
         Sends to WhatsApp API
         ↓
         Returns result with API key validation
```

**Result**: Tests with specific app credentials, verifying API key validity

---

## Using API Keys in Other Apps

### For Sending Messages TO Your App

Other apps can send inbound messages to your webhook by:

1. **Getting Your App Details**:
   - App ID: Visible in App Management
   - App Keyword: Used for message routing
   - App Endpoint: Your webhook URL

2. **Sending Messages with Headers**:
   ```bash
   curl -X POST http://your-domain.com/api/messages/send \
     -H "Content-Type: application/json" \
     -H "X-APP-KEY: your_api_key_here" \
     -d '{
       "mobile": "+12025551234",
       "message": "Hello from another app",
       "type": "text"
     }'
   ```

3. **Headers to Use**:
   - `X-APP-KEY: your_api_key_here` (Recommended)
   - `APP_API_KEY: your_api_key_here`
   - `X-API-KEY: your_api_key_here`
   - `Authorization: Bearer your_api_key_here`

### For Receiving Messages FROM Your App

If your app needs to receive messages from this platform:

1. **Configure Webhook URL**:
   - Go to App Settings → Webhooks
   - Enter your endpoint URL
   - Save configuration

2. **Messages Will Be Sent With**:
   ```json
   {
     "api_key": "your_api_key",
     "from": "+12025551234",
     "mobile": "+12025551234",
     "message": "Incoming message",
     "keyword": "HELP",
     "type": "text"
   }
   ```

3. **Headers Included**:
   - `X-APP-KEY: your_api_key` (sent for verification)
   - `Content-Type: application/json`

---

## Testing Scenarios

### Scenario 1: Validate API Key

**Objective**: Verify your API key is working

**Steps**:
1. Open Message Tester
2. Enter your API key in Configuration section
3. Send a test inbound message
4. Check result

**Expected Result**:
- ✅ If key is valid: Message logged successfully
- ❌ If key is invalid: "Invalid or inactive API key"

---

### Scenario 2: Test Integration Before Sharing

**Objective**: Ensure everything works before sharing credentials with partner apps

**Steps**:
1. Create API key for your app (if not already created)
2. Copy the API key
3. Open Message Tester
4. Paste API key into Configuration section
5. Send test inbound message
6. Send test outbound message
7. Review all results

**Expected Results**:
- ✅ Inbound message: "Successfully processed"
- ✅ Outbound message: "Message sent successfully" (with message ID)

**When Results Are Good**:
- Share the API key with the partner app
- Provide integration documentation below
- Monitor message logs for activity

---

### Scenario 3: Test with Multiple API Keys

**Objective**: Manage and test multiple app credentials

**Steps**:
1. Click **📨 Test Messages** for first app
2. Configure with its API key
3. Send test messages
4. Close tester
5. Click **📨 Test Messages** for second app
6. Configure with its API key
7. Send test messages
8. Compare results

**Use Case**: Testing integration with multiple partner applications

---

## Integration Instructions for Partner Apps

### Share These Details

When sharing your app's details for integration, provide:

```
App Name: Your App Name
App ID: 12345
App Keyword: HELP
API Key: your_api_key_here

Webhook Endpoint: https://your-domain.com/api/messages/inbound
Test Endpoint: https://your-domain.com/api/test/outbound
Documentation: https://link-to-docs.com
```

### Integration Checklist for Partners

Provide partners with this checklist:

```
☐ 1. Received API Key from admin
☐ 2. Tested sending message to their webhook
☐ 3. Verified message was received
☐ 4. Tested receiving message from their app
☐ 5. Verified message appeared in logs
☐ 6. Set up production webhook URL
☐ 7. Set up production API Key rotation schedule
☐ 8. Verified error handling for failed requests
☐ 9. Set up monitoring/alerts
☐ 10. Completed security review
```

---

## Common Error Messages

### "Invalid or inactive API key"

**Cause**: API key doesn't exist or app is not active

**Solution**:
1. Verify app is Active (green indicator)
2. Copy API key again from app settings
3. Ensure no extra spaces in the key
4. If still failing, regenerate the API key

### "WhatsApp API token not configured"

**Cause**: WHATSAPP_TOKEN environment variable not set

**Solution**:
1. Set WHATSAPP_TOKEN in environment
2. Restart backend service
3. Try test again

### "WhatsApp Phone ID not configured"

**Cause**: WHATSAPP_PHONE_ID environment variable not set

**Solution**:
1. Set WHATSAPP_PHONE_ID in environment
2. Restart backend service
3. Try test again

### "Invalid phone number"

**Cause**: Phone format is incorrect

**Solution**:
1. Use international format: +[country code][number]
2. Example: +1 (US), +44 (UK), +91 (India)
3. Remove any spaces or formatting

### "Rate limit exceeded"

**Cause**: Too many requests in short time

**Solution**:
1. Wait a few minutes before retrying
2. Stagger requests over time
3. Contact admin if limits too restrictive

---

## Security Best Practices

### For API Key Management

1. **Keep Keys Secret**
   - Never commit to version control
   - Don't share in public channels
   - Use secure communication for sharing

2. **Rotate Keys Regularly**
   - Change keys every 90 days
   - Revoke old keys after rotation
   - Keep rotation logs

3. **Monitor Key Usage**
   - Check message logs for unusual activity
   - Set up alerts for failed authentication
   - Review access patterns monthly

4. **Revoke Compromised Keys**
   - Immediately deactivate suspected compromised keys
   - Generate new keys
   - Notify all partners of rotation

### For Testing

1. **Use Test Keys During Development**
   - Don't use production keys in test environment
   - Use separate API keys for testing
   - Rotate test keys before going live

2. **Sanitize Logs**
   - Don't log full API keys
   - Mask keys in production logs
   - Only log first 4 and last 4 characters

3. **Use HTTPS**
   - Always send API keys over HTTPS
   - Never use HTTP in production
   - Verify SSL certificates

---

## Testing Workflow Diagram

```
┌─────────────────────────────────────────────────────────┐
│                   APP MANAGEMENT PAGE                   │
└──────────────────┬──────────────────────────────────────┘
                   │
                   ▼
        ┌──────────────────────┐
        │ Click "Test Messages" │
        └──────┬───────────────┘
               │
               ▼
    ┌────────────────────────────┐
    │  MESSAGE TESTER OPENS      │
    └────┬───────────────────────┘
         │
         ├─────────────────────────────────────┐
         │                                     │
         ▼                                     ▼
  ┌──────────────────┐           ┌───────────────────────┐
  │ [OPTIONAL]       │           │ [REQUIRED]            │
  │ Configure API Key│           │ Set Phone & Message   │
  │ 🔑               │           │ 📱 📝                │
  └──────┬───────────┘           └──────┬────────────────┘
         │                               │
         └───────────────┬───────────────┘
                         │
                         ▼
            ┌────────────────────────┐
            │  Select Test Type:     │
            │  📩 Inbound or 📤      │
            │  Outbound              │
            └────────┬───────────────┘
                     │
                     ▼
        ┌──────────────────────────┐
        │  Send Request with:      │
        │  • Phone & Message       │
        │  • Optional: X-APP-KEY   │
        │    header (if configured)│
        └────────┬─────────────────┘
                 │
                 ▼
        ┌──────────────────────────┐
        │  BACKEND PROCESSES:      │
        │  1. Validate request     │
        │  2. Validate API key (if)│
        │  3. Send message         │
        │  4. Log result           │
        └────────┬─────────────────┘
                 │
         ┌───────┴───────┐
         │               │
         ▼               ▼
    ┌────────┐      ┌────────┐
    │ SUCCESS│      │ FAILURE│
    │   ✅   │      │   ❌   │
    └────┬───┘      └───┬────┘
         │              │
         ▼              ▼
    ┌────────────┐  ┌──────────────┐
    │ View Result│  │ View Error   │
    │ with ID    │  │ Message      │
    │ Message ID │  │ Troubleshoot │
    └────────────┘  └──────────────┘
         │              │
         └──────┬───────┘
                │
                ▼
        ┌──────────────────┐
        │ Share Results or │
        │ Share API Key    │
        │ with Partners    │
        └──────────────────┘
```

---

## Configuration Examples

### Example 1: Test Your Own App

```
1. App: My Customer Service Bot
   API Key: app_1_abc123def456

2. API Key Configuration: ENABLED
   - Enter: app_1_abc123def456

3. Test Inbound
   - From: +12025551234
   - Message: "HELP"
   - Result: Routed to FAQ engine

4. Test Outbound
   - To: +12025551234
   - Message: "Here's the FAQ..."
   - Result: Message ID received
```

### Example 2: Test Partner Integration

```
1. App: Weather Service Integration
   API Key: weather_key_xyz789

2. API Key Configuration: ENABLED
   - Enter: weather_key_xyz789

3. Test Inbound
   - From: +14155552671
   - Message: "WEATHER New York"
   - Result: Received at weather service

4. Test Outbound
   - To: +14155552671
   - Message: "Weather in NY: 72°F"
   - Result: Successfully sent

5. Share Details
   - API Key: weather_key_xyz789
   - Endpoint: https://platform.example.com/api/messages/send
   - Integration confirmed ✓
```

---

## Troubleshooting

### API Key Not Working

1. **Verify key is active**
   - Go to App Settings
   - Check API Keys section
   - Ensure key shows "Active" status

2. **Check key format**
   - No extra spaces
   - Correct case sensitivity
   - Full key copied

3. **Verify app is active**
   - Go to App Management
   - Check app shows green "Active" indicator
   - If not active, click to activate

### Messages Not Appearing in Logs

1. **Check database connection**
   - Backend logs should show success
   - Verify DATABASE_URL is configured

2. **Check test results first**
   - Look at error message in test results
   - Fix the issue shown
   - Retry test

3. **Check app routing**
   - If inbound message, check keyword matching
   - Verify endpoint webhook is active
   - Check webhook logs

### Authentication Failures

1. **API key mismatch**
   - Verify key belongs to correct app
   - Each app should have its own key
   - Don't mix keys between apps

2. **Case sensitivity**
   - Keys are case-sensitive
   - Copy exactly as shown
   - Don't modify the key

3. **Expired keys**
   - Some keys may expire
   - Regenerate if old
   - Use latest active key

---

## Support

If you encounter issues:

1. **Check the error message** - It describes the exact problem
2. **Review this guide** - Most issues covered above
3. **Check server logs** - Backend logs provide more details
4. **Monitor message logs** - View message history and status
5. **Contact support** - Provide error messages and test results

---

**Last Updated**: Current Session  
**Version**: 1.0  
**Status**: ✅ Production Ready
