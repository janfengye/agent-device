import { aroundEach, test } from 'vitest';
import { mkdtempForTestSync } from '@agent-device/test-kit';
import { withIosContractDaemon } from './daemon-harness.ts';

// Keep the first daemon's claim live while the test opens the same simulator ID in a second daemon.
aroundEach(async (runTest) => {
  const inheritedClaimsDir = process.env.AGENT_DEVICE_CLAIMS_DIR;
  process.env.AGENT_DEVICE_CLAIMS_DIR = mkdtempForTestSync('shared-contract-claims-');
  try {
    await withIosContractDaemon([], async () => await runTest());
  } finally {
    if (inheritedClaimsDir === undefined) delete process.env.AGENT_DEVICE_CLAIMS_DIR;
    else process.env.AGENT_DEVICE_CLAIMS_DIR = inheritedClaimsDir;
  }
});

test('independent contract daemons can use their own fake simulator with the same ID', async () => {
  await withIosContractDaemon([], async () => {});
});
