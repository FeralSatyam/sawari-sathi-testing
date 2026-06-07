import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * @param {string} key
 * @param {string} value
 * @returns {Promise<void>}
 */
export async function setItem(key, value) {
  await AsyncStorage.setItem(key, value);
}

/**
 * @param {string} key
 * @returns {Promise<string|null>}
 */
export async function getItem(key) {
  return AsyncStorage.getItem(key);
}

/**
 * @param {string} key
 * @returns {Promise<void>}
 */
export async function removeItem(key) {
  await AsyncStorage.removeItem(key);
}

/**
 * @param {string} key
 * @param {object} value
 * @returns {Promise<void>}
 */
export async function setObject(key, value) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

/**
 * @param {string} key
 * @returns {Promise<object|null>}
 */
export async function getObject(key) {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
