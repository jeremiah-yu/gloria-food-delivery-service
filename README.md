# Gloria Food Delivery Service

A Node.js TypeScript service to connect with the Gloria Food API for managing delivery orders. This service provides a comprehensive interface for fetching, processing, and updating delivery orders from the Gloria Food platform.

## Features

- 🔌 **Gloria Food API Integration** - Complete integration with Gloria Food API
- 📦 **Delivery Order Management** - Fetch, process, and update delivery orders
- 🚚 **Driver Assignment** - Assign drivers to delivery orders
- 📊 **Order Status Tracking** - Track order status throughout the delivery process
- 🔄 **Batch Processing** - Process multiple orders efficiently
- 📈 **Real-time Monitoring** - Monitor orders in real-time
- 🛡️ **Error Handling** - Comprehensive error handling and retry logic
- 📝 **Logging** - Detailed logging with Winston
- ⚙️ **TypeScript** - Full TypeScript support with type definitions

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd delivery_service-main
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` file with your Gloria Food API credentials:
   ```env
   GLORIA_FOOD_API_KEY=your_api_key_here
   GLORIA_FOOD_BASE_URL=https://api.gloriafood.com
   GLORIA_FOOD_TIMEOUT=30000
   LOG_LEVEL=info
   NODE_ENV=development
   ```

4. **Build the project**
   ```bash
   npm run build
   ```

## Usage

### Basic Usage

Run the main application:
```bash
npm start
```

Or run in development mode:
```bash
npm run dev
```

### Example Scripts

#### Basic Examples
```bash
npm run dev src/examples/basic-usage.ts
```

#### Advanced Examples
```bash
npm run dev src/examples/advanced-usage.ts
```

### Programmatic Usage

```typescript
import { GloriaFoodApiService } from './services/gloria-food-api.service';
import { OrderStatus } from './types/gloria-food.types';

// Initialize the API service
const api = new GloriaFoodApiService({
  apiKey: 'your-api-key',
  baseUrl: 'https://api.gloriafood.com',
  timeout: 30000
});

// Get pending delivery orders
const pendingOrders = await api.getPendingDeliveryOrders();

// Assign a driver to an order
const assignedOrder = await api.assignDriver('order-id', {
  driverId: 'driver-123',
  driverName: 'John Doe',
  driverPhone: '+1234567890'
});

// Mark order as delivered
const deliveredOrder = await api.markAsDelivered('order-id', 'Delivered successfully');
```

## API Reference

### GloriaFoodApiService

#### Methods

- `getDeliveryOrders(filters?: OrderFilters)` - Get all delivery orders with optional filters
- `getDeliveryOrder(orderId: string)` - Get a specific delivery order by ID
- `getOrdersByStatus(status: OrderStatus, limit?: number)` - Get orders by status
- `getPendingDeliveryOrders()` - Get orders ready for driver assignment
- `updateDeliveryOrder(update: DeliveryOrderUpdate)` - Update delivery order status
- `assignDriver(orderId: string, driverInfo)` - Assign driver to order
- `markAsDelivered(orderId: string, notes?: string)` - Mark order as delivered
- `getRestaurantOrders(restaurantId: string, filters?)` - Get orders for specific restaurant
- `healthCheck()` - Check API connectivity

#### Order Statuses

- `PENDING` - Order is pending confirmation
- `CONFIRMED` - Order is confirmed
- `PREPARING` - Order is being prepared
- `READY` - Order is ready for pickup
- `PICKED_UP` - Order has been picked up by driver
- `DELIVERED` - Order has been delivered
- `CANCELLED` - Order was cancelled
- `REFUNDED` - Order was refunded

## Configuration

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `GLORIA_FOOD_API_KEY` | Your Gloria Food API key | - | Yes |
| `GLORIA_FOOD_BASE_URL` | Gloria Food API base URL | `https://api.gloriafood.com` | No |
| `GLORIA_FOOD_TIMEOUT` | API request timeout in ms | `30000` | No |
| `LOG_LEVEL` | Logging level | `info` | No |
| `NODE_ENV` | Environment | `development` | No |

### Logging

The service uses Winston for logging with the following levels:
- `error` - Error messages
- `warn` - Warning messages
- `info` - Informational messages
- `debug` - Debug messages

Logs are written to:
- Console (with colors in development)
- `logs/error.log` (error level only)
- `logs/combined.log` (all levels)

## Error Handling

The service includes comprehensive error handling:

- **API Errors** - Handles HTTP errors and API-specific errors
- **Network Errors** - Handles network connectivity issues
- **Validation Errors** - Validates input parameters
- **Retry Logic** - Automatic retry for transient failures
- **Logging** - All errors are logged with context

## Development

### Scripts

- `npm run build` - Build TypeScript to JavaScript
- `npm run start` - Run the built application
- `npm run dev` - Run in development mode with ts-node
- `npm run watch` - Watch for changes and rebuild
- `npm run clean` - Clean build directory

### Project Structure

```
src/
├── config/
│   └── environment.ts          # Environment configuration
├── examples/
│   ├── basic-usage.ts          # Basic usage examples
│   └── advanced-usage.ts       # Advanced usage examples
├── services/
│   ├── gloria-food-api.service.ts  # Main API service
│   └── logger.service.ts       # Logging service
├── types/
│   └── gloria-food.types.ts    # TypeScript type definitions
└── index.ts                    # Main application entry point
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For support and questions:
- Check the examples in `src/examples/`
- Review the API documentation
- Check the logs for error details

## Changelog

### v1.0.0
- Initial release
- Gloria Food API integration
- Delivery order management
- Driver assignment functionality
- Real-time monitoring
- Comprehensive error handling
- TypeScript support