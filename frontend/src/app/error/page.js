"use client";

export default function ErrorPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
            <div className="text-center">
                <h1 className="text-4xl font-bold text-red-600 mb-4">Error</h1>
                <p className="text-gray-600 dark:text-gray-400">Something went wrong. Please try again later.</p>
            </div>
        </div>
    );
}
