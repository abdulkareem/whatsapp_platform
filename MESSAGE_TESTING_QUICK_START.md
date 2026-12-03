# Quick Start: Message Testing Guide

## 🚀 New Test Messages Feature

The Message Testing feature has been completely fixed and improved. Here's how to use it:

## Step-by-Step Guide

### Step 1: Access App Management
Navigate to the **App Management** page in your dashboard.

```
Admin Dashboard > App Management
```

### Step 2: Find Your App
Locate the app you want to test. You'll see a card with:
- App name and keyword
- Webhook endpoint
- Configuration settings
- **NEW: "📨 Test Messages" button** (indigo/blue button)

### Step 3: Open Test Modal
Click the **"📨 Test Messages"** button on your app card.

A modal will open with:
- Header showing: "Message Tester & Debugger - App: YOUR_KEYWORD"
- Two sections: Inbound Testing and Outbound Testing
- Real-time results panel

## Testing Inbound Messages

**What it tests:** Message routing, keyword matching, session handling

### How to test:
1. Enter a **Sender Phone Number** (e.g., `+1234567890`)
2. Enter a **Message** (e.g., `SUPPORT I need help with my order`)
3. Click **📨 Send Inbound**
4. See real-time result showing:
   - Routing status (routed/unrouted/inactive/fallback_sent)
   - Which app received the message
   - Any errors or details

### Example Messages to Test:

```
SUPPORT I need help
SALES Can you tell me about pricing?
SUPPORT Unknown message (tests fallback)
Just a test (tests default app)
```

## Testing Outbound Messages

**What it tests:** Message sending, WhatsApp delivery, logging

### How to test:
1. Enter a **Country Code** (default: +1)
2. Enter a **Recipient Phone Number** (e.g., `1234567890`)
3. Enter a **Message** (e.g., `Thanks for reaching out! We'll help you soon.`)
4. Click **📤 Send Outbound**
5. See real-time result showing:
   - Success confirmation
   - Provider message ID (from WhatsApp)
   - Any errors or failures

### Example Messages to Test:

```
Hello! This is a test message.
Thanks for contacting us. How can we help?
Your order has been confirmed.
We received your request and will respond soon.
```

## 🎯 Real Test Scenario

### Scenario: Testing SUPPORT App Routing

1. **Setup:**
   - App keyword: `SUPPORT`
   - Webhook: `https://your-app.com/webhook`
   - Session enabled: true
   - Fallback message: "Thanks for connecting with us!"

2. **Test Inbound:**
   - Send: `SUPPORT I have a problem`
   - Expected: Routes to SUPPORT app via webhook
   - Check: Message appears in logs with SUPPORT keyword

3. **Test Outbound:**
   - Send: `We're here to help! Sending support team.`
   - Expected: Message sent to WhatsApp
   - Check: Real message received on phone

4. **Verify:**
   - Open message logs
   - See both inbound and outbound logged
   - Confirm routing worked correctly

## 📊 Understanding Test Results

### Success Response (Inbound)
```
{
  "success": true,
  "message": "Test inbound message processed successfully",
  "route": {
    "status": "routed",
    "routedAppId": 1,
    "routedKeyword": "SUPPORT"
  }
}
```
✅ Message was successfully routed to the SUPPORT app

### Success Response (Outbound)
```
{
  "success": true,
  "message": "Test outbound message sent successfully",
  "provider": {
    "messages": [{"id": "wamid.xxx", "message_status": "accepted"}],
    "contacts": [{"input": "+1234567890", "wa_id": "1234567890"}]
  }
}
```
✅ Message was sent and accepted by WhatsApp

### Error Response
```
{
  "error": "Failed to send test outbound message",
  "details": "Invalid phone number format"
}
```
❌ Check the error details to fix the issue

## 🔍 Debugging Tips

### "401 Unauthorized" Error
**Before:** This was the main issue - now fixed! ✅
**Now:** Test endpoints don't require API keys

### "App not found" Error
- Verify app ID is correct
- Check app hasn't been deleted
- Refresh page and try again

### Message Not Logging
- Check database connection
- Verify app is active
- Check server logs for errors

