require('dotenv').config();
const express = require('express');
const app = express();
const path = require('path');

// Import routes
const authRoutes = require('./routes/auth.routes');
const usersRoutes = require('./routes/users.routes');
const booksRoutes = require('./routes/books.routes');
const borrowsRoutes = require('./routes/borrows.routes');
const reviewsRoutes = require('./routes/reviews.routes');
const categoriesRoutes = require('./routes/categories.routes');
const reservationsRoutes = require('./routes/reservations.routes');
const finesRoutes = require('./routes/fines.routes');
const notificationsRoutes = require('./routes/notifications.routes');

// NEW: Simple additions
const wishlistsRoutes = require('./routes/wishlists.routes');
const readingProgressRoutes = require('./routes/readingProgress.routes');

const errorMiddleware = require('./middlewares/error.middleware');

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/books', booksRoutes);
app.use('/api/borrows', borrowsRoutes);
app.use('/api/reviews', reviewsRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/reservations', reservationsRoutes);
app.use('/api/fines', finesRoutes);
app.use('/api/notifications', notificationsRoutes);

// NEW routes
app.use('/api/wishlists', wishlistsRoutes);
app.use('/api/reading-progress', readingProgressRoutes);

// Root endpoint
app.get('/', (req, res) => res.json({ 
  message: 'Library API v2.5',
  endpoints: {
    auth: '/api/auth',
    users: '/api/users',
    books: '/api/books',
    borrows: '/api/borrows',
    reviews: '/api/reviews',
    categories: '/api/categories',
    reservations: '/api/reservations',
    fines: '/api/fines',
    notifications: '/api/notifications',
    wishlists: '/api/wishlists',              
    readingProgress: '/api/reading-progress'   
  }
}));

// Error handling
app.use(errorMiddleware);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Library API v2.5 running on port ${PORT}`));