╔════════════════════════════════════════════════════════════════════════════╗
║                 MESSAGE TESTER - COMPLETE GUIDE                           ║
║                                                                            ║
║  Built-in testing tool for Inbound & Outbound Messages                   ║
╚════════════════════════════════════════════════════════════════════════════╝


📍 HOW TO OPEN MESSAGE TESTER
═════════════════════════════════════════════════════════════════════════════

1. Navigate to Dashboard
2. Scroll to the bottom of the page
3. Look for "Webhook Log Console" section
4. Click the [Show Tester] button (top-right of console)
5. Modal dialog opens with testing options


🔷 INTERFACE LAYOUT
═════════════════════════════════════════════════════════════════════════════

┌─────────────────────────────────────────────────────────────┐
│  📨 Message Tester                                      [✕]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  📩 TEST INBOUND MESSAGE                                   │
│  ┌────────────────────────────────────────────────────┐    │
│  │ Webhook Simulation                                 │    │
│  │                                                    │    │
│  │ Sender Phone Number                               │    │
│  │ [+1234567890________________]                      │    │
│  │                                                    │    │
│  │ Message Content                                   │    │
│  │ [________________________                          │    │
│  │  Type a test message...                          │    │
│  │  _________________________]  (3 lines tall)       │    │
│  │                                                    │    │
│  │ [Send Inbound Message]                            │    │
│  │                                                    │    │
│  │ ℹ Note: This simulates a webhook payload from    │    │
│  │   WhatsApp API as if a customer sent a message.   │    │
│  └────────────────────────────────────────────────────┘    │
│                                                             │
│  📤 TEST OUTBOUND MESSAGE                                  │
│  ┌────────────────────────────────────────────────────┐    │
│  │ Send Test                                          │    │
│  │                                                    │    │
│  │ Recipient Phone Number                            │    │
│  │ [+1234567890________________]                      │    │
│  │                                                    │    │
│  │ Message Content                                   │    │
│  │ [________________________                          │    │
│  │  Type a test message to send...                   │    │
│  │  _________________________]  (3 lines tall)       │    │
│  │                                                    │    │
│  │ [Send Outbound Message]                           │    │
│  │                                                    │    │
│  │ ℹ Note: This sends an actual message via          │    │
│  │   WhatsApp API to the recipient.                  │    │
│  └────────────────────────────────────────────────────┘    │
│                                                             │
│  API Endpoints Reference                                   │
│  ┌────────────────────────────────────────────────────┐    │
│  │ 📩 Inbound: POST /api/webhook/inbound             │    │
│  │ 📤 Outbound: POST /api/messages/send              │    │
│  │ 📊 Status: GET /api/messages/logs                 │    │
│  └────────────────────────────────────────────────────┘    │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                              [Close]                        │
└─────────────────────────────────────────────────────────────┘


🔹 INBOUND MESSAGE TESTING
═════════════════════════════════════════════════════════════════════════════

What It Does:
└─ Simulates a customer sending a message via WhatsApp
└─ Creates a webhook-like payload from the WhatsApp API
└─ Adds the message to the conversation history
└─ Logs the event in the webhook console

When To Use:
└─ Testing your app's message receiving logic
└─ Verifying webhook payload processing
└─ Simulating customer interactions
└─ Debugging message routing and handling
└─ Testing message formatting and parsing
└─ Validating automation triggers

Step-by-Step Example:

1. Open Message Tester
   └─ Click "Show Tester" in Webhook Console footer

2. Fill Inbound Fields
   └─ Sender Phone Number: +1 (555) 123-4567
   └─ Message Content: Hi, can you check my order status?

3. Click "Send Inbound Message"
   └─ Message appears in Chat Workspace as incoming
   └─ Webhook log shows the event
   └─ Delivery status set to "sent"

4. Verify Results
   └─ Message shows in conversation history
   └─ From field shows the phone number
   └─ Green message bubble (inbound style)
   └─ Timestamp matches current time

