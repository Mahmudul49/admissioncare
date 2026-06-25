"use client";
import { useEffect } from "react";

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 font-bangla">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold">কিছু একটা সমস্যা হয়েছে</h1>
        <p className="mt-2 text-sm text-muted-foreground">আবার চেষ্টা করুন।</p>
        <button onClick={() => reset()} className="mt-6 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
          পুনরায় লোড করুন
        </button>
      </div>
    </div>
  );
}
