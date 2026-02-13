# Backend Setup Guide for Real-Time Chat

## 🎯 Quick Setup

### 1. Install Dependencies

```bash
cd backend
npm install socket.io express mongoose
```

### 2. Create WebSocket Handler

Create `/backend/src/websocket/chatHandler.js`:

```javascript
const chatHandler = (io) => {
    io.on('connection', (socket) => {
        console.log('User connected:', socket.id);

        // Join a group room
        socket.on('join_group', ({ groupId }) => {
            socket.join(groupId);
            console.log(`User ${socket.id} joined group ${groupId}`);
        });

        // Leave a group room
        socket.on('leave_group', ({ groupId }) => {
            socket.leave(groupId);
            console.log(`User ${socket.id} left group ${groupId}`);
        });

        // Send message
        socket.on('send_message', async (data) => {
            const { groupId, text, sender, replyTo, image, isVoice } = data;
            
            // Save to database
            const message = {
                id: Date.now().toString(),
                groupId,
                text,
                sender,
                replyTo,
                image,
                isVoice,
                timestamp: Date.now(),
                read: false
            };

            // TODO: Save to your database
            // await Message.create(message);

            // Broadcast to all users in the group
            io.to(groupId).emit('new_message', message);
        });

        // Typing indicator
        socket.on('typing', ({ groupId, isTyping }) => {
            socket.to(groupId).emit(isTyping ? 'user_typing' : 'user_stopped_typing', {
                groupId,
                userId: socket.userId,
                userName: socket.userName
            });
        });

        // React to message
        socket.on('react_message', ({ groupId, messageId, reaction }) => {
            // TODO: Save reaction to database
            
            io.to(groupId).emit('message_reaction', {
                groupId,
                messageId,
                reaction
            });
        });

        // Delete message
        socket.on('delete_message', ({ groupId, messageId }) => {
            // TODO: Delete from database
            
            io.to(groupId).emit('message_deleted', {
                groupId,
                messageId
            });
        });

        // Mark messages as read
        socket.on('mark_read', ({ groupId, messageIds }) => {
            // TODO: Update database
            
            io.to(groupId).emit('messages_read', {
                groupId,
                messageIds,
                userId: socket.userId
            });
        });

        // Disconnect
        socket.on('disconnect', () => {
            console.log('User disconnected:', socket.id);
        });
    });
};

module.exports = chatHandler;
```

### 3. Update Server File

Update `/backend/src/server.js` or `/backend/src/index.js`:

```javascript
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const chatHandler = require('./websocket/chatHandler');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: '*', // Update with your frontend URL in production
        methods: ['GET', 'POST']
    }
});

// Middleware
app.use(express.json());

// WebSocket authentication middleware
io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    
    if (!token) {
        return next(new Error('Authentication error'));
    }
    
    // TODO: Verify JWT token
    // const user = verifyToken(token);
    // socket.userId = user.id;
    // socket.userName = user.name;
    
    next();
});

// Setup chat handler
chatHandler(io);

// REST API routes
app.get('/api/groups/:groupId/messages', async (req, res) => {
    const { groupId } = req.params;
    const { limit = 50, before, after } = req.query;
    
    // TODO: Fetch from database
    const messages = [];
    
    res.json(messages);
});

app.post('/api/groups/:groupId/messages', async (req, res) => {
    const { groupId } = req.params;
    const { text, replyTo, image, isVoice } = req.body;
    
    // TODO: Save to database
    const message = {
        id: Date.now().toString(),
        groupId,
        text,
        replyTo,
        image,
        isVoice,
        timestamp: Date.now(),
        read: false
    };
    
    res.json(message);
});

app.delete('/api/groups/:groupId/messages/:messageId', async (req, res) => {
    const { groupId, messageId } = req.params;
    
    // TODO: Delete from database
    
    res.json({ success: true });
});

app.post('/api/groups/:groupId/messages/:messageId/reactions', async (req, res) => {
    const { groupId, messageId } = req.params;
    const { reaction } = req.body;
    
    // TODO: Save reaction to database
    
    res.json({ success: true });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
```

### 4. Database Models (MongoDB Example)

Create `/backend/src/models/Message.js`:

```javascript
const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    groupId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Group',
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    text: {
        type: String,
        required: true
    },
    replyTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Message'
    },
    image: String,
    isVoice: {
        type: Boolean,
        default: false
    },
    reactions: [{
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        reaction: String
    }],
    readBy: [{
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        readAt: {
            type: Date,
            default: Date.now
        }
    }]
}, {
    timestamps: true
});

module.exports = mongoose.model('Message', messageSchema);
```

### 5. Environment Variables

Add to `/backend/.env`:

```bash
PORT=3000
MONGODB_URI=mongodb://localhost:27017/waveform
JWT_SECRET=your-secret-key
```

### 6. Start Server

```bash
cd backend
npm run dev
```

## 🧪 Testing

### Test WebSocket Connection

```javascript
// In browser console or Node.js
const io = require('socket.io-client');
const socket = io('http://localhost:3000', {
    auth: { token: 'your-jwt-token' }
});

socket.on('connect', () => {
    console.log('Connected!');
    
    // Join a group
    socket.emit('join_group', { groupId: 'test-group-123' });
    
    // Send a message
    socket.emit('send_message', {
        groupId: 'test-group-123',
        text: 'Hello World!',
        sender: 'Test User'
    });
});

socket.on('new_message', (message) => {
    console.log('New message:', message);
});
```

### Test REST API

```bash
# Get messages
curl http://localhost:3000/api/groups/test-group-123/messages

# Send message
curl -X POST http://localhost:3000/api/groups/test-group-123/messages \
  -H "Content-Type: application/json" \
  -d '{"text":"Hello from API!"}'

# Delete message
curl -X DELETE http://localhost:3000/api/groups/test-group-123/messages/msg-123

# React to message
curl -X POST http://localhost:3000/api/groups/test-group-123/messages/msg-123/reactions \
  -H "Content-Type: application/json" \
  -d '{"reaction":"❤️"}'
```

## ✅ Checklist

- [ ] Socket.IO installed
- [ ] WebSocket handler created
- [ ] Server updated with Socket.IO
- [ ] Authentication middleware added
- [ ] REST API endpoints created
- [ ] Database models defined
- [ ] Environment variables configured
- [ ] Server running on port 3000
- [ ] WebSocket connection tested
- [ ] REST API tested

## 🔒 Security Notes

1. **Always verify JWT tokens** in WebSocket middleware
2. **Validate user permissions** before allowing actions
3. **Sanitize user input** to prevent XSS/injection
4. **Rate limit** WebSocket events to prevent abuse
5. **Use HTTPS/WSS** in production
6. **Set proper CORS** origins

## 📝 Next Steps

1. Implement actual database operations
2. Add JWT authentication
3. Add user permissions checks
4. Implement file upload for images
5. Add message pagination
6. Add search functionality
7. Deploy to production

---

**Backend is now ready for real-time chat!** 🚀