Expected Result:
┌──────────────────────────────────────────────┐
│ Chat Workspace                               │
├──────────────────────────────────────────────┤
│                                              │
│ 👤 +1 (555) 123-4567     🕐 14:32           │
│ ┌────────────────────────────────────────┐  │
│ │ Hi, can you check my order status?     │  │
│ └────────────────────────────────────────┘  │
│                                              │
└──────────────────────────────────────────────┘

Webhook Console Update:
14:32:4567  endpoint: '/api/webhook/inbound'  [Inbound]  sent | +1 (555) 123...


🔹 OUTBOUND MESSAGE TESTING
═════════════════════════════════════════════════════════════════════════════

What It Does:
└─ Sends a test message to a recipient via WhatsApp API
└─ Displays the message in conversation history
└─ Tracks and shows delivery status
└─ Logs the event in the webhook console

When To Use:
└─ Testing your app's message sending logic
└─ Verifying API connectivity and authentication
└─ Testing message formatting before sending
└─ Simulating customer outreach campaigns
└─ Testing delivery status tracking
└─ Validating message routing and delivery

Step-by-Step Example:

1. Open Message Tester
   └─ Click "Show Tester" in Webhook Console footer

2. Fill Outbound Fields
   └─ Recipient Phone Number: +1 (555) 123-4567
   └─ Message Content: Thank you for your order! It will ship tomorrow.

3. Click "Send Outbound Message"
   └─ Message appears in Chat Workspace as outgoing
   └─ Blue message bubble (outbound style)
   └─ Delivery status shows ✓ (sent)

4. Verify Results
   └─ Message shows in conversation history
   └─ To field shows the phone number
   └─ Right-aligned blue bubble
   └─ Timestamp matches current time
   └─ Webhook logs the event

Expected Result:
┌──────────────────────────────────────────────┐
│ Chat Workspace                               │
├──────────────────────────────────────────────┤
│                                              │
│                        ✓ 14:35               │
│                   ┌────────────────────────┐ │
│                   │ Thank you for your     │ │
│                   │ order! It will ship    │ │
│                   │ tomorrow.              │ │
│                   └────────────────────────┘ │
│                                              │
└──────────────────────────────────────────────┘

Webhook Console Update:
14:35:7890  endpoint: '/api/messages/send'  [Outbound]  sent | +1 (555) 123...


🔹 TESTING WORKFLOW EXAMPLE
═════════════════════════════════════════════════════════════════════════════

Scenario: Testing a customer support automation

Step 1: Simulate Customer Message
├─ Open Message Tester
├─ Sender: +1 (555) 123-4567
├─ Message: "My order isn't working"
├─ Click "Send Inbound Message"
└─ → Message appears in chat

Step 2: Verify Message Processing
├─ Check webhook logs at bottom
├─ Confirm event logged correctly
├─ Verify message formatted properly
└─ → Logs show the inbound event

Step 3: Send Response Message
├─ Open Message Tester again
├─ Recipient: +1 (555) 123-4567
├─ Message: "We'll help! Can you describe the issue?"
├─ Click "Send Outbound Message"
└─ → Response appears in chat

Step 4: Monitor Delivery
├─ Check webhook logs
├─ Verify outbound event logged
├─ Confirm delivery status updates
└─ → Logs show outbound message event

Step 5: Test Follow-up
├─ Wait/refresh to see delivery status update
├─ Verify ✓✓ (delivered) status appears
├─ Check logs for delivery confirmation
└─ → Complete flow tested successfully


📊 WEBHOOK LOG CONSOLE OUTPUT
═════════════════════════════════════════════════════════════════════════════

The webhook console shows formatted logs:

┌────────────────────────────────────────────────────────────┐
│ 📊 JSON Webhook Log Console         [Show Tester]        │
├────────────────────────────────────────────────────────────┤
│ 14:35:7890  endpoint: '/api/messages/send'  status  sent  │
│ 14:34:5678  endpoint: '/api/webhook/inbound'  sent  pend  │
│ 14:32:4567  endpoint: '/api/webhook/inbound'  sent  pend  │
│ 14:28:1234  endpoint: '/JSON webhook Log/Console' delvd  │
│ 14:25:9012  endpoint: '/JSON webhook Log/Console' status │
└────────────────────────────────────────────────────────────┘

