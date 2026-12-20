import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { CreateCouponSchema } from "@/src/modules/coupons/couponsSchema";
import { createCoupon, listCoupons } from "@/src/modules/coupons/couponsService.server";

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const coupons = await listCoupons();
    return NextResponse.json({ success: true, data: coupons });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Unauthorized" }, { status: 401 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const body = await request.json();
    const result = CreateCouponSchema.safeParse(body);
    
    if (!result.success) {
      return NextResponse.json({ success: false, error: "Invalid data", details: result.error.issues }, { status: 400 });
    }
    
    const { expiresAt, ...rest } = result.data;
    const couponData = {
      ...rest,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
    };
    
    const [coupon] = await createCoupon(couponData);
    return NextResponse.json({ success: true, data: coupon });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Internal Server Error" }, { status: 500 });
  }
}
