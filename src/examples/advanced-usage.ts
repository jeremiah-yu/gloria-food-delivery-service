import { GloriaFoodApiService } from '../services/gloria-food-api.service';
import { config, validateEnvironment } from '../config/environment';
import { logger } from '../services/logger.service';
import { OrderStatus, GloriaFoodOrder } from '../types/gloria-food.types';

/**
 * Advanced usage examples for Gloria Food API
 * This file demonstrates more complex scenarios and patterns
 */

interface OrderProcessingStats {
  totalProcessed: number;
  successfulDeliveries: number;
  failedDeliveries: number;
  averageProcessingTime: number;
}

class AdvancedOrderProcessor {
  private api: GloriaFoodApiService;
  private stats: OrderProcessingStats;

  constructor(api: GloriaFoodApiService) {
    this.api = api;
    this.stats = {
      totalProcessed: 0,
      successfulDeliveries: 0,
      failedDeliveries: 0,
      averageProcessingTime: 0
    };
  }

  /**
   * Process multiple orders in batch
   */
  async processBatchOrders(orders: GloriaFoodOrder[]): Promise<void> {
    console.log(`📦 Processing batch of ${orders.length} orders...`);
    
    const startTime = Date.now();
    const results = await Promise.allSettled(
      orders.map(order => this.processSingleOrder(order))
    );

    const endTime = Date.now();
    const processingTime = endTime - startTime;

    // Update statistics
    this.stats.totalProcessed += orders.length;
    this.stats.averageProcessingTime = processingTime / orders.length;

    // Count results
    results.forEach(result => {
      if (result.status === 'fulfilled') {
        this.stats.successfulDeliveries++;
      } else {
        this.stats.failedDeliveries++;
        logger.error('Order processing failed', result.reason);
      }
    });

    console.log(`✅ Batch processing completed in ${processingTime}ms`);
    console.log(`   - Successful: ${this.stats.successfulDeliveries}`);
    console.log(`   - Failed: ${this.stats.failedDeliveries}`);
    console.log(`   - Average time per order: ${this.stats.averageProcessingTime.toFixed(2)}ms\n`);
  }

