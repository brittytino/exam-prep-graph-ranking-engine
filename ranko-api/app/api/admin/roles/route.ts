import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    
    const roles = [
      { id: 'super_admin', name: 'Super Admin', isDefault: true, desc: 'Full access to all features and settings. Can manage admins and all system configurations.', users: 1, permissions: 'All Access', status: 'Active', color: 'blue' },
      { id: 'admin', name: 'Admin', isDefault: false, desc: 'Access to manage users, content, tests, reports and other platform operations.', users: 5, permissions: '27 / 38', status: 'Active', color: 'indigo' },
      { id: 'users', name: 'Users', isDefault: false, desc: 'Limited access to own profile and assigned features.', users: 1245, permissions: '7 / 38', status: 'Active', color: 'green' },
    ];

    const permissionGroups = [
      {
        module: 'Dashboard',
        permissions: [
          { name: 'View Dashboard', super: true, admin: true, user: true },
          { name: 'Access Analytics', super: true, admin: true, user: false },
        ]
      },
      {
        module: 'User Management',
        permissions: [
          { name: 'View Users', super: true, admin: true, user: false },
          { name: 'Add New Users', super: true, admin: true, user: false },
          { name: 'Edit Users', super: true, admin: true, user: false },
          { name: 'Delete Users', super: true, admin: false, user: false },
        ]
      },
      {
        module: 'Content Management',
        permissions: [
          { name: 'Manage Courses', super: true, admin: true, user: false },
          { name: 'Manage Tests', super: true, admin: true, user: false },
          { name: 'Manage Content', super: true, admin: true, user: false },
          { name: 'Manage Materials', super: true, admin: true, user: false },
        ]
      }
    ];

    return NextResponse.json({ success: true, data: { roles, permissionGroups } });
  } catch {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
}
