import prisma from "@/src/common/prisma";
import { transactQubits } from "@/src/modules/qubits/qubitService";

export async function getMockTestProducts(userId: string) {
  const products = await prisma.mockTestProduct.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
  });

  const accesses = await prisma.mockTestAccess.findMany({
    where: { userId },
  });

  const accessMap = new Set(accesses.map((a: any) => a.productId));

  return products.map((p: any) => ({
    ...p,
    hasAccess: accessMap.has(p.id) || p.isFree,
  }));
}

export async function purchaseMockTest(userId: string, productId: string, methodInput: "QUBITS" | "INR") {
  let method = methodInput as string;
  const product = await prisma.mockTestProduct.findUnique({
    where: { id: productId },
  });

  if (!product) throw new Error("Product not found");
  if (product.isFree) method = "FREE" as any;

  // Check existing access
  const existing = await prisma.mockTestAccess.findUnique({
    where: { userId_productId: { userId, productId } },
  });
  if (existing) throw new Error("Already purchased");

  if (method === "QUBITS") {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.qubitBalance < product.priceQubits) {
      throw new Error("Insufficient Qubits");
    }

    await transactQubits(
      userId,
      -product.priceQubits, // Deduct qubits
      "MOCK_TEST_PURCHASE" as any,
      product.id,
      `mock-purchase-${product.id}-${userId}`
    );
  } else if (method === "INR") {
    // Ideally verify Razorpay payment here... assuming verified for MVP
  }

  const access = await prisma.mockTestAccess.create({
    data: {
      userId,
      productId,
      paymentMethod: (method === "FREE" ? "FREE" : method) as any,
      amountPaid: method === "QUBITS" ? product.priceQubits : product.pricePaise,
    },
  });

  return access;
}
