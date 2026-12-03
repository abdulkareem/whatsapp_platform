# Troubleshooting Outbound Message Testing Errors

## Overview
If you're seeing errors when testing outbound messages in the Message Tester, this guide will help you diagnose and fix the issue.

## Common Issues & Solutions

### 1. Missing WhatsApp Configuration

**Error Message:**
```
Failed to send test outbound message
Details: WHATSAPP_PHONE_ID: Expected string, received undefined
```

**Root Cause:**
- The `WHATSAPP_PHONE_ID` environment variable is not set
- The phone number ID from your WhatsApp Business Account is missing

**Solution:**
1. Get your WhatsApp Phone Number ID:
   - Log into Meta Business Manager
   - Navigate to WhatsApp Business Account > Phone Numbers
   - Copy the Phone Number ID (not the phone number itself)
2. Set the environment variable:
   ```bash
   export WHATSAPP_PHONE_ID="YOUR_PHONE_ID"
   ```
3. Set in `.env` file:
   ```
   WHATSAPP_PHONE_ID=YOUR_PHONE_ID
   ```
4. Restart the backend service

---

### 2. Invalid or Expired WhatsApp Token

**Error Message:**
```
Failed to send test outbound message
Details: Error: Invalid access token
```

Or:
```
Details: 401: Invalid OAuth access token
```

**Root Cause:**
- The `WHATSAPP_TOKEN` is invalid, expired, or has insufficient permissions
- The token doesn't have WhatsApp messaging permissions

**Solution:**
1. Generate a new access token:
   - Go to Meta Developer Dashboard
   - Navigate to your WhatsApp Business Account app
   - Go to Settings > Basic > Access Tokens
   - Generate a new token with these permissions:
     - `whatsapp_business_messaging`
     - `whatsapp_business_account_management`
2. Update the environment variable:
   ```bash
   export WHATSAPP_TOKEN="YOUR_NEW_TOKEN"
   ```
3. Set in `.env` file:
   ```
   WHATSAPP_TOKEN=YOUR_NEW_TOKEN
   ```
4. Restart the backend service

---

### 3. Invalid Phone Number Format

**Error Message:**
```
Failed to send test outbound message
Details: Invalid phone number. Must include country code.
```

**Root Cause:**
- Phone number doesn't include the country code
- Phone number has invalid characters or format

**Solution:**
1. Use international phone number format: `+[country code][number]`
2. Examples:
   - USA: `+12025551234`
   - UK: `+442071838750`
   - India: `+919876543210`
3. Remove all spaces, dashes, and special characters
4. Always include the `+` prefix

---

### 4. Phone Number Not on WhatsApp

**Error Message:**
```
Failed to send test outbound message
Details: This phone number is not part of a WhatsApp Business Account
```

**Root Cause:**
- The recipient phone number doesn't have a WhatsApp account
- The number is not registered with WhatsApp
- The number format is wrong

**Solution:**
1. Verify the phone number exists and has WhatsApp:
   - Ask the person to send a WhatsApp message first
   - Check the phone number format
2. Try a different phone number
3. Use only real, registered WhatsApp numbers for testing

---

### 5. Rate Limiting / Too Many Requests

**Error Message:**
```
Failed to send test outbound message
Details: Rate limit exceeded
```

**Root Cause:**
- Too many messages sent in short time
- Exceeded WhatsApp's rate limits
- Rate limit not properly configured in app

**Solution:**
1. Wait a few minutes before retrying
2. Check your app's rate limit configuration:
   - Go to App Management
   - Look for the app's `rateLimitRpm` setting
   - Ensure it's set appropriately
3. Space out test messages

---

### 6. WhatsApp Business Account Issue

**Error Message:**
```
Failed to send test outbound message
Details: Business account has not completed required verification
```

**Root Cause:**
- WhatsApp Business Account hasn't completed verification
- Account has been restricted or suspended
- Account quality rating is too low

**Solution:**
1. Verify your WhatsApp Business Account:
   - Go to Meta Business Manager
   - Complete all required verification steps
   - Ensure account is in good standing
2. Check account health:
   - Quality rating should be "Green" or "Yellow"
   - If "Red", review sending practices
3. Contact Meta support if account is suspended

---

### 7. Network/Connectivity Issues

**Error Message:**
```
Failed to send test outbound message
Details: ECONNREFUSED or ETIMEDOUT
```

