import React, { useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useGetAssets } from "@hooks/index";
import { AssetTable } from "@components/index";
import { FiPlus } from "react-icons/fi";

export default function AssetListPage() {
  const [filters, setFilters] = useState({
    page: 1,
    limit: 20,
    search: "",
    status: "",
  });

  const { data, isLoading, refetch } = useGetAssets(filters);

  const handleSearch = (value: string) => {
    setFilters({ ...filters, search: value, page: 1 });
  };

  const handleStatusFilter = (status: string) => {
    setFilters({ ...filters, status, page: 1 });
  };

  return (
    <>
      <Head>
        <title>Asset List - Asset Management System</title>
      </Head>

      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Assets</h1>
          <Link
            href="/assets/create"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            <FiPlus /> Create Asset
          </Link>
        </div>

        <div className="bg-white p-4 rounded-md shadow-sm space-y-4">
          <div className="flex gap-4">
            <input
              type="text"
              placeholder="Search by code or name..."
              value={filters.search}
              onChange={(e) => handleSearch(e.target.value)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500"
            />
            <select
              value={filters.status}
              onChange={(e) => handleStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="MAINTENANCE">Maintenance</option>
              <option value="RETIRED">Retired</option>
            </select>
          </div>

          {data && (
            <AssetTable
              assets={data.data}
              isLoading={isLoading}
              onRefresh={() => refetch()}
            />
          )}

          {data && (
            <div className="flex justify-between items-center mt-4">
              <p className="text-sm text-gray-600">
                Showing {data.data.length} of {data.total} assets
              </p>
              <div className="flex gap-2">
                <button
                  disabled={data.page === 1}
                  onClick={() =>
                    setFilters({ ...filters, page: filters.page - 1 })
                  }
                  className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50"
                >
                  Previous
                </button>
                <span className="px-4 py-2">
                  Page {data.page} of {data.totalPages}
                </span>
                <button
                  disabled={data.page === data.totalPages}
                  onClick={() =>
                    setFilters({ ...filters, page: filters.page + 1 })
                  }
                  className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
