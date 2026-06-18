import { NextRequest } from 'next/server';
import { handleError } from '@/src/common/http';
import { QubitController } from '@/src/modules/qubits/qubitController';

// POST /api/qubits/convert
export async function POST(request: NextRequest) {
  try {
    return await QubitController.convertInr(request);
  } catch (e) {
    return handleError(e, 'Failed to convert INR to Qubits');
  }
}
