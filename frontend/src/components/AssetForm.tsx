"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Asset, AssetStatus } from "@types/index";
import { useGetCategories } from "@hooks/index";
import toast from "react-hot-toast";

const assetFormSchema = z.object({
  asset_name: z.string().min(3, "Asset name must be at least 3 characters"),
  category_id: z.string().uuid("Invalid category"),
  location_id: z.string().uuid("Invalid location").optional().or(z.literal("")),
  status: z.enum(["ACTIVE", "INACTIVE", "MAINTENANCE", "RETIRED"]).optional(),
  parent_asset_id: z.string().uuid().optional().or(z.literal("")),
});

type AssetFormSchema = z.infer<typeof assetFormSchema>;

interface AssetFormProps {
  asset?: Asset;
  onSubmit: (data: any) => Promise<void>;
  isLoading?: boolean;
}

export const AssetForm: React.FC<AssetFormProps> = ({
  asset,
  onSubmit,
  isLoading = false,
}) => {
  const { data: categories } = useGetCategories();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AssetFormSchema>({
    resolver: zodResolver(assetFormSchema),
    defaultValues: asset
      ? {
          asset_name: asset.asset_name,
          category_id: asset.category_id,
          location_id: asset.location_id || "",
          status: asset.status as AssetStatus,
          parent_asset_id: asset.parent_asset_id || "",
        }
      : {},
  });

  const onFormSubmit = async (data: AssetFormSchema) => {
    try {
      await onSubmit(data);
      toast.success(asset ? "Asset updated successfully" : "Asset created successfully");
    } catch (error) {
      toast.error("Failed to save asset");
    }
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Asset Name *
        </label>
        <input
          type="text"
          {...register("asset_name")}
          className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500"
          disabled={isLoading}
        />
        {errors.asset_name && (
          <p className="mt-1 text-sm text-red-600">{errors.asset_name.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Category *
        </label>
        <select
          {...register("category_id")}
          className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500"
          disabled={isLoading}
        >
          <option value="">Select a category</option>
          {categories?.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        {errors.category_id && (
          <p className="mt-1 text-sm text-red-600">{errors.category_id.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Location
        </label>
        <input
          type="text"
          {...register("location_id")}
          placeholder="Optional"
          className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500"
          disabled={isLoading}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Status
        </label>
        <select
          {...register("status")}
          className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500"
          disabled={isLoading}
        >
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
          <option value="MAINTENANCE">Maintenance</option>
          <option value="RETIRED">Retired</option>
        </select>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
      >
        {isLoading
          ? "Saving..."
          : asset
            ? "Update Asset"
            : "Create Asset"}
      </button>
    </form>
  );
};
