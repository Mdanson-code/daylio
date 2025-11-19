/**
 * Local Authentication Service
 * Handles user authentication using localStorage with password hashing
 */

interface StoredUser {
  username: string;
  passwordHash: string;
  salt: string; // Random salt for password hashing
  userId: string;
  createdAt: string;
}

const STORAGE_KEY = 'daylio_user';
const CURRENT_USER_KEY = 'daylio_current_user';

/**
 * Hash password using PBKDF2 (secure password hashing)
 * Uses 100,000 iterations for protection against brute force attacks
 */
async function hashPassword(password: string, salt: string): Promise<string> {
  const encoder = new TextEncoder();
  
  // Import password as key material
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  
  // Derive secure hash with 100,000 iterations
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: encoder.encode(salt),
      iterations: 100000, // High iteration count for security
      hash: 'SHA-256'
    },
    keyMaterial,
    256 // 256 bits output
  );
  
  // Convert to hex string
  const hashArray = Array.from(new Uint8Array(derivedBits));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Generate a random salt for password hashing
 */
function generateSalt(): string {
  const saltArray = new Uint8Array(16); // 16 bytes = 128 bits
  crypto.getRandomValues(saltArray);
  return Array.from(saltArray)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Generate a unique user ID
 */
function generateUserId(): string {
  return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * Check if a user already exists
 */
export function userExists(): boolean {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored !== null;
}

/**
 * Sign up a new user (first time setup)
 */
export async function signUp(username: string, password: string): Promise<{ userId: string; username: string }> {
  if (userExists()) {
    throw new Error('User already exists. Please login instead.');
  }

  if (!username || username.trim().length < 3) {
    throw new Error('Username must be at least 3 characters long');
  }

  if (!password || password.length < 8) {
    throw new Error('Password must be at least 8 characters long');
  }

  const userId = generateUserId();
  const salt = generateSalt(); // Generate random salt
  const passwordHash = await hashPassword(password, salt);

  const user: StoredUser = {
    username: username.trim(),
    passwordHash,
    salt,
    userId,
    createdAt: new Date().toISOString()
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  localStorage.setItem(CURRENT_USER_KEY, userId);
  localStorage.setItem('daylio_username', username.trim());

  return { userId, username: username.trim() };
}

/**
 * Sign in an existing user
 */
export async function signIn(username: string, password: string): Promise<{ userId: string; username: string }> {
  const stored = localStorage.getItem(STORAGE_KEY);
  
  if (!stored) {
    throw new Error('No user found. Please sign up first.');
  }

  const user: StoredUser = JSON.parse(stored);

  if (user.username !== username.trim()) {
    throw new Error('Invalid username or password');
  }

  // Use stored salt for password verification
  const salt = user.salt || user.userId; // Fallback for old users without salt
  const passwordHash = await hashPassword(password, salt);

  if (passwordHash !== user.passwordHash) {
    throw new Error('Invalid username or password');
  }

  localStorage.setItem(CURRENT_USER_KEY, user.userId);
  localStorage.setItem('daylio_username', user.username);

  return { userId: user.userId, username: user.username };
}

/**
 * Sign out current user
 */
export function signOut(): void {
  localStorage.removeItem(CURRENT_USER_KEY);
  localStorage.removeItem('daylio_username');
}

/**
 * Get current user if logged in
 */
export function getCurrentUser(): { userId: string; username: string } | null {
  const currentUserId = localStorage.getItem(CURRENT_USER_KEY);
  const stored = localStorage.getItem(STORAGE_KEY);
  
  if (!currentUserId || !stored) {
    return null;
  }

  const user: StoredUser = JSON.parse(stored);
  
  if (user.userId !== currentUserId) {
    return null;
  }

  return { userId: user.userId, username: user.username };
}

/**
 * Check if user is currently logged in
 */
export function isLoggedIn(): boolean {
  return getCurrentUser() !== null;
}
