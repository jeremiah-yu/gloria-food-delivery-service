import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { 
  GloriaFoodConfig, 
  GloriaFoodOrder, 
  GloriaFoodApiResponse, 
  OrderFilters, 
  DeliveryOrderUpdate,
  OrderStatus 
} from '../types/gloria-food.types';
import { logger } from './logger.service';

export class GloriaFoodApiService {
  private client: AxiosInstance;
  private config: GloriaFoodConfig;

  constructor(config: GloriaFoodConfig) {
    this.config = config;
    this.client = axios.create({
      baseURL: config.baseUrl,
      timeout: config.timeout || 30000,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
        'User-Agent': 'GloriaFood-Delivery-Service/1.0.0'
      }
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        logger.debug('Making API request', {
          method: config.method?.toUpperCase(),
          url: config.url,
          baseURL: config.baseURL
        });
        return config;
      },
      (error) => {
        logger.error('Request interceptor error', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        logger.debug('API response received', {
          status: response.status,
          url: response.config.url,
          dataSize: JSON.stringify(response.data).length
        });
        return response;
      },
      (error) => {
        logger.error('API response error', error, {
          status: error.response?.status,
          url: error.config?.url,
          message: error.message
        });
        return Promise.reject(error);
      }
    );
  }

  /**
   * Get all delivery orders with optional filters
   */
  async getDeliveryOrders(filters?: OrderFilters): Promise<GloriaFoodOrder[]> {
    try {
      logger.info('Fetching delivery orders', { filters });
      
      const params = new URLSearchParams();
      if (filters?.status) params.append('status', filters.status);
      if (filters?.restaurantId) params.append('restaurant_id', filters.restaurantId);
      if (filters?.startDate) params.append('start_date', filters.startDate);
      if (filters?.endDate) params.append('end_date', filters.endDate);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.offset) params.append('offset', filters.offset.toString());

      const response = await this.client.get<GloriaFoodApiResponse<GloriaFoodOrder[]>>(
        `/api/v1/orders/delivery?${params.toString()}`
      );

      if (!response.data.success) {
        throw new Error(response.data.error || 'Failed to fetch delivery orders');
      }

      logger.info('Successfully fetched delivery orders', { 
        count: response.data.data.length 
      });

      return response.data.data;
    } catch (error) {
      logger.error('Failed to fetch delivery orders', error as Error, { filters });
      throw error;
    }
  }

  /**
   * Get a specific delivery order by ID
   */
  async getDeliveryOrder(orderId: string): Promise<GloriaFoodOrder> {
    try {
      logger.info('Fetching delivery order', { orderId });
      
      const response = await this.client.get<GloriaFoodApiResponse<GloriaFoodOrder>>(
        `/api/v1/orders/${orderId}`
      );

      if (!response.data.success) {
        throw new Error(response.data.error || 'Failed to fetch delivery order');
      }

      logger.info('Successfully fetched delivery order', { orderId });
      return response.data.data;
    } catch (error) {
      logger.error('Failed to fetch delivery order', error as Error, { orderId });
      throw error;
    }
  }

  /**
   * Get orders by status
   */
  async getOrdersByStatus(status: OrderStatus, limit?: number): Promise<GloriaFoodOrder[]> {
    try {
      logger.info('Fetching orders by status', { status, limit });
      
      const filters: OrderFilters = { status, limit };
      return await this.getDeliveryOrders(filters);
    } catch (error) {
      logger.error('Failed to fetch orders by status', error as Error, { status });
      throw error;
    }
  }

  /**
   * Get pending delivery orders (ready for driver assignment)
   */
  async getPendingDeliveryOrders(): Promise<GloriaFoodOrder[]> {
    try {
      logger.info('Fetching pending delivery orders');
      
      const filters: OrderFilters = { 
        status: OrderStatus.READY,
        limit: 100 
      };
      
      return await this.getDeliveryOrders(filters);
    } catch (error) {
      logger.error('Failed to fetch pending delivery orders', error as Error);
      throw error;
    }
  }

  /**
   * Update delivery order status
   */
  async updateDeliveryOrder(update: DeliveryOrderUpdate): Promise<GloriaFoodOrder> {
    try {
      logger.info('Updating delivery order', { update });
      
      const response = await this.client.put<GloriaFoodApiResponse<GloriaFoodOrder>>(
        `/api/v1/orders/${update.orderId}/delivery`,
        update
      );

      if (!response.data.success) {
        throw new Error(response.data.error || 'Failed to update delivery order');
      }

      logger.info('Successfully updated delivery order', { 
        orderId: update.orderId,
        status: update.status 
      });

      return response.data.data;
    } catch (error) {
      logger.error('Failed to update delivery order', error as Error, { update });
      throw error;
    }
  }

  /**
   * Assign driver to delivery order
   */
  async assignDriver(orderId: string, driverInfo: {
    driverId: string;
    driverName: string;
    driverPhone: string;
  }): Promise<GloriaFoodOrder> {
    try {
      logger.info('Assigning driver to order', { orderId, driverInfo });
      
      const update: DeliveryOrderUpdate = {
        orderId,
        status: OrderStatus.PICKED_UP,
        ...driverInfo
      };

      return await this.updateDeliveryOrder(update);
    } catch (error) {
      logger.error('Failed to assign driver', error as Error, { orderId, driverInfo });
      throw error;
    }
  }

  /**
   * Mark order as delivered
   */
  async markAsDelivered(orderId: string, notes?: string): Promise<GloriaFoodOrder> {
    try {
      logger.info('Marking order as delivered', { orderId, notes });
      
      const update: DeliveryOrderUpdate = {
        orderId,
        status: OrderStatus.DELIVERED,
        notes
      };

      return await this.updateDeliveryOrder(update);
    } catch (error) {
      logger.error('Failed to mark order as delivered', error as Error, { orderId });
      throw error;
    }
  }

  /**
   * Get orders for a specific restaurant
   */
  async getRestaurantOrders(restaurantId: string, filters?: Omit<OrderFilters, 'restaurantId'>): Promise<GloriaFoodOrder[]> {
    try {
      logger.info('Fetching restaurant orders', { restaurantId, filters });
      
      const orderFilters: OrderFilters = {
        ...filters,
        restaurantId
      };
      
      return await this.getDeliveryOrders(orderFilters);
    } catch (error) {
      logger.error('Failed to fetch restaurant orders', error as Error, { restaurantId });
      throw error;
    }
  }

  /**
   * Health check for API connectivity
   */
  async healthCheck(): Promise<boolean> {
    try {
      logger.debug('Performing API health check');
      
      const response = await this.client.get<GloriaFoodApiResponse<{ status: string }>>(
        '/api/v1/health'
      );

      const isHealthy = response.data.success && response.data.data.status === 'ok';
      
      if (isHealthy) {
        logger.info('API health check passed');
      } else {
        logger.warn('API health check failed', { response: response.data });
      }

      return isHealthy;
    } catch (error) {
      logger.error('API health check failed', error as Error);
      return false;
    }
  }
}
