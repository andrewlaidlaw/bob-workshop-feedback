const { CloudantV1 } = require('@ibm-cloud/cloudant');
const { IamAuthenticator } = require('ibm-cloud-sdk-core');

class DatabaseService {
  constructor() {
    this.client = null;
    this.dbName = process.env.DB_NAME || 'feedback';
    this.initialized = false;
  }

  /**
   * Initialize Cloudant connection
   */
  async initialize() {
    if (this.initialized) {
      return;
    }

    try {
      // Parse Cloudant URL to extract API key if needed
      const cloudantUrl = process.env.CLOUDANT_URL;
      const apiKey = process.env.CLOUDANT_APIKEY;

      if (!cloudantUrl) {
        throw new Error('CLOUDANT_URL environment variable is required');
      }

      // Create authenticator
      let authenticator;
      if (apiKey) {
        authenticator = new IamAuthenticator({ apikey: apiKey });
      } else {
        // Try to extract credentials from URL (for legacy format)
        const urlObj = new URL(cloudantUrl);
        if (urlObj.username && urlObj.password) {
          authenticator = new IamAuthenticator({ apikey: urlObj.password });
        } else {
          throw new Error('CLOUDANT_APIKEY is required');
        }
      }

      // Initialize Cloudant client
      this.client = CloudantV1.newInstance({
        authenticator: authenticator,
      });

      this.client.setServiceUrl(cloudantUrl);

      // Create database if it doesn't exist
      await this.createDatabaseIfNotExists();

      // Create indexes
      await this.createIndexes();

      this.initialized = true;
      console.log('✅ Database initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize database:', error.message);
      throw error;
    }
  }

  /**
   * Create database if it doesn't exist
   */
  async createDatabaseIfNotExists() {
    try {
      await this.client.getDatabaseInformation({ db: this.dbName });
      console.log(`Database '${this.dbName}' already exists`);
    } catch (error) {
      if (error.status === 404) {
        await this.client.putDatabase({ db: this.dbName });
        console.log(`✅ Created database '${this.dbName}'`);
      } else {
        throw error;
      }
    }
  }

  /**
   * Create indexes for efficient queries
   */
  async createIndexes() {
    try {
      // Index for timestamp (for sorting)
      await this.client.postIndex({
        db: this.dbName,
        index: {
          fields: ['timestamp']
        },
        name: 'timestamp-index',
        type: 'json'
      });

      // Index for sessionId (for filtering)
      await this.client.postIndex({
        db: this.dbName,
        index: {
          fields: ['sessionId']
        },
        name: 'session-index',
        type: 'json'
      });

      // Index for rating (for analytics)
      await this.client.postIndex({
        db: this.dbName,
        index: {
          fields: ['rating']
        },
        name: 'rating-index',
        type: 'json'
      });

      console.log('✅ Database indexes created');
    } catch (error) {
      // Indexes might already exist, which is fine
      if (error.status !== 409) {
        console.warn('⚠️  Index creation warning:', error.message);
      }
    }
  }

  /**
   * Submit new feedback
   */
  async submitFeedback(feedbackData) {
    await this.initialize();

    const document = {
      rating: feedbackData.rating,
      comment: feedbackData.comment || '',
      timestamp: new Date().toISOString(),
      sessionId: process.env.SESSION_ID || 'bob-workshop-ipower-2026',
      metadata: {
        userAgent: feedbackData.userAgent || 'unknown',
        submittedFrom: feedbackData.submittedFrom || 'web'
      }
    };

    try {
      const response = await this.client.postDocument({
        db: this.dbName,
        document: document
      });

      return {
        success: true,
        id: response.result.id,
        rev: response.result.rev
      };
    } catch (error) {
      console.error('Error submitting feedback:', error);
      throw new Error('Failed to submit feedback');
    }
  }

  /**
   * Get all feedback for a session
   */
  async getAllFeedback(sessionId = null) {
    await this.initialize();

    const sid = sessionId || process.env.SESSION_ID || 'bob-workshop-ipower-2026';

    try {
      const response = await this.client.postFind({
        db: this.dbName,
        selector: {
          sessionId: sid
        },
        sort: [{ timestamp: 'desc' }],
        limit: 1000
      });

      return response.result.docs;
    } catch (error) {
      console.error('Error retrieving feedback:', error);
      throw new Error('Failed to retrieve feedback');
    }
  }

  /**
   * Get feedback statistics
   */
  async getStatistics(sessionId = null) {
    await this.initialize();

    const feedback = await this.getAllFeedback(sessionId);

    if (feedback.length === 0) {
      return {
        total: 0,
        average: 0,
        distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
      };
    }

    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let totalRating = 0;

    feedback.forEach(item => {
      const rating = item.rating;
      distribution[rating] = (distribution[rating] || 0) + 1;
      totalRating += rating;
    });

    return {
      total: feedback.length,
      average: (totalRating / feedback.length).toFixed(2),
      distribution: distribution,
      recentFeedback: feedback.slice(0, 10) // Last 10 items
    };
  }

  /**
   * Health check
   */
  async healthCheck() {
    try {
      await this.initialize();
      await this.client.getDatabaseInformation({ db: this.dbName });
      return { status: 'healthy', database: this.dbName };
    } catch (error) {
      return { status: 'unhealthy', error: error.message };
    }
  }
}

// Export singleton instance
module.exports = new DatabaseService();

// Made with Bob
