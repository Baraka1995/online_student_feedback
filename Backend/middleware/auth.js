const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Authentication middleware
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token is required'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    
    // Check if user still exists
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        is_active: true
      }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.is_active) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(403).json({
        success: false,
        message: 'Invalid token'
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(403).json({
        success: false,
        message: 'Token expired'
      });
    }
    
    console.error('Auth middleware error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Authorization middleware for specific roles
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions'
      });
    }

    next();
  };
};

// Logging middleware for user actions
const logAction = (action) => {
  return async (req, res, next) => {
    try {
      // Store action info for logging after response
      req.actionInfo = {
        action,
        userId: req.user?.id || null,
        ipAddress: req.ip || req.connection.remoteAddress,
        userAgent: req.get('User-Agent'),
        timestamp: new Date()
      };
      
      // Override res.json to log action before sending response
      const originalJson = res.json;
      res.json = function(body) {
        // Log successful actions
        if (body.success && req.actionInfo) {
          console.log(`[${req.actionInfo.timestamp.toISOString()}] Action: ${action} | User: ${req.actionInfo.userId || 'Anonymous'} | IP: ${req.actionInfo.ipAddress}`);
          
          // Optionally save to database
          if (req.actionInfo.userId) {
            prisma.systemLog.create({
              data: {
                user_id: req.actionInfo.userId,
                action: action,
                ip_address: req.actionInfo.ipAddress,
                user_agent: req.actionInfo.userAgent,
                details: JSON.stringify({
                  method: req.method,
                  url: req.originalUrl,
                  body: req.body,
                  success: body.success || false
                })
              }
            }).catch(err => console.error('Failed to log activity:', err));
          }
        }
        
        return originalJson.call(this, body);
      };
      
      next();
    } catch (error) {
      console.error('Logging middleware error:', error);
      next(); // Continue even if logging fails
    }
  };
};

// Rate limiting middleware (basic implementation)
const rateLimit = (windowMs = 15 * 60 * 1000, max = 100) => {
  const requests = new Map();
  
  return (req, res, next) => {
    const key = req.ip || req.connection.remoteAddress;
    const now = Date.now();
    
    if (!requests.has(key)) {
      requests.set(key, []);
    }
    
    const userRequests = requests.get(key);
    
    // Remove old requests outside the window
    const validRequests = userRequests.filter(time => now - time < windowMs);
    
    if (validRequests.length >= max) {
      return res.status(429).json({
        success: false,
        message: 'Too many requests, please try again later'
      });
    }
    
    validRequests.push(now);
    requests.set(key, validRequests);
    
    next();
  };
};

module.exports = {
  authenticateToken,
  authorizeRoles,
  logAction,
  rateLimit
};
