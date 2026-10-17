import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

export const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required. Please log in.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'mistri_q_super_secret_jwt_key_2026_secure');
    
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'User account not found.' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired session token.' });
  }
};

export const requireAdmin = async (req, res, next) => {
  const adminEmail = (process.env.ADMIN_EMAIL || 'jahmed9832@gmail.com').toLowerCase();
  
  const isEmailMatch = req.user?.email && req.user.email.toLowerCase() === adminEmail;
  const isPhoneMatch = req.user?.phone && (req.user.phone.includes('01406791944') || req.user.phone.includes('1406791944') || req.user.phone.includes('01700000001'));
  const isRoleAdmin = req.user?.role === 'admin';

  if (!req.user || (!isEmailMatch && !isPhoneMatch && !isRoleAdmin)) {
    return res.status(403).json({ 
      message: 'Forbidden: Super Admin access is strictly reserved for jahmed9832@gmail.com' 
    });
  }

  // Ensure role is admin in database
  if (req.user.role !== 'admin') {
    req.user.role = 'admin';
    try {
      await User.findByIdAndUpdate(req.user._id, { role: 'admin' });
    } catch (e) {
      // ignore
    }
  }

  next();
};

export const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden. You do not have permission for this action.' });
    }
    next();
  };
};

export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'mistri_q_super_secret_jwt_key_2026_secure');
      const user = await User.findById(decoded.id).select('-password');
      if (user) req.user = user;
    }
  } catch (e) {
    // ignore optional token failure
  }
  next();
};
