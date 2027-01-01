<p align="center"><img src="./.github/assets/header.svg" width="100%" alt="cart-service. One cart per user. Checks stock with the product service before an item goes in."/></p>

<p align="center">
  <a href="https://github.com/Yousefa7medmaher/microservices-devops-lab"><img src="./.github/assets/nav-lab.svg" height="31" alt="DevOps lab"/></a>
  <a href="https://github.com/Yousefa7medmaher/auth-service"><img src="./.github/assets/nav-auth.svg" height="31" alt="auth-service"/></a>
  <a href="https://github.com/Yousefa7medmaher/product-service"><img src="./.github/assets/nav-product.svg" height="31" alt="product-service"/></a>
  <a href="https://github.com/Yousefa7medmaher/cart-service"><img src="./.github/assets/nav-cart.svg" height="31" alt="cart-service (you are here)"/></a>
  <a href="https://github.com/Yousefa7medmaher/order-service"><img src="./.github/assets/nav-order.svg" height="31" alt="order-service"/></a>
  <a href="https://github.com/Yousefa7medmaher/reusable-workflows"><img src="./.github/assets/nav-workflows.svg" height="31" alt="Workflows"/></a>
</p>

A microservice for managing shopping carts in an e-commerce application. Built with Node.js, Express, and MongoDB.

## <img src="./.github/assets/icon-features.svg" width="30" align="top" alt=""/> Features

- Add products to cart
- Update product quantities
- Remove products from cart
- Clear entire cart
- Stock validation before adding items
- Automatic total calculation
- User-specific cart management
- Admin endpoints for viewing all carts
- JWT authentication integration
- Integration with Auth Service and Product Service

## <img src="./.github/assets/icon-tech.svg" width="30" align="top" alt=""/> Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **Axios** - HTTP client for service communication
- **JWT** - Authentication

## <img src="./.github/assets/icon-docs.svg" width="30" align="top" alt=""/> Prerequisites

- Node.js v18+
- MongoDB
- Auth Service running
- Product Service running

## <img src="./.github/assets/icon-install.svg" width="30" align="top" alt=""/> Installation

### 1. Clone and Install Dependencies

```bash
cd cart-service
npm install
```

### 2. Environment Variables

Create `.env` file:

```env
PORT=3003
MONGODB_URI=mongodb://localhost:27017/cart-service
AUTH_SERVICE_URL=http://localhost:5000
PRODUCT_SERVICE_URL=http://localhost:3000/api/products
NODE_ENV=development
```

### 3. Run the Service

```bash
# Development
npm run dev

# Production
npm start
```

## <img src="./.github/assets/icon-api.svg" width="30" align="top" alt=""/> API Endpoints

### User Endpoints

#### Get Cart
```http
GET /api/cart
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "cart": {
    "_id": "cart_id",
    "userId": "user_id",
    "items": [
      {
        "productId": "product_id",
        "productName": "Product Name",
        "quantity": 2,
        "price": 1000
      }
    ],
    "totalAmount": 2000,
    "totalItems": 2
  }
}
```

#### Add Product to Cart
```http
POST /api/cart/add
Authorization: Bearer <token>
Content-Type: application/json

{
  "productId": "product_id",
  "quantity": 2
}
```

**Response:**
```json
{
  "success": true,
  "message": "Product added to cart",
  "cart": { ... }
}
```

#### Update Cart Item
```http
PUT /api/cart/update/:productId
Authorization: Bearer <token>
Content-Type: application/json

{
  "quantity": 5
}
```

#### Remove Product from Cart
```http
DELETE /api/cart/remove/:productId
Authorization: Bearer <token>
```

#### Clear Cart
```http
DELETE /api/cart/clear
Authorization: Bearer <token>
```

### Admin Endpoints

#### Get All Carts
```http
GET /api/cart/all
Authorization: Bearer <admin_token>
```

#### Get User Cart
```http
GET /api/cart/user/:userId
Authorization: Bearer <admin_token>
```

## <img src="./.github/assets/icon-architecture.svg" width="30" align="top" alt=""/> Service Integration

### Authentication Flow

1. Client sends request with JWT token
2. Cart Service validates token with Auth Service
3. If valid, processes the cart operation

### Product Validation Flow

1. When adding/updating items, Cart Service calls Product Service
2. Validates product exists and has sufficient stock
3. Stores product details (name, price, image) for quick access

## <img src="./.github/assets/icon-database.svg" width="30" align="top" alt=""/> Data Models

### Cart Schema

```javascript
{
  userId: String (required, unique),
  items: [
    {
      productId: String (required),
      quantity: Number (required, min: 1),
      price: Number (required),
      productName: String,
      productImage: String
    }
  ],
  totalAmount: Number (calculated),
  totalItems: Number (calculated),
  createdAt: Date,
  updatedAt: Date
}
```

