# Quick Start Guide

Get up and running with the Gloria Food Delivery Service in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- Gloria Food API credentials

## 1. Setup

```bash
# Run the setup script
node setup.js

# Install dependencies
npm install

# Build the project
npm run build
```

## 2. Configure API

Edit the `.env` file with your Gloria Food API credentials:

```env
GLORIA_FOOD_API_KEY=your_actual_api_key_here
GLORIA_FOOD_BASE_URL=https://api.gloriafood.com
```

## 3. Run Examples

### Basic Usage
```bash
npm run dev src/examples/basic-usage.ts
```

### Advanced Usage
```bash
npm run dev src/examples/advanced-usage.ts
```

### Main Application
```bash
npm start
```

## 4. Test API Connection

The service will automatically perform a health check when you run it. Look for:

```
✅ API health check passed
```

If you see an error, check your API credentials and network connection.

## 5. Common Operations

### Get Pending Orders
```typescript
const pendingOrders = await api.getPendingDeliveryOrders();
console.log(`Found ${pendingOrders.length} pending orders`);
```

### Assign Driver
```typescript
await api.assignDriver('order-id', {
  driverId: 'driver-123',
  driverName: 'John Doe',
  driverPhone: '+1234567890'
});
```

### Mark as Delivered
```typescript
await api.markAsDelivered('order-id', 'Delivered successfully!');
```

## Troubleshooting

### API Key Issues
- Verify your API key is correct
- Check if the API key has the required permissions
- Ensure the API key is not expired

### Network Issues
- Check your internet connection
- Verify the API base URL is correct
- Check if there are any firewall restrictions

### Build Issues
- Make sure you have Node.js 18+ installed
- Run `npm install` to install dependencies
- Check TypeScript version compatibility

## Need Help?

- Check the main README.md for detailed documentation
- Review the example files in `src/examples/`
- Check the logs in the `logs/` directory
- Ensure your environment variables are set correctly

## Next Steps

1. Integrate with your existing delivery system
2. Set up monitoring and alerting
3. Configure production environment variables
4. Deploy to your preferred hosting platform
