import { NextRequest } from 'next/server';
import { handleError } from '@/src/common/http';
import { QubitController } from '@/src/modules/qubits/qubitController';

// GET /api/qubits/balance
export async function GET(request: NextRequest) {
  try {
    return await QubitController.getBalance(request);
  } catch (e) {
    return handleError(e, 'Failed to fetch qubit balance');
  }
}
