import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { UpdateCouponSchema } from "@/src/modules/coupons/couponsSchema";
import { getCoupon, updateCoupon, deleteCoupon } from "@/src/modules/coupons/couponsService.server";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireSession(request, ["admin"]);
    const resolvedParams = await params;
    const [coupon] = await getCoupon(resolvedParams.id);
    if (!coupon) return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });
    return NextResponse.json({ success: true, data: coupon });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Unauthorized" }, { status: 401 });
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireSession(request, ["admin"]);
    const body = await request.json();
    const result = UpdateCouponSchema.safeParse(body);
    
    if (!result.success) {
      return NextResponse.json({ success: false, error: "Invalid data", details: result.error.issues }, { status: 400 });
    }

    const { expiresAt, ...rest } = result.data;
    const updateData = {
      ...rest,
      ...(expiresAt !== undefined ? { expiresAt: expiresAt ? new Date(expiresAt) : null } : {})
    };
    
    const resolvedParams = await params;
    const updateResult = await updateCoupon(resolvedParams.id, updateData);
    if (!updateResult) return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });
    const [updated] = updateResult;

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireSession(request, ["admin"]);
    const resolvedParams = await params;
    await deleteCoupon(resolvedParams.id);
    return NextResponse.json({ success: true, data: { deleted: true } });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Internal Server Error" }, { status: 500 });
  }
}