Log Format:
[TIME]  endpoint: '[ENDPOINT]'  status | [STATUS]

Where:
- TIME: Hour:Minute:Second timestamp
- ENDPOINT: API endpoint path
- STATUS: Message status (sent, delivered, pending, error)


🎯 BEST PRACTICES
═════════════════════════════════════════════════════════════════════════════

1. Use Real Phone Numbers
   └─ Format as +[country code][area code][number]
   └─ Example: +1 (555) 123-4567 or +13335551234

2. Test Both Directions
   └─ Always test inbound messages first
   └─ Then test outbound responses
   └─ This validates both directions of communication

3. Monitor Logs
   └─ Watch the webhook console while testing
   └─ Verify logs appear for each message
   └─ Check for any error entries

4. Test Different Scenarios
   └─ Short messages
   └─ Long messages
   └─ Messages with special characters
   └─ Messages with emojis

5. Verify Chat Display
   └─ Inbound messages should appear on left (gray)
   └─ Outbound messages should appear on right (blue)
   └─ Timestamps should be accurate
   └─ Delivery status should update

6. Clear Testing Data
   └─ Remember: test messages show in conversation
   └─ They're not persisted to database
   └─ Fresh page load clears test messages

7. Cross-Reference Logs
   └─ Every message should appear in logs
   └─ Verify endpoint is correct
   └─ Check status field for errors


⚠️ IMPORTANT NOTES
═════════════════════════════════════════════════════════════════════════════

1. Test Messages Are Temporary
   └─ Displayed in current session only
   └─ Not saved to database
   └─ Cleared on page refresh
   └─ For demonstration/testing only

2. Phone Number Format
   └─ Use E.164 format for best results
   └─ +[1-3 digit country code][number]
   └─ Example: +1234567890 or +14155552671

3. Webhook Logs
   └─ Shows last 5 messages only
   └─ Scroll to see more (if available)
   └─ Logs are real-time (slight delay possible)

4. API Endpoints
   └─ Inbound: POST /api/webhook/inbound
   └─ Outbound: POST /api/messages/send
   └─ Logs: GET /api/messages/logs

5. Status Indicators
   └─ ✓ = sent (message in queue)
   └─ ✓✓ = delivered (confirmed by provider)
   └─ ⏱ = pending (awaiting response)
   └─ ✗ = failed (error sending)


📝 TROUBLESHOOTING
═════════════════════════════════════════════════════════════════════════════

Issue: Message doesn't appear in chat
├─ Check Message Content field isn't empty
├─ Verify phone number format is correct
├─ Check browser console for errors (F12)
└─ Try sending again

Issue: Webhook log not updating
├─ Click "Show Tester" to refresh modal
├─ Check if console is scrolled
├─ Verify backend is running
└─ Check server logs

Issue: Modal won't open
├─ Scroll to bottom of page
├─ Look for "Webhook Log Console" section
├─ Click exactly on [Show Tester] button
└─ Refresh page if button doesn't work

Issue: Phone number shows as invalid
├─ Use format: +[Country Code][Number]
├─ No spaces or special chars (except +)
├─ Example: +12123456789
└─ Check number length is 10-15 digits


✅ TESTING CHECKLIST
═════════════════════════════════════════════════════════════════════════════

Before considering testing complete:

□ Inbound message appears in chat (gray, left)
□ Inbound message shows in webhook logs
□ Outbound message appears in chat (blue, right)
□ Outbound message shows in webhook logs
□ Message timestamps are accurate
□ Delivery status shows (✓ or ✓✓)
□ Phone numbers display correctly
□ Message content displays correctly
□ No errors in browser console (F12)
□ Logs scroll and show correct entries
□ Modal opens and closes properly
□ Messages clear on page refresh


═════════════════════════════════════════════════════════════════════════════
Message Tester is a powerful tool for validating your WhatsApp message flows!
═════════════════════════════════════════════════════════════════════════════
