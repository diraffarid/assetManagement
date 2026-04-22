"use client";

import React, { useState } from "react";
import { Asset, AssetStatus } from "@types/index";
import { useDeleteAsset } from "@hooks/index";
import Link from "next/link";
import { FiEdit, FiTrash2, FiEye } from "react-icons/fi";
import toast from "react-hot-toast";

interface AssetTableProps {
  assets: Asset[];
  isLoading?: boolean;
  onRefresh?: () => void;
}

const statusColors: Record<AssetStatus, string> = {
  ACTIVE: "bg-green-100 text-green-800",
  INACTIVE: "bg-gray-100 text-gray-800",
  MAINTENANCE: "bg-yellow-100 text-yellow-800",
  RETIRED: "bg-red-100 text-red-800",
};

export const AssetTable: React.FC<AssetTableProps> = ({
  assets,
  isLoading = false,
  onRefresh,
}) => {
  const deleteAsset = useDeleteAsset();

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this asset?")) {
      try {
        await deleteAsset.mutateAsync(id);
        toast.success("Asset deleted successfully");
        onRefresh?.();
      } catch (error) {
        toast.error("Failed to delete asset");
      }
    }
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading assets...</div>;
  }

  if (assets.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No assets found. Create one to get started.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-collapse border border-gray-300">
        <thead className="bg-gray-100">
          <tr>
            <th className="border border-gray-300 px-4 py-2 text-left">Code</th>
            <th className="border border-gray-300 px-4 py-2 text-left">Name</th>
            <th className="border border-gray-300 px-4 py-2 text-left">
              Category
            </th>
            <th className="border border-gray-300 px-4 py-2 text-left">Status</th>
            <th className="border border-gray-300 px-4 py-2 text-left">
              Created
            </th>
            <th className="border border-gray-300 px-4 py-2 text-center">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {assets.map((asset) => (
            <tr key={asset.id} className="hover:bg-gray-50">
              <td className="border border-gray-300 px-4 py-2">
                {asset.asset_code}
              </td>
              <td className="border border-gray-300 px-4 py-2">
                {asset.asset_name}
              </td>
              <td className="border border-gray-300 px-4 py-2">
                {asset.category?.name || "-"}
              </td>
              <td className="border border-gray-300 px-4 py-2">
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    statusColors[asset.status as AssetStatus]
                  }`}
                >
                  {asset.status}
                </span>
              </td>
              <td className="border border-gray-300 px-4 py-2">
                {new Date(asset.created_at).toLocaleDateString()}
              </td>
              <td className="border border-gray-300 px-4 py-2 text-center">
                <div className="flex gap-2 justify-center">
                  <Link
                    href={`/assets/${asset.id}`}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                    title="View"
                  >
                    <FiEye size={18} />
                  </Link>
                  <Link
                    href={`/assets/${asset.id}/edit`}
                    className="p-2 text-green-600 hover:bg-green-50 rounded"
                    title="Edit"
                  >
                    <FiEdit size={18} />
                  </Link>
                  <button
                    onClick={() => handleDelete(asset.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded"
                    title="Delete"
                    disabled={deleteAsset.isPending}
                  >
                    <FiTrash2 size={18} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
