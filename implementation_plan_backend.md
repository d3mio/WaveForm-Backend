# Backend Implementation Plan - Notification System

## Objective
Implement backend support for the notification system using Node.js, Express, and MongoDB (Mongoose).

## Changes Implemented

### 1. Database Configuration
- **File**: `backend/src/config/database.js`
- **Action**: Created a database connection module using `mongoose`.
- **Details**: Connects to the URI specified in `MONGO_URI` or defaults to a local instance.

### 2. Server Initialization
- **File**: `backend/src/server.js`
- **Action**: Modified server startup to wait for the database connection.
- **Details**: Imports `connectDB` and wraps `server.listen` in the promise resolution.

### 3. Data Model
- **File**: `backend/src/models/Notification.js`
- **Action**: Defined Mongoose schema for notifications.
- **Fields**: `userId`, `title`, `message`, `type`, `isRead`, `category`, `createdAt`.

### 4. Service Layer
- **File**: `backend/src/services/notificationService.js`
- **Action**: Implemented business logic for notifications.
- **Methods**:
    - `sendNotification`: Creates a notification in DB and simulates push.
    - `getNotifications`: Retrieves user notifications sorted by date.
    - `markAsRead`: Updates a single notification.
    - `markAllAsRead`: Updates all unread notifications for a user.
    - `deleteNotification`: Removes a notification.

### 5. Controller Layer
- **File**: `backend/src/controllers/notificationController.js`
- **Action**: Implemented request handlers.
- **Details**: Handles HTTP requests, extracting parameters and calling service methods.

### 6. API Routes
- **File**: `backend/src/routes/notificationRoutes.js`
- **Action**: Defined REST API endpoints.
- **Endpoints**:
    - `GET /`: Get all notifications.
    - `POST /send`: Create a notification.
    - `PUT /:id/read`: Mark one as read.
    - `PUT /read-all`: Mark all as read.
    - `DELETE /:id`: Delete a notification.

### 7. Cleanup
- **Action**: Removed redundant `backend/src/services/notification/` directory.

## Prerequisities
- Ensure MongoDB is running locally or provide a connection string in `.env` file as `MONGO_URI`.
