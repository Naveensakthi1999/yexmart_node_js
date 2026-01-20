const admin = require('../config/firebase');

exports.getToken = async (req, res, next) => {
    try {
        if (admin.apps.length === 0) {
            return res.status(503).json({
                success: false,
                message: 'Chat service unavailable (Firebase not configured)'
            });
        }

        const userId = req.auth.user_id.toString();

        const additionalClaims = {
            email: req.auth.email,
            role: req.auth.role
        };

        const token = await admin.auth().createCustomToken(userId, additionalClaims);

        res.status(200).json({
            success: true,
            token: token
        });

    } catch (error) {
        console.error('Error generating Firebase token:', error);
        next(error);
    }
};

exports.sendMessage = async (req, res, next) => {
    try {
        if (admin.apps.length === 0) {
            return res.status(503).json({
                success: false,
                message: 'Chat service unavailable'
            });
        }

        const { chatId, message } = req.body;
        const senderId = req.auth.user_id.toString();

        if (!chatId || !message) {
            return res.status(400).json({
                success: false,
                message: 'chatId and message are required'
            });
        }

        const db = admin.firestore();
        const messageData = {
            senderId: senderId,
            message: message,
            createdAt: admin.firestore.FieldValue.serverTimestamp()
        };

        const docRef = await db.collection('chats')
            .doc(chatId)
            .collection('messages')
            .add(messageData);

        res.status(200).json({
            success: true,
            message: 'Message sent successfully',
            data: {
                messageId: docRef.id,
                ...messageData
            }
        });
    } catch (error) {
        console.error('Error sending message:', error);
        next(error);
    }
};

exports.getMessages = async (req, res, next) => {
    try {
        if (admin.apps.length === 0) {
            return res.status(503).json({
                success: false,
                message: 'Chat service unavailable'
            });
        }

        const { chatId } = req.params;

        if (!chatId) {
            return res.status(400).json({
                success: false,
                message: 'chatId is required'
            });
        }

        const db = admin.firestore();
        const messagesSnapshot = await db.collection('chats')
            .doc(chatId)
            .collection('messages')
            .orderBy('createdAt', 'asc')
            .get();

        const messages = [];
        messagesSnapshot.forEach(doc => {
            messages.push({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt ? doc.data().createdAt.toDate() : null // Handle client compatibility
            });
        });

        res.status(200).json({
            success: true,
            data: messages
        });
    } catch (error) {
        console.error('Error getting messages:', error);
        next(error);
    }
};

exports.getChatList = async (req, res, next) => {
    try {
        if (admin.apps.length === 0) {
            return res.status(503).json({
                success: false,
                message: 'Chat service unavailable'
            });
        }

        const userId = req.auth.user_id.toString();
        const db = admin.firestore();

        // Query chats where the user is a participant
        // Note: usage of 'array-contains' requires 'participants' array in the chat document
        const chatsSnapshot = await db.collection('chats')
            .where('participants', 'array-contains', userId)
            // .orderBy('lastMessageTime', 'desc') // Requires composite index, valid later
            .get();

        const chats = [];
        chatsSnapshot.forEach(doc => {
            const data = doc.data();
            chats.push({
                id: doc.id,
                ...data,
                lastMessageTime: data.lastMessageTime ? data.lastMessageTime.toDate() : null
            });
        });

        res.status(200).json({
            success: true,
            data: chats
        });
    } catch (error) {
        console.error('Error getting chat list:', error);
        next(error);
    }
};

exports.startChat = async (req, res, next) => {
    try {
        if (admin.apps.length === 0) {
            return res.status(503).json({
                success: false,
                message: 'Chat service unavailable'
            });
        }

        const { recipientId } = req.body;
        const senderId = req.auth.user_id.toString();

        if (!recipientId) {
            return res.status(400).json({
                success: false,
                message: 'recipientId is required'
            });
        }

        const db = admin.firestore();
        // Check if chat already exists
        // Ideally we would query for exact participants match.
        // For simplicity/NoSQL patterns, checking a composite key or array-contains can be complex.
        // We will just create a new one or find one loosely. 
        // A better approach for 1-on-1: ID = sorted(ids).join('_')

        const participants = [senderId, recipientId.toString()].sort();
        const docId = participants.join('_');

        const chatDocRef = db.collection('chats').doc(docId);
        const chatDoc = await chatDocRef.get();

        if (!chatDoc.exists) {
            await chatDocRef.set({
                participants: participants,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                lastMessage: "",
                lastMessageTime: admin.firestore.FieldValue.serverTimestamp()
            });
        }

        res.status(200).json({
            success: true,
            chatId: docId,
            message: 'Chat started/retrieved'
        });

    } catch (error) {
        console.error('Error starting chat:', error);
        next(error);
    }
};
