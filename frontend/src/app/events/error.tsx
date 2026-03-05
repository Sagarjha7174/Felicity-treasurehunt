'use client'

import Link from "next/link";

const ErrorPage = () => {

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <h1 className="text-4xl font-bold text-red-600 mb-4">Ayo, what?</h1>
      <p className="text-lg text-gray-600 mb-8 px-4 text-center">We couldn't find the event you're looking for.</p>
      <Link
        href={"/"}
        className="px-6 py-3 bg-blue-500 text-white font-semibold rounded-lg shadow-md hover:bg-blue-600 focus:outline-none"
      >
        Dashboard
      </Link>
    </div>
  );
};

export default ErrorPage;