  /**
   * Process a single order with retry logic
   */
  private async processSingleOrder(order: GloriaFoodOrder, retryCount = 0): Promise<void> {
    const maxRetries = 3;
    
    try {
      console.log(`   Processing order ${order.orderNumber}...`);

      // Simulate driver assignment
      const driverId = `driver-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
      const driverName = this.generateRandomDriverName();
      const driverPhone = this.generateRandomPhone();

      await this.api.assignDriver(order.id, {
        driverId,
        driverName,
        driverPhone
      });

      // Simulate delivery time (1-5 minutes)
      const deliveryTime = Math.floor(Math.random() * 5) + 1;
      await this.delay(deliveryTime * 1000);

      // Mark as delivered
      await this.api.markAsDelivered(order.id, `Delivered by ${driverName} in ${deliveryTime} minutes`);

      console.log(`   ✅ Order ${order.orderNumber} delivered successfully`);

    } catch (error) {
      if (retryCount < maxRetries) {
        console.log(`   ⚠️  Order ${order.orderNumber} failed, retrying... (${retryCount + 1}/${maxRetries})`);
        await this.delay(2000); // Wait 2 seconds before retry
        return this.processSingleOrder(order, retryCount + 1);
      } else {
        console.log(`   ❌ Order ${order.orderNumber} failed after ${maxRetries} retries`);
        throw error;
      }
    }
  }

  /**
   * Monitor orders in real-time
   */
  async monitorOrders(intervalMs: number = 30000): Promise<void> {
    console.log(`🔍 Starting order monitoring (checking every ${intervalMs / 1000}s)...\n`);

    const monitor = setInterval(async () => {
      try {
        const pendingOrders = await this.api.getPendingDeliveryOrders();
        const readyOrders = await this.api.getOrdersByStatus(OrderStatus.READY, 10);
        const deliveredOrders = await this.api.getOrdersByStatus(OrderStatus.DELIVERED, 10);

        console.log(`📊 Order Status Update:`);
        console.log(`   - Pending: ${pendingOrders.length}`);
        console.log(`   - Ready: ${readyOrders.length}`);
        console.log(`   - Delivered: ${deliveredOrders.length}`);
        console.log(`   - Total Processed: ${this.stats.totalProcessed}`);
        console.log(`   - Success Rate: ${this.getSuccessRate().toFixed(2)}%\n`);

        // Process any new pending orders
        if (pendingOrders.length > 0) {
          console.log(`🚀 Found ${pendingOrders.length} new pending orders, processing...`);
          await this.processBatchOrders(pendingOrders.slice(0, 5)); // Process max 5 at a time
        }

      } catch (error) {
        logger.error('Error in order monitoring', error as Error);
        console.log(`❌ Monitoring error: ${error}\n`);
      }
    }, intervalMs);

    // Stop monitoring after 5 minutes (for demo purposes)
    setTimeout(() => {
      clearInterval(monitor);
      console.log('🛑 Order monitoring stopped\n');
      this.printFinalStats();
    }, 5 * 60 * 1000);
  }

  /**
   * Get orders by restaurant with pagination
   */
  async getRestaurantOrdersPaginated(restaurantId: string, pageSize: number = 20): Promise<GloriaFoodOrder[]> {
    console.log(`🏪 Fetching orders for restaurant ${restaurantId} (page size: ${pageSize})...`);
    
    let allOrders: GloriaFoodOrder[] = [];
    let offset = 0;
    let hasMore = true;

    while (hasMore) {
      const orders = await this.api.getRestaurantOrders(restaurantId, {
        limit: pageSize,
        offset: offset
      });

      allOrders = allOrders.concat(orders);
      hasMore = orders.length === pageSize;
      offset += pageSize;

      console.log(`   Fetched ${orders.length} orders (total: ${allOrders.length})`);
    }

    console.log(`✅ Retrieved ${allOrders.length} total orders for restaurant\n`);
    return allOrders;
  }

  /**
   * Generate delivery analytics
   */
  generateAnalytics(orders: GloriaFoodOrder[]): void {
    console.log('📈 Delivery Analytics:');
    
    const statusCounts = orders.reduce((acc, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const totalValue = orders.reduce((sum, order) => sum + order.total.total, 0);
    const averageOrderValue = totalValue / orders.length;

    console.log(`   - Total Orders: ${orders.length}`);
    console.log(`   - Total Value: $${totalValue.toFixed(2)}`);
    console.log(`   - Average Order Value: $${averageOrderValue.toFixed(2)}`);
    console.log(`   - Status Distribution:`);
    
    Object.entries(statusCounts).forEach(([status, count]) => {
      const percentage = (count / orders.length) * 100;
      console.log(`     ${status}: ${count} (${percentage.toFixed(1)}%)`);
    });

    console.log('');
  }

  private generateRandomDriverName(): string {
    const firstNames = ['Alice', 'Bob', 'Charlie', 'Diana', 'Eve', 'Frank', 'Grace', 'Henry'];
    const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis'];
    
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    
    return `${firstName} ${lastName}`;
  }

  private generateRandomPhone(): string {
    const areaCode = Math.floor(Math.random() * 900) + 100;
    const exchange = Math.floor(Math.random() * 900) + 100;
    const number = Math.floor(Math.random() * 9000) + 1000;
    
    return `+1-${areaCode}-${exchange}-${number}`;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private getSuccessRate(): number {
    if (this.stats.totalProcessed === 0) return 0;
    return (this.stats.successfulDeliveries / this.stats.totalProcessed) * 100;
  }

  private printFinalStats(): void {
    console.log('📊 Final Processing Statistics:');
    console.log(`   - Total Processed: ${this.stats.totalProcessed}`);
    console.log(`   - Successful Deliveries: ${this.stats.successfulDeliveries}`);
    console.log(`   - Failed Deliveries: ${this.stats.failedDeliveries}`);
    console.log(`   - Success Rate: ${this.getSuccessRate().toFixed(2)}%`);
    console.log(`   - Average Processing Time: ${this.stats.averageProcessingTime.toFixed(2)}ms\n`);
  }
}

async function advancedUsageExamples() {
  try {
    // Validate environment
    validateEnvironment();

    // Initialize the API service
    const api = new GloriaFoodApiService({
      apiKey: config.gloriaFood.apiKey,
      baseUrl: config.gloriaFood.baseUrl,
      timeout: config.gloriaFood.timeout
    });

    console.log('🚀 Starting Gloria Food API Advanced Usage Examples\n');

    // Health check
    const isHealthy = await api.healthCheck();
    if (!isHealthy) {
      console.log('❌ API is not healthy. Please check your configuration.');
      return;
    }

    // Initialize advanced processor
    const processor = new AdvancedOrderProcessor(api);

    // Example 1: Batch Processing
    console.log('1. Batch Order Processing...');
    const pendingOrders = await api.getPendingDeliveryOrders();
    if (pendingOrders.length > 0) {
      await processor.processBatchOrders(pendingOrders.slice(0, 3)); // Process first 3 orders
    } else {
      console.log('   No pending orders to process\n');
    }

    // Example 2: Restaurant Order Analysis
    console.log('2. Restaurant Order Analysis...');
    // Note: Replace with actual restaurant ID from your system
    // const restaurantId = 'your-restaurant-id';
    // const restaurantOrders = await processor.getRestaurantOrdersPaginated(restaurantId);
    // processor.generateAnalytics(restaurantOrders);

    // Example 3: Real-time Monitoring (runs for 5 minutes)
    console.log('3. Real-time Order Monitoring...');
    await processor.monitorOrders(10000); // Check every 10 seconds

    console.log('🎉 Advanced examples completed!');

  } catch (error) {
    logger.error('Error in advanced usage examples', error as Error);
    console.error('❌ Error:', error);
  }
}

// Run examples if this file is executed directly
if (require.main === module) {
  advancedUsageExamples();
}

export { advancedUsageExamples, AdvancedOrderProcessor };
