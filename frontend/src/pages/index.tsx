import React from "react";
import Head from "next/head";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

export default function HomePage() {
  return (
    <>
      <Head>
        <title>Asset Management System</title>
      </Head>

      <div className="text-center space-y-8 py-12">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Asset Management System
          </h1>
          <p className="text-xl text-gray-600">
            Manage your assets efficiently with multi-tenant support
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mt-12">
          <Link
            href="/assets"
            className="p-6 bg-white rounded-lg shadow-sm hover:shadow-md transition"
          >
            <h2 className="text-xl font-semibold mb-2">View Assets</h2>
            <p className="text-gray-600 mb-4">
              Browse and manage all your assets
            </p>
            <div className="flex items-center justify-center text-blue-600">
              <FiArrowRight />
            </div>
          </Link>

          <Link
            href="/assets/create"
            className="p-6 bg-white rounded-lg shadow-sm hover:shadow-md transition"
          >
            <h2 className="text-xl font-semibold mb-2">Create Asset</h2>
            <p className="text-gray-600 mb-4">Add a new asset to the system</p>
            <div className="flex items-center justify-center text-green-600">
              <FiArrowRight />
            </div>
          </Link>

          <div className="p-6 bg-gray-50 rounded-lg">
            <h2 className="text-xl font-semibold mb-2">Features</h2>
            <ul className="text-sm text-gray-600 space-y-2 text-left">
              <li>✓ Multi-tenant support</li>
              <li>✓ QR code generation</li>
              <li>✓ Media upload</li>
              <li>✓ Asset lifecycle tracking</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
