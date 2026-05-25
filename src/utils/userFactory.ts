import { randomUUID } from 'crypto';

/**
 * Generates a unique user payload for ParaBank registration.
 *
 * Uniqueness strategy: base36 timestamp + the first 8 hex chars of a v4 UUID.
 * Collision probability across runs is effectively zero, which matters because
 * ParaBank rejects duplicate usernames.
 */
export interface NewUser {
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  ssn: string;
  username: string;
  password: string;
}

export function generateUser(): NewUser {
  // ParaBank silently rejects usernames longer than ~16 chars with a misleading
  // "username already exists" error. Keep the username compact (~14 chars) while
  // still providing enough entropy to avoid collisions across runs.
  const rand = randomUUID().replace(/-/g, '').slice(0, 12); // 12 hex chars = 2^48 combos
  const username = `qa${rand}`; // 14 chars total
  const password = `Pw!${rand.slice(0, 8)}`; // ~11 chars, mixed case + symbol
  return {
    firstName: 'Incubyte',
    lastName: 'Candidate',
    address: '221B Baker Street',
    city: 'Bengaluru',
    state: 'Karnataka',
    zipCode: '560001',
    phone: '9999999999',
    ssn: '123-45-6789',
    username,
    password
  };
}
