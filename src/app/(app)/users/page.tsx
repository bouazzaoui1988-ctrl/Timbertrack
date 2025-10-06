"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/firebase";

export default function UsersPage() {
    const router = useRouter();
    const { profile, isUserLoading } = useUser();

    // Redirect logic
    React.useEffect(() => {
        if (!isUserLoading) {
            // If user data has loaded, redirect to dashboard.
            // This page is now deprecated.
            router.push('/dashboard');
        }
    }, [profile, isUserLoading, router]);

    // Render nothing or a loading indicator while redirecting
    return null;
}
