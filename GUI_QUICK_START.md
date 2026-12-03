# Quick Start Guide - New GUI

## Installation & Build

```bash
# Install dependencies (if not done yet)
npm install

# Build the frontend
cd frontend
npm run build

# Or run in development mode
npm run dev
```

## Accessing the New GUI

1. Navigate to `http://localhost:5173` (or your configured frontend URL)
2. Login with your admin credentials
3. You'll see the new dashboard automatically

## Main Components Overview

### Left Sidebar
- **Dark Navigation Menu**: Contains all main sections
- **Icons**: Each item has a memorable emoji icon
- **Active Highlight**: Current page is highlighted in green
- **Logout**: Bottom button to log out

### Message List (Left-Center)
- **Search Box**: Find contacts by name or message content
- **Contact List**: Shows all conversations sorted by most recent
- **Unread Badge**: Blue bubble shows number of unread messages
- **Last Message Preview**: See a snippet of the latest message
- **Click to Select**: Choose a contact to view their full conversation

### Active Chat Workspace (Center)
- **Contact Header**: Shows name and online status
- **Message History**: All messages between you and the contact
- **Message Bubbles**: 
  - Incoming (gray, left-aligned)
  - Outgoing (blue, right-aligned)
- **Delivery Status**: Shows ✓ (sent), ✓✓ (delivered), or ⏱ (pending)
- **Input Area**: Type messages and send with the Send button
- **Emoji Support**: Click the 😊 button to add emoji

### CRM Contact Sidebar (Right)
- **Contact Avatar**: Profile picture
- **Contact Info**: Name, phone, email, company
- **Tags**: Color-coded tags (VIP, New Client, etc.)
- **Automation**: Shows active workflows for this contact
- **Notes**: Internal notes about the contact

### Webhook Console (Bottom)
- **API Logs**: Shows latest webhook events
- **Color Coding**: Different colors for different log types
- **Show Tester Button**: Opens the message testing panel

## Testing Messages

### Opening the Message Tester

1. Look at the bottom of the screen in the Webhook Console
2. Click the **"Show Tester"** button
3. A modal dialog will open with testing options

### Testing Inbound Messages

This simulates a customer sending a message:

1. Enter the **Sender Phone Number** (e.g., +1234567890)
2. Type the **Message Content** in the text area
3. Click **"Send Inbound Message"**
4. The message will appear in the chat as if the customer sent it
5. The webhook console will log the event

**Use Case**: Test your app's ability to receive and handle customer messages

### Testing Outbound Messages

This simulates sending a message to a customer:

1. Enter the **Recipient Phone Number** (e.g., +1234567890)
2. Type the **Message Content** in the text area
3. Click **"Send Outbound Message"**
4. The message will appear in the chat as if you sent it
5. The webhook console will log the event

**Use Case**: Test your app's ability to send messages to customers

## Workflow Example

### Scenario: Responding to a Customer

1. **Login** → You see the dashboard
2. **Search** → Type customer name in the Message List search box
3. **Select** → Click on their conversation
4. **View** → See full conversation history in Chat Workspace
5. **Review** → Check their details in CRM Sidebar (tags, notes, automations)
6. **Reply** → Type message in the input area
7. **Send** → Click Send button
8. **Monitor** → See delivery status update in webhook console

### Scenario: Testing a New Webhook Integration

1. **Open Dashboard** → Navigate to the main page
2. **Show Tester** → Click "Show Tester" button
3. **Test Inbound** → Simulate a customer message with test data
4. **Verify** → Check logs at the bottom to confirm webhook was processed
5. **Test Outbound** → Simulate sending a message
6. **Verify** → Confirm message appears in chat and logs show success

## Features at a Glance

| Feature | Location | Purpose |
|---------|----------|---------|
| Navigation | Left Sidebar | Access different sections of the app |
| Search | Message List (top) | Find specific conversations quickly |
| Conversations | Message List (main) | Browse all active conversations |
| Chat | Center Area | View and manage individual conversations |
| Contact Info | Right Sidebar | View customer CRM data |
| API Logs | Bottom | Monitor webhook activity in real-time |
| Message Testing | Modal (from logs footer) | Test inbound/outbound message flows |

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| Enter | Send message in chat |
| Shift+Enter | New line in message input |
| Escape | Close modal dialogs |

## Tips & Tricks

1. **Search is Case-Insensitive**: Find "alice" or "ALICE" - both work
2. **Unread Counts**: Click a contact to mark messages as read
3. **Message Status**: Watch the checkmarks update in real-time
4. **Emoji Input**: Click the 😊 button to easily add emojis to messages
5. **Phone Number Format**: Use E.164 format for best results (+1234567890)
6. **Testing Multiple Contacts**: Use different phone numbers in the tester
7. **Logs Auto-Scroll**: Webhook logs show the latest 5 entries

## Troubleshooting

### No messages showing up?
- Check that message logs exist in the backend
- Verify API connection is working (green indicator at top)
- Try refreshing the page

### Message not sending?
- Ensure you have selected a contact
- Check that message text is not empty
- Verify backend API is running

### Webhook logs not appearing?
- Messages must pass through the backend to generate logs
- Use the Message Tester to simulate webhook events
- Check browser console for any JavaScript errors

### Contact details not showing?
- Select a contact from the message list first
- CRM sidebar displays info for selected contact
- If empty, contact may not have saved details yet

## Support

For issues or questions:
1. Check the console logs (F12 → Console tab)
2. Review the webhook console for API errors
3. Check backend server logs
4. Refer to `GUI_UPDATE_DOCUMENTATION.md` for technical details

## Next Steps

- Explore all sidebar navigation options
- Test the message flows with the Message Tester
- Try different contacts and see conversations
- Experiment with sending messages
- Monitor the webhook logs during activity

Enjoy using the new dashboard! 🚀
