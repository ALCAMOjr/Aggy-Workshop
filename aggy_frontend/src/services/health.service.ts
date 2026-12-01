import { healthRepository } from '@/repositories/health.repository';

/** Checks that both the API and database respond. */
export async function validateEnvironment(): Promise<void> {
  await Promise.all([healthRepository.server(), healthRepository.database()]);
}