### Message Not Routing
- Verify keyword is uppercase (e.g., SUPPORT not support)
- Check app is active (not deactivated)
- Verify endpoint URL is correct
- Test webhook manually: `curl -X POST https://your-endpoint/webhook`

### Phone Number Issues
- Include country code (e.g., +1 for USA)
- Use format: +[country code][number]
- Example: +12025551234
- Remove spaces and special characters

## 📝 Message Testing Checklist

### Before Testing Production App:
- [ ] Use test/staging phone numbers only
- [ ] Verify endpoint URL is accessible
- [ ] Check app is properly configured
- [ ] Ensure database is running
- [ ] Review webhook implementation

### During Testing:
- [ ] Test keyword routing first
- [ ] Test message routing
- [ ] Test fallback messages
- [ ] Test error handling
- [ ] Test session handling (if enabled)
- [ ] Test rate limiting

### After Testing:
- [ ] Check message logs
- [ ] Verify provider message IDs
- [ ] Confirm delivery status
- [ ] Review any errors in logs
- [ ] Update app configuration if needed

## 🛠️ Advanced Features

### Test Session Handling
1. Enable sessions in app config
2. Send first message: `SUPPORT Message 1`
3. Send second message: `Another message` (no SUPPORT keyword)
4. Expected: Both route to SUPPORT (session-based)
5. Result: See session in routing result

### Test Fallback Messages
1. Set fallback message in app config
2. Send message with unknown keyword
3. Expected: Fallback message is sent
4. Result: See in routing result as "fallback_sent"

### Test Multiple Apps
1. Open test for SUPPORT app
2. Send message: `SALES inquiry`
3. Expected: Routes to SALES app (priority keywords)
4. Result: Verify correct app received it

### Test Error Handling
1. Send message with invalid phone format
2. Send message with invalid keyword pattern
3. Send message to inactive app
4. Expected: Proper error messages
5. Result: See detailed error info

## 📱 Real-World Testing Scenarios

### Scenario 1: E-Commerce App
```
Test message: "ORDER Where's my order?"
Expected: Routes to ORDER app
Fallback: "Thanks for contacting us!"
Test outbound: "Your order is on the way"
```

### Scenario 2: Customer Support
```
Test message: "HELP I have an issue"
Expected: Routes to HELP app
Session: Can send follow-up without HELP prefix
Fallback: "We'll help you shortly"
Test outbound: "Support team will contact you"
```

### Scenario 3: Sales/Leads
```
Test message: "PRICING Tell me about plans"
Expected: Routes to PRICING app
Fallback: "Thanks for your interest!"
Test outbound: "Here are our pricing plans"
```

## ❓ FAQ

**Q: Will test messages actually send to WhatsApp?**
A: Yes! Outbound tests send REAL messages. Use test numbers!

**Q: Are test messages logged?**
A: Yes! All test messages are logged to the database.

**Q: Can I test multiple apps?**
A: Yes! Click test button on each app card separately.

**Q: What if my endpoint is down?**
A: Inbound routing will fallback gracefully. See error details.

**Q: Can I test with real customer numbers?**
A: Yes, but be careful! This sends real messages.

**Q: How do I delete test messages from logs?**
A: Delete via database directly - logs are immutable.

## 🎓 Learn More

For detailed technical documentation, see:
- [MESSAGE_TESTING_FIX.md](../MESSAGE_TESTING_FIX.md) - Technical implementation
- [APP_MANAGEMENT_UPGRADE.md](../APP_MANAGEMENT_UPGRADE.md) - App management features

## 💡 Tips & Tricks

1. **Test Keywords First:** Always test keyword matching before testing messages
2. **Use Logs:** Check message logs after each test to verify logging works
3. **Test Routing:** Send unknown keywords to test fallback routing
4. **Monitor Response:** Watch the response time for performance issues
5. **Document Results:** Keep notes on successful test patterns

## ✅ Verification Checklist

After deployment, verify:
- [ ] Test button appears on all app cards
- [ ] Can open test modal without errors
- [ ] Inbound tests complete (no 401 error)
- [ ] Outbound tests send real messages
- [ ] Messages appear in logs
- [ ] Error messages are helpful
- [ ] Response times are acceptable

---

**Happy Testing! 🎉**
