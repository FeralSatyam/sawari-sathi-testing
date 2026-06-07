const path = require('path');
const Joi = require('joi');

require('dotenv').config({ path: path.resolve(__dirname, '../../../../.env') });
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const envSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().default(3000),
  MONGODB_URI: Joi.string().default('mongodb://127.0.0.1:27017/sawari-sathi'),
  REDIS_URL: Joi.string().default('redis://127.0.0.1:6379'),
  JWT_ACCESS_SECRET: Joi.string().default('dev-access-secret-change-me'),
  JWT_REFRESH_SECRET: Joi.string().default('dev-refresh-secret-change-me'),
  JWT_ACCESS_EXPIRY: Joi.string().default('15m'),
  JWT_REFRESH_EXPIRY: Joi.string().default('7d'),
  GOOGLE_MAPS_API_KEY: Joi.string().allow('').default(''),
  SPARROW_SMS_TOKEN: Joi.string().allow('').default(''),
  SPARROW_SMS_FROM: Joi.string().default('SawariSathi'),
  FCM_SERVER_KEY: Joi.string().allow('').default(''),
  FIREBASE_PROJECT_ID: Joi.string().allow('').default(''),
  FIREBASE_CLIENT_EMAIL: Joi.string().allow('').default(''),
  FIREBASE_PRIVATE_KEY: Joi.string().allow('').default(''),
  AWS_ACCESS_KEY_ID: Joi.string().allow('').default(''),
  AWS_SECRET_ACCESS_KEY: Joi.string().allow('').default(''),
  AWS_S3_BUCKET: Joi.string().default('sawari-sathi-uploads'),
  AWS_REGION: Joi.string().default('ap-south-1'),
  ESEWA_MERCHANT_ID: Joi.string().allow('').default(''),
  ESEWA_SECRET_KEY: Joi.string().allow('').default(''),
  ESEWA_VERIFY_URL: Joi.string().default('https://esewa.com.np/epay/transrec'),
  KHALTI_SECRET_KEY: Joi.string().allow('').default(''),
  KHALTI_API_URL: Joi.string().default('https://khalti.com/api/v2'),
  APP_URL: Joi.string().default('http://localhost:3000'),
}).unknown(true);

const { value, error } = envSchema.validate(process.env, { abortEarly: false });

if (error) {
  const messages = error.details.map((d) => d.message).join('; ');
  throw new Error(`Environment validation failed: ${messages}`);
}

module.exports = value;
