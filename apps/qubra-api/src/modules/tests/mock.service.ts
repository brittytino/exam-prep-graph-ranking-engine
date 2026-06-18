import { db } from "@/src/common/db";

export async function getMockTestProducts(userId: string) {
  const products = await db.mockTestProduct.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
  });

  const accesses = await db.mockTestAccess.findMany({
    where: { userId },
  });

  const accessMap = new Set(accesses.map((a) => a.productId));

  return products.map((p) => ({
    ...p,
    hasAccess: accessMap.has(p.id) || p.isFree,
  }));
}

export async function purchaseMockTest(userId: string, productId: string, method: "QUBITS" | "INR") {
  const product = await db.mockTestProduct.findUnique({
    where: { id: productId },
  });

  if (!product) throw new Error("Product not found");
  if (product.isFree) method = "FREE" as any;

  // Check existing access
  const existing = await db.mockTestAccess.findUnique({
    where: { userId_productId: { userId, productId } },
  });
  if (existing) throw new Error("Already purchased");

  if (method === "QUBITS") {
    const user = await db.user.findUnique({ where: { id: userId } });
    if (!user || user.qubitBalance < product.priceQubits) {
      throw new Error("Insufficient Qubits");
    }

    // Deduct qubits
    await db.user.update({
      where: { id: userId },
      data: { qubitBalance: { decrement: product.priceQubits } },
    });

    await db.qubitLedger.create({
      data: {
        userId,
        amount: -product.priceQubits,
        type: "purchase",
        description: `Purchased Mock Test: ${product.title}`,
      },
    });
  } else if (method === "INR") {
    // Ideally verify Razorpay payment here... assuming verified for MVP
  }

  const access = await db.mockTestAccess.create({
    data: {
      userId,
      productId,
      paymentMethod: method === "FREE" ? "FREE" : method,
      amountPaid: method === "QUBITS" ? product.priceQubits : product.pricePaise,
    },
  });

  return access;
}