**Root Cause:**
- Network connectivity issue
- Firewall blocking WhatsApp API
- Backend service can't reach Meta servers

**Solution:**
1. Check network connectivity:
   ```bash
   curl -v https://graph.facebook.com/v19.0/
   ```
2. Verify firewall allows outbound HTTPS to `graph.facebook.com`
3. Check backend logs for detailed error information
4. Restart the service and try again

---

### 8. Database Connection Error

**Error Message:**
```
Failed to send test outbound message
Details: Database connection error
```

**Root Cause:**
- Message logging failed due to database issue
- Connection to database unavailable
- Database query error

**Solution:**
1. Check database is running:
   ```bash
   # For PostgreSQL
   psql -U user -d database -c "SELECT 1"
   ```
2. Check database connection string in `.env`
3. Restart database service
4. Check database logs for errors
5. Restart backend service

---

## How to Get Detailed Error Information

After the error handling improvements, you should see the actual error details. If you don't, follow these steps:

### 1. Check Backend Logs
Look for the test message error in backend logs:
```bash
# Docker
docker logs whatsapp_backend

# Local
tail -f /path/to/logs/app.log
```

### 2. Enable Debug Mode
Add this to your `.env`:
```
LOG_LEVEL=debug
DEBUG=true
```

### 3. Check API Response
Open browser DevTools (F12) and look at the Network tab:
1. Click "Send Outbound"
2. Look at the POST request to `/api/test/outbound`
3. Check the Response tab for detailed error info

---

## Testing with Valid Credentials

### Quick Test Steps

1. **Verify Environment Variables:**
   ```bash
   echo $WHATSAPP_PHONE_ID
   echo $WHATSAPP_TOKEN
   ```

2. **Test WhatsApp Connection:**
   ```bash
   curl -X GET "https://graph.facebook.com/v19.0/YOUR_PHONE_ID?fields=display_phone_number&access_token=YOUR_TOKEN"
   ```

3. **Test Message Send (with curl):**
   ```bash
   curl -X POST "https://graph.facebook.com/v19.0/YOUR_PHONE_ID/messages" \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{
       "messaging_product": "whatsapp",
       "recipient_type": "individual",
       "to": "+1234567890",
       "type": "text",
       "text": {"body": "Test message"}
     }'
   ```

4. **Check Database Logging:**
   ```sql
   SELECT * FROM messageLog 
   WHERE direction = 'outgoing' 
   ORDER BY createdAt DESC 
   LIMIT 5;
   ```

---

## Prevention Checklist

Before testing, verify:
- [ ] `WHATSAPP_PHONE_ID` is set and correct
- [ ] `WHATSAPP_TOKEN` is valid and not expired
- [ ] Phone number includes country code (e.g., +1...)
- [ ] Recipient phone has WhatsApp account
- [ ] Rate limits not exceeded
- [ ] Network connectivity OK
- [ ] Database connection working
- [ ] Backend service running

---

## Still Having Issues?

If you've tried all solutions above:

1. **Check the error message carefully** - After improvements, it should show actual WhatsApp error
2. **Review Meta's Error Documentation:** https://developers.facebook.com/docs/whatsapp/cloud-api/support/error-codes/
3. **Check application logs** for more context
4. **Verify message was actually sent:**
   - Check the WhatsApp conversation
   - Look in the messageLog database table
5. **Contact support** with:
   - The exact error message
   - Your app configuration
   - Backend logs

---

## Success Indicators

When everything is working correctly, you should see:

✅ **Frontend Shows:**
- Status: "success"
- Message: "Test outbound message sent successfully"
- Provider details with message ID

✅ **Database Shows:**
- New entry in messageLog table
- Direction: "outgoing"
- Status: "sent"
- Provider message ID present

✅ **WhatsApp Shows:**
- Real message received on the phone
- Delivery confirmation

✅ **Logs Show:**
- "Test outbound message sent" in info logs
- Provider message ID logged

---

## Related Documentation

- [MESSAGE_TESTING_FIX.md](MESSAGE_TESTING_FIX.md) - Technical implementation
- [MESSAGE_TESTING_QUICK_START.md](MESSAGE_TESTING_QUICK_START.md) - User guide
- [WhatsApp API Docs](https://developers.facebook.com/docs/whatsapp/cloud-api/reference) - Official API reference
