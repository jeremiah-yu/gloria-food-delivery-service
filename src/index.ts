import { GloriaFoodApiService } from './services/gloria-food-api.service';
import { config, validateEnvironment } from './config/environment';
import { logger } from './services/logger.service';
import { OrderStatus } from './types/gloria-food.types';

async function main() {
  try {
    // Validate environment variables
    validateEnvironment();
    logger.info('Environment validation passed');

    // Initialize Gloria Food API service
    const gloriaFoodApi = new GloriaFoodApiService({
      apiKey: config.gloriaFood.apiKey,
      baseUrl: config.gloriaFood.baseUrl,
      timeout: config.gloriaFood.timeout
    });

    // Perform health check
    logger.info('Performing API health check...');
    const isHealthy = await gloriaFoodApi.healthCheck();
    
    if (!isHealthy) {
      logger.error('API health check failed. Please check your API credentials and network connection.');
      process.exit(1);
    }

    logger.info('API health check passed. Starting delivery order processing...');

    // Example 1: Get all pending delivery orders
    logger.info('=== Fetching Pending Delivery Orders ===');
    const pendingOrders = await gloriaFoodApi.getPendingDeliveryOrders();
    logger.info(`Found ${pendingOrders.length} pending delivery orders`);

    // Display pending orders
    pendingOrders.forEach((order, index) => {
      logger.info(`Order ${index + 1}:`, {
        orderId: order.id,
        orderNumber: order.orderNumber,
        customer: order.customer.name,
        restaurant: order.restaurant.name,
        total: order.total.total,
        status: order.status,
        deliveryAddress: order.delivery.address
      });
    });

    // Example 2: Get orders by specific status
    logger.info('=== Fetching Confirmed Orders ===');
    const confirmedOrders = await gloriaFoodApi.getOrdersByStatus(OrderStatus.CONFIRMED, 10);
    logger.info(`Found ${confirmedOrders.length} confirmed orders`);

    // Example 3: Get orders for a specific restaurant (if you have a restaurant ID)
    // const restaurantId = 'your-restaurant-id';
    // const restaurantOrders = await gloriaFoodApi.getRestaurantOrders(restaurantId, {
    //   status: OrderStatus.READY,
    //   limit: 20
    // });

    // Example 4: Process orders (simulate driver assignment)
    if (pendingOrders.length > 0) {
      const firstOrder = pendingOrders[0];
      logger.info('=== Simulating Driver Assignment ===');
      
      try {
        // Simulate driver assignment
        const assignedOrder = await gloriaFoodApi.assignDriver(firstOrder.id, {
          driverId: 'driver-123',
          driverName: 'John Doe',
          driverPhone: '+1234567890'
        });
        
        logger.info('Driver assigned successfully', {
          orderId: assignedOrder.id,
          driverName: assignedOrder.delivery.driverName,
          status: assignedOrder.status
        });

        // Simulate delivery completion
        logger.info('=== Simulating Delivery Completion ===');
        const deliveredOrder = await gloriaFoodApi.markAsDelivered(
          assignedOrder.id, 
          'Order delivered successfully. Customer was satisfied.'
        );
        
        logger.info('Order marked as delivered', {
          orderId: deliveredOrder.id,
          status: deliveredOrder.status,
          notes: deliveredOrder.notes
        });

      } catch (error) {
        logger.error('Error processing order', error as Error, {
          orderId: firstOrder.id
        });
      }
    }

    // Example 5: Get orders with date filters
    logger.info('=== Fetching Orders with Date Filters ===');
    const today = new Date().toISOString().split('T')[0];
    const ordersToday = await gloriaFoodApi.getDeliveryOrders({
      startDate: today,
      limit: 50
    });
    
    logger.info(`Found ${ordersToday.length} orders for today`);

    logger.info('=== Delivery Order Processing Complete ===');
    logger.info('All examples completed successfully!');

  } catch (error) {
    logger.error('Application error', error as Error);
    process.exit(1);
  }
}

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection', new Error(String(reason)), { promise });
  process.exit(1);
});

// Run the application
if (require.main === module) {
  main().catch((error) => {
    logger.error('Failed to start application', error);
    process.exit(1);
  });
}

export { GloriaFoodApiService } from './services/gloria-food-api.service';
export * from './types/gloria-food.types';
export { config } from './config/environment';
export { logger } from './services/logger.service';
