import { GloriaFoodApiService } from '../services/gloria-food-api.service';
import { config, validateEnvironment } from '../config/environment';
import { logger } from '../services/logger.service';
import { OrderStatus } from '../types/gloria-food.types';

/**
 * Basic usage examples for Gloria Food API
 * This file demonstrates common operations with the API
 */

async function basicUsageExamples() {
  try {
    // Validate environment
    validateEnvironment();

    // Initialize the API service
    const api = new GloriaFoodApiService({
      apiKey: config.gloriaFood.apiKey,
      baseUrl: config.gloriaFood.baseUrl,
      timeout: config.gloriaFood.timeout
    });

    console.log('🚀 Starting Gloria Food API Basic Usage Examples\n');

    // Example 1: Health Check
    console.log('1. Checking API Health...');
    const isHealthy = await api.healthCheck();
    console.log(`   API Status: ${isHealthy ? '✅ Healthy' : '❌ Unhealthy'}\n`);

    if (!isHealthy) {
      console.log('❌ API is not healthy. Please check your configuration.');
      return;
    }

    // Example 2: Get All Delivery Orders
    console.log('2. Fetching All Delivery Orders...');
    const allOrders = await api.getDeliveryOrders({ limit: 10 });
    console.log(`   Found ${allOrders.length} orders\n`);

    // Example 3: Get Orders by Status
    console.log('3. Fetching Orders by Status...');
    const readyOrders = await api.getOrdersByStatus(OrderStatus.READY, 5);
    console.log(`   Ready orders: ${readyOrders.length}`);
    
    const confirmedOrders = await api.getOrdersByStatus(OrderStatus.CONFIRMED, 5);
    console.log(`   Confirmed orders: ${confirmedOrders.length}\n`);

    // Example 4: Get Specific Order
    if (allOrders.length > 0) {
      const firstOrder = allOrders[0];
      console.log('4. Fetching Specific Order Details...');
      const orderDetails = await api.getDeliveryOrder(firstOrder.id);
      console.log(`   Order ${orderDetails.orderNumber}:`);
      console.log(`   - Customer: ${orderDetails.customer.name}`);
      console.log(`   - Restaurant: ${orderDetails.restaurant.name}`);
      console.log(`   - Total: $${orderDetails.total.total}`);
      console.log(`   - Status: ${orderDetails.status}\n`);
    }

    // Example 5: Get Pending Orders (Ready for Driver Assignment)
    console.log('5. Fetching Pending Delivery Orders...');
    const pendingOrders = await api.getPendingDeliveryOrders();
    console.log(`   Pending orders: ${pendingOrders.length}\n`);

    // Example 6: Process a Delivery Order (if any pending)
    if (pendingOrders.length > 0) {
      const orderToProcess = pendingOrders[0];
      console.log('6. Processing Delivery Order...');
      console.log(`   Processing order: ${orderToProcess.orderNumber}`);

      try {
        // Assign driver
        console.log('   - Assigning driver...');
        const assignedOrder = await api.assignDriver(orderToProcess.id, {
          driverId: 'driver-001',
          driverName: 'Alice Johnson',
          driverPhone: '+1-555-0123'
        });
        console.log(`   - Driver assigned: ${assignedOrder.delivery.driverName}`);

        // Mark as delivered
        console.log('   - Marking as delivered...');
        const deliveredOrder = await api.markAsDelivered(
          assignedOrder.id,
          'Delivered successfully. Customer was very satisfied!'
        );
        console.log(`   - Order status: ${deliveredOrder.status}`);
        console.log('   ✅ Order processing completed\n');

      } catch (error) {
        console.log(`   ❌ Error processing order: ${error}\n`);
      }
    }

    // Example 7: Get Orders with Date Range
    console.log('7. Fetching Orders with Date Range...');
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    const recentOrders = await api.getDeliveryOrders({
      startDate: yesterday,
      endDate: today,
      limit: 20
    });
    console.log(`   Orders in last 24 hours: ${recentOrders.length}\n`);

    console.log('🎉 All examples completed successfully!');

  } catch (error) {
    logger.error('Error in basic usage examples', error as Error);
    console.error('❌ Error:', error);
  }
}

// Run examples if this file is executed directly
if (require.main === module) {
  basicUsageExamples();
}

export { basicUsageExamples };
