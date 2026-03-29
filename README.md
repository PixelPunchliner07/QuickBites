# QuickBites - Food Delivery Platform

A comprehensive MERN stack food delivery application similar to Zomato, featuring four different access panels: User, Restaurant Owner, Rider, and Admin.

![QuickBites Logo](https://via.placeholder.com/150x150/FF6B35/FFFFFF?text=QB)

## Features

### User Panel
- Browse restaurants and filter by cuisine, rating, location
- View restaurant details, menus, and reviews
- Add items to cart with variants and addons
- Multiple payment options (COD, Card, UPI, Wallet)
- Real-time order tracking
- Order history and ratings
- Save favorite restaurants
- Multiple delivery addresses

### Restaurant Owner Panel
- Restaurant profile management
- Menu management (add, edit, delete items)
- Order management with status updates
- Analytics dashboard (revenue, orders, top items)
- Real-time order notifications

### Rider/Delivery Partner Panel
- Online/offline status toggle
- Accept delivery requests
- Real-time location tracking
- Earnings tracking
- Delivery history
- Rating system

### Admin Panel
- Dashboard with platform statistics
- User management
- Restaurant approvals
- Rider verifications
- Order monitoring
- Category management
- Platform analytics

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Socket.io** - Real-time communication
- **Stripe** - Payment processing
- **Cloudinary** - Image uploads
- **Multer** - File handling

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **Axios** - HTTP client
- **Socket.io-client** - Real-time updates
- **React Router** - Navigation

## Project Structure

```
quickbites/
├── backend/                 # Node.js + Express API
│   ├── models/             # MongoDB schemas
│   ├── routes/             # API routes
│   ├── middleware/         # Auth, validation, error handling
│   ├── controllers/        # Route controllers
│   ├── utils/              # Utility functions
│   └── server.js           # Entry point
│
└── frontend/               # React + Vite app
    ├── src/
    │   ├── components/     # Reusable components
    │   ├── pages/          # Page components
    │   │   ├── auth/       # Login, Register
    │   │   ├── restaurant/ # Restaurant dashboard
    │   │   ├── rider/      # Rider dashboard
    │   │   └── admin/      # Admin dashboard
    │   ├── contexts/       # React contexts
    │   ├── services/       # API services
    │   ├── types/          # TypeScript types
    │   └── layouts/        # Layout components
    └── package.json
```

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone https://github.com/yourusername/quickbites.git
cd quickbites
```

2. Install backend dependencies
```bash
cd backend
npm install
```

3. Configure environment variables
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Start the backend server
```bash
npm run dev
```

5. Install frontend dependencies
```bash
cd ../frontend
npm install
```

6. Configure frontend environment
```bash
cp .env.example .env
# Edit .env with your API URL
```

7. Start the frontend development server
```bash
npm run dev
```

### Environment Variables

#### Backend (.env)
```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/quickbites
JWT_SECRET=your-super-secret-key
JWT_EXPIRE=30d
FRONTEND_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
STRIPE_SECRET_KEY=sk_test_your-key
STRIPE_WEBHOOK_SECRET=whsec_your-secret
```

#### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/rider/register` - Rider registration
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/update-profile` - Update profile

### Users
- `GET /api/users/addresses` - Get addresses
- `POST /api/users/addresses` - Add address
- `GET /api/users/favorites` - Get favorites
- `GET /api/users/orders` - Get orders
- `GET /api/users/cart` - Get cart
- `POST /api/users/cart` - Add to cart

### Restaurants
- `GET /api/restaurants` - List restaurants
- `GET /api/restaurants/:id` - Get restaurant
- `POST /api/restaurants` - Create restaurant
- `GET /api/restaurants/:id/menu` - Get menu
- `GET /api/restaurants/:id/orders` - Get orders
- `GET /api/restaurants/:id/analytics` - Get analytics

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders/:id` - Get order
- `PUT /api/orders/:id/status` - Update status
- `POST /api/orders/:id/cancel` - Cancel order
- `POST /api/orders/:id/rate` - Rate order

### Riders
- `GET /api/riders/profile` - Get profile
- `PUT /api/riders/status` - Update status
- `PUT /api/riders/location` - Update location
- `GET /api/riders/orders` - Get deliveries
- `GET /api/riders/earnings` - Get earnings

### Admin
- `GET /api/admin/dashboard` - Dashboard stats
- `GET /api/admin/users` - List users
- `GET /api/admin/restaurants` - List restaurants
- `PUT /api/admin/restaurants/:id/approve` - Approve restaurant
- `GET /api/admin/riders` - List riders
- `GET /api/admin/analytics` - Platform analytics

## User Roles

1. **User** (`role: 'user'`)
   - Browse restaurants and order food
   - Manage profile and addresses
   - Track orders

2. **Restaurant Owner** (`role: 'restaurant_owner'`)
   - Manage restaurant profile
   - Add/edit menu items
   - Process orders
   - View analytics

3. **Rider** (`role: 'rider'`)
   - Accept delivery requests
   - Update delivery status
   - Track earnings
   - Update location

4. **Admin** (`role: 'admin'`)
   - Full platform access
   - Manage users, restaurants, riders
   - View analytics
   - Approve registrations

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Acknowledgments

- Inspired by Zomato, Swiggy, and other food delivery platforms
- Built with modern web technologies
- Designed for scalability and performance
