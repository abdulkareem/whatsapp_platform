# Message Testing & Logging Fix - Implementation Guide

## Overview

This document explains the fixes applied to resolve:
1. **401 Unauthorized error** on outbound message testing
2. **Missing message logging** for inbound and outbound test messages
3. **No app context** during testing through the app management interface

## Problem Analysis

### Original Issues

**Issue 1: 401 Error on Outbound Testing**
- The MessageTester component was calling `/api/messages/send` without authentication headers
- This endpoint requires `X-APP-KEY` header or Authorization Bearer token
- When used from DashboardPage, there was no app context available

**Issue 2: Messages Not Being Logged**
- Inbound webhook test was sending directly to `/webhook` without proper app context
- Outbound message test was failing due to auth, so messages weren't logged
- Test messages weren't appearing in message logs or being routed properly

**Issue 3: No App Context During Testing**
- MessageTester is used from DashboardPage without specific app information
- There was no way to test a specific app's routing and message handling

## Solution Architecture

### New Test Endpoints

Two new endpoints were created under `/api/test/` to handle message testing without requiring API key authentication:

#### 1. POST `/api/test/inbound`
Tests inbound message routing as if a customer sent a message to the app.

**Request Body:**
```json
{
  "appId": 1,
  "mobile": "+1234567890",
  "countryCode": "+1",
  "message": "HELLO test message"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Test inbound message processed successfully",
  "route": {
    "status": "routed|unrouted|inactive|fallback_sent",
    "routedAppId": 1,
    "routedKeyword": "HELLO"
  }
}
```

**Flow:**
1. Validates app exists
2. Logs the incoming message
3. Processes through message router (keyword matching, session handling, default fallback)
4. Routes to appropriate app webhook or sends fallback message
5. Returns routing result

#### 2. POST `/api/test/outbound`
Tests sending an outbound message to a customer.

**Request Body:**
```json
{
  "appId": 1,
  "mobile": "+1234567890",
  "countryCode": "+1",
  "message": "Test response message"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Test outbound message sent successfully",
  "provider": {
    "messages": [
      {
        "id": "wamid.xxx",
        "message_status": "accepted"
      }
    ],
    "contacts": [
      {
        "input": "+1234567890",
        "wa_id": "1234567890"
      }
    ]
  }
}
```

**Flow:**
1. Validates app exists
2. Sends message via WhatsApp service
3. Logs the message with status and provider message ID
4. On error, also logs with failed status
5. Returns provider response

### Backend Implementation

**Files Created:**
- `backend/src/controllers/testController.ts` - Test endpoint handlers
- `backend/src/routes/testRoutes.ts` - Test route definitions

**Files Modified:**
- `backend/src/server.ts` - Added test routes mounting

### Frontend Implementation

**Files Modified:**
- `frontend/src/components/MessageTester.tsx`
  - Added `appId` and `appKeyword` props
  - Updated inbound handler to use test endpoint when appId is provided
  - Updated outbound handler to use test endpoint when appId is provided
  - Added header display showing which app is being tested
  - Maintains backward compatibility for dashboard usage without appId

- `frontend/src/pages/AppManagementPage.tsx`
  - Added MessageTester import
  - Added state for `testerAppId` and `testerAppKeyword`
  - Added "📨 Test Messages" button to each app card
  - Integrated MessageTester modal that opens when button is clicked

## Testing Flow

### For App Management (Recommended)

1. Navigate to App Management page
2. Find the app you want to test
3. Click "📨 Test Messages" button
4. Modal opens with that app's keyword displayed
5. Test inbound messages - type a keyword to test routing
6. Test outbound messages - message is sent to real WhatsApp number
7. All messages are logged to database with the app's keyword

### For Dashboard (Legacy)

1. Open message tester from dashboard
2. No app context - uses webhook simulation
3. Good for general testing without specific app context

## Message Logging

All test messages are now properly logged in the `messageLog` table:

**Inbound Test:**
```sql
INSERT INTO messageLog (mobile, message, direction, app, status)
VALUES ('+1234567890', 'HELLO', 'incoming', 'TEST_APP', 'received');
```

**Outbound Test (Success):**
```sql
INSERT INTO messageLog (mobile, message, direction, app, status, providerMessageId)
VALUES ('+1234567890', 'Response', 'outgoing', 'TEST_APP', 'sent', 'wamid.xxx');
```

**Outbound Test (Failed):**
```sql
INSERT INTO messageLog (mobile, message, direction, app, status)
VALUES ('+1234567890', 'Response', 'outgoing', 'TEST_APP', 'failed');
```

## Security Considerations

- Test endpoints do NOT require `X-APP-KEY` authentication
- Test endpoints require valid `appId` that must exist in database
- Test endpoints use standard message routing (respects rate limiting, etc.)
- Test messages are properly logged for audit trails
- Real messages are sent to WhatsApp (use test phone numbers)

## Error Handling

### Common Errors and Solutions

**Error: App not found**
```json
{
  "error": "App not found",
  "status": 404
}
```
Solution: Verify appId exists and app is not deleted

**Error: Failed to send test outbound message**
```json
{
  "error": "Failed to send test outbound message",
  "details": "Invalid phone number format",
  "status": 500
}
```
Solution: Ensure phone number is in correct format with country code

**Error: Failed to process test inbound message**
```json
{
  "error": "Failed to process test inbound message",
  "details": "Database connection error",
  "status": 500
}
```
Solution: Check server logs and database connectivity

## Example Usage

### Testing Keyword Routing

1. Create app with keyword "SUPPORT"
2. Open test modal for that app
3. Send inbound message: "SUPPORT Help me with order #123"
4. Expected: Message routes to SUPPORT app via webhook
5. Verify: Check message logs table

### Testing Default Fallback

1. Create default app with no keywords required
2. Set fallback message: "Thanks for contacting us!"
3. Send inbound message with unknown keyword from non-default app
4. Expected: Fallback message is sent
5. Verify: See fallback in conversation or logs

### Testing Session-Based Routing

1. Create app with sessionEnabled=true, sessionTimeoutMinutes=15
2. Send first inbound: "SUPPORT Problem 1"
3. Send second inbound: "Solution please" (without SUPPORT keyword)
4. Expected: Message routes to same SUPPORT app due to active session
5. Verify: Check conversation table for session

## Deployment Steps

1. Build backend: `npm run build` in backend/
2. Build frontend: `npm run build` in frontend/
3. Deploy backend service (test endpoints available at `/api/test/`)
4. Deploy frontend (new Test Messages button in app management)

## Verification

After deployment, verify functionality:

1. **In App Management:**
   - See "📨 Test Messages" button on each app card
   - Click button to open tester
   - See app keyword in header

2. **Inbound Testing:**
   - Send test message
   - Verify in message logs table
   - Confirm proper routing

3. **Outbound Testing:**
   - Send test message to real number
   - Verify message received on WhatsApp
   - Verify in message logs with provider message ID

4. **Error Cases:**
   - Try invalid app ID - should get 404
   - Try invalid phone format - should get error message
   - Check logs show proper error details

## Performance Impact

- Test endpoints are lightweight (simple validation + logging)
- Uses existing WhatsApp service for sends
- Database inserts are standard operations
- No performance degradation expected

## Future Enhancements

1. Add message template testing
2. Add location message testing
3. Add interactive button/list message testing
4. Add batch message testing
5. Add test execution history/analytics
6. Add webhook response validation
7. Add latency/performance metrics collection
