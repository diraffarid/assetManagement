import React from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Link from "next/link";
import { useGetAsset, useUpdateAsset } from "@hooks/index";
import { AssetForm } from "@components/index";

export default function EditAssetPage() {
  const router = useRouter();
  const { id } = router.query;
  const { data: asset, isLoading } = useGetAsset(id as string);
  const updateAsset = useUpdateAsset();

  const handleSubmit = async (data: any) => {
    try {
      await updateAsset.mutateAsync({ id: asset!.id, data });
      router.push(`/assets/${asset!.id}`);
    } catch (error) {
      throw error;
    }
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading asset...</div>;
  }

  if (!asset) {
    return <div className="text-center py-8 text-red-600">Asset not found</div>;
  }

  return (
    <>
      <Head>
        <title>Edit {asset.asset_name} - Asset Management System</title>
      </Head>

      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link
            href={`/assets/${asset.id}`}
            className="text-blue-600 hover:underline"
          >
            ← Back to Asset
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Edit Asset</h1>
        </div>

        <div className="bg-white p-6 rounded-md shadow-sm">
          <AssetForm
            asset={asset}
            onSubmit={handleSubmit}
            isLoading={updateAsset.isPending}
          />
        </div>
      </div>
    </>
  );
}
