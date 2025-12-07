const Notification = require('../models/notification.model');

async function getUserNotifications(req, res, next) {
  try {
    const user_id = req.user.id;
    
    const notifications = await Notification.findByUserId(user_id);
    const unreadCount = await Notification.getUnreadCount(user_id);

    res.json({
      notifications,
      unread_count: unreadCount
    });
  } catch (err) {
    next(err);
  }
}

async function markAsRead(req, res, next) {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    const notification = await Notification.markAsRead(id, user_id);
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    res.json(notification);
  } catch (err) {
    next(err);
  }
}

async function markAllAsRead(req, res, next) {
  try {
    const user_id = req.user.id;
    await Notification.markAllAsRead(user_id);
    res.json({ message: 'All notifications marked as read' });
  } catch (err) {
    next(err);
  }
}

async function deleteNotification(req, res, next) {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    const notification = await Notification.deleteById(id, user_id);
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    res.json({ message: 'Notification deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getUserNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification
};