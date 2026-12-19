import jwt from 'jsonwebtoken';

/**
 * Generates a signed JWT for the given user ID.
 * Throws an error if JWT_SECRET is not configured.
 */
const generateToken = (userId) => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET is not defined in environment variables');
  }

  return jwt.sign({ id: userId }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

export default generateToken;