## <img src="./.github/assets/icon-warning.svg" width="30" align="top" alt=""/> Error Handling

| Error | Status Code | Description |
|-------|-------------|-------------|
| No token provided | 401 | Missing authentication token |
| Invalid token | 401 | Token verification failed |
| Access denied | 403 | Insufficient role permissions |
| Product ID required | 400 | Missing required field |
| Product not found | 500 | Product doesn't exist |
| Insufficient stock | 400 | Not enough stock available |
| Cart not found | 404 | Cart doesn't exist |

## <img src="./.github/assets/icon-test.svg" width="30" align="top" alt=""/> Testing

### Manual Testing with cURL

```bash
TOKEN="your_jwt_token"

# Get cart
curl -X GET http://localhost:3003/api/cart \
  -H "Authorization: Bearer $TOKEN"

# Add product
curl -X POST http://localhost:3003/api/cart/add \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"productId":"product_id","quantity":2}'

# Update quantity
curl -X PUT http://localhost:3003/api/cart/update/product_id \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"quantity":5}'

# Remove item
curl -X DELETE http://localhost:3003/api/cart/remove/product_id \
  -H "Authorization: Bearer $TOKEN"

# Clear cart
curl -X DELETE http://localhost:3003/api/cart/clear \
  -H "Authorization: Bearer $TOKEN"
```

## <img src="./.github/assets/icon-docker.svg" width="30" align="top" alt=""/> Docker

### Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

RUN apk add --no-cache curl

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3003

CMD ["node", "src/server.js"]
```

### Docker Compose Integration

```yaml
cart-service:
  build: ./cart-service
  container_name: cart-service
  ports:
    - "3003:3003"
  environment:
    - MONGODB_URI=mongodb://mongo-cart:27017/cart-db
    - AUTH_SERVICE_URL=http://auth-service:5000/api/auth
    - PRODUCT_SERVICE_URL=http://products-service:3000/api/products
  depends_on:
    - mongo-cart
    - auth-service
    - products-service
  networks:
    - microservices-net
```

## <img src="./.github/assets/icon-structure.svg" width="30" align="top" alt=""/> Project Structure

```
cart-service/
├── src/
│   ├── config/
│   │   └── database.js
│   ├── models/
│   │   └── cart.model.js
│   ├── controllers/
│   │   └── cart.controller.js
│   ├── routes/
│   │   └── cart.routes.js
│   ├── middlewares/
│   │   └── auth.middleware.js
│   ├── services/
│   │   └── product.service.js
│   └── server.js
├── .env
├── .dockerignore
├── Dockerfile
├── package.json
└── README.md
```

## <img src="./.github/assets/icon-features.svg" width="30" align="top" alt=""/> Best Practices

1. **Stock Validation**: Always check product availability before adding to cart
2. **Price Storage**: Store product price at time of adding to cart
3. **Auto Calculation**: Totals are calculated automatically via Mongoose middleware
4. **Error Logging**: All errors are logged for debugging
5. **Cart Persistence**: Carts persist across sessions using MongoDB

## <img src="./.github/assets/icon-warning.svg" width="30" align="top" alt=""/> Common Issues

### Issue: "Product not found"
- Ensure Product Service is running
- Verify product ID is correct
- Check Product Service URL in environment variables

### Issue: "Insufficient stock"
- Product stock is validated in real-time
- Check product stock in Product Service
- Reduce quantity or wait for restock

### Issue: "Unauthorized"
- Ensure JWT token is valid
- Check Auth Service is running
- Verify token hasn't expired

## <img src="./.github/assets/icon-test.svg" width="30" align="top" alt=""/> Health Check

```bash
curl http://localhost:3003/health
```

**Response:**
```json
{
  "status": "OK",
  "service": "Cart Service",
  "timestamp": "2025-12-18T10:30:00.000Z"
}
```

## <img src="./.github/assets/icon-people.svg" width="30" align="top" alt=""/> Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## <img src="./.github/assets/icon-license.svg" width="30" align="top" alt=""/> License

MIT

## <img src="./.github/assets/icon-people.svg" width="30" align="top" alt=""/> Contact

For issues and questions, please open an issue in the repository.

## <img src="./.github/assets/icon-security.svg" width="30" align="top" alt=""/> Kubernetes

Real secrets are not stored in this repository. On AWS they live in Secrets Manager.

The service runs on Kubernetes through the Helm chart in [microservices-infra](https://github.com/Yousefa7medmaher/microservices-infra), and Argo CD applies it. After a merge, CI pushes the image and writes its tag there. The files in `k8s/` are the older, hand-written version, kept for study.
