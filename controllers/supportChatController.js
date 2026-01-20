const { SupportChat, SupportChatMessage, SupportAgent, User } = require("../models");
const { SERVER_ERROR } = require("../utils/errorMessage");
const { STATUS_CODE } = require("../utils/utility");
const routeHandler = require("../utils/routeHandler");
const { isNull } = require("../utils/validation");
const { sendAppError } = require("../utils/appError");
const { Op } = require("sequelize");

// --- User/Guest Chat Controllers ---

const startChat = routeHandler(async (req, res, extras) => {
    const { user_name, user_email, help_page_url, help_category, issue_description, priority } = req.body;
    const user_id = req.auth ? req.auth.user_id : null;

    const { hasNull } = isNull([user_name, user_email]);
    if (hasNull) {
        return sendAppError(extras, "Name and Email are required", STATUS_CODE.BAD_REQUEST);
    }

    try {
        const chat = await SupportChat.create({
            user_id,
            user_name,
            user_email,
            help_page_url,
            help_category,
            issue_description,
            priority: priority || 'Medium',
            status: 'pending',
            created_by: user_id
        }, { transaction: extras.transaction });

        return res.sendRes(chat, { message: "Support chat initiated", status: STATUS_CODE.CREATED });
    } catch (error) {
        return sendAppError(extras, error.message || SERVER_ERROR, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
});

const sendMessage = routeHandler(async (req, res, extras) => {
    const { chat_id, message_content, sender_type, attachments } = req.body;

    // In a real app, we'd verify the user belongs to the chat or is an agent
    const { hasNull } = isNull([chat_id, message_content, sender_type]);
    if (hasNull) {
        return sendAppError(extras, "Chat ID, content, and sender type are required", STATUS_CODE.BAD_REQUEST);
    }

    try {
        const chat = await SupportChat.findOne({ where: { chat_id } });
        if (!chat) {
            return sendAppError(extras, "Chat not found", STATUS_CODE.NOT_FOUND);
        }

        const message = await SupportChatMessage.create({
            chat_id,
            sender_type,
            message_content,
            attachments,
            created_by: req.auth ? req.auth.user_id : null
        }, { transaction: extras.transaction });

        return res.sendRes(message, { message: "Message sent", status: STATUS_CODE.CREATED });
    } catch (error) {
        return sendAppError(extras, error.message || SERVER_ERROR, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
});

const getChatMessages = routeHandler(async (req, res, extras) => {
    const { chat_id } = req.params;

    try {
        const messages = await SupportChatMessage.findAll({
            where: { chat_id },
            order: [["created_at", "ASC"]]
        });

        return res.sendRes(messages, { status: STATUS_CODE.OK });
    } catch (error) {
        return sendAppError(extras, error.message || SERVER_ERROR, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
}, false);

// --- Admin/Agent Dashboard Controllers ---

const getAllChats = routeHandler(async (req, res, extras) => {
    try {
        const { status } = req.query;
        const where = {};
        if (status) {
            where.status = status;
        }

        const data = await SupportChat.findAll({
            where,
            include: [
                { model: SupportAgent, as: 'agent', include: [{ model: User, as: 'user', attributes: ['fullname'] }] }
            ],
            order: [["created_at", "DESC"]],
            ...req.paginate
        });

        return res.sendRes(data, {
            ...req.meta,
            total: await SupportChat.count({ where }),
            status: STATUS_CODE.OK
        });
    } catch (error) {
        return sendAppError(extras, error.message || SERVER_ERROR, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
}, false);

const resolveChat = routeHandler(async (req, res, extras) => {
    const { chat_id } = req.params;

    try {
        const chat = await SupportChat.findOne({ where: { chat_id } });
        if (!chat) {
            return sendAppError(extras, "Chat not found", STATUS_CODE.NOT_FOUND);
        }

        await chat.update({
            status: 'resolved',
            resolved_at: new Date(),
            updated_by: req.auth.user_id
        }, { transaction: extras.transaction });

        return res.sendRes(chat, { message: "Chat marked as resolved", status: STATUS_CODE.OK });
    } catch (error) {
        return sendAppError(extras, error.message || SERVER_ERROR, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
});

const assignAgent = routeHandler(async (req, res, extras) => {
    const { chat_id } = req.params;
    const { agent_id } = req.body;

    try {
        const chat = await SupportChat.findOne({ where: { chat_id } });
        const agent = await SupportAgent.findOne({ where: { agent_id } });

        if (!chat || !agent) {
            return sendAppError(extras, "Chat or Agent not found", STATUS_CODE.NOT_FOUND);
        }

        await chat.update({
            agent_id,
            status: 'active',
            updated_by: req.auth.user_id
        }, { transaction: extras.transaction });

        return res.sendRes(chat, { message: "Agent assigned to chat", status: STATUS_CODE.OK });
    } catch (error) {
        return sendAppError(extras, error.message || SERVER_ERROR, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
});

module.exports = {
    startChat,
    sendMessage,
    getChatMessages,
    getAllChats,
    resolveChat,
    assignAgent
};
