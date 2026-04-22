import React from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Link from "next/link";
import { useGetAsset } from "@hooks/index";
import { QRViewer, UploadMedia } from "@components/index";

export default function AssetDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { data: asset, isLoading } = useGetAsset(id as string);

  if (isLoading) {
    return <div className="text-center py-8">Loading asset...</div>;
  }

  if (!asset) {
    return <div className="text-center py-8 text-red-600">Asset not found</div>;
  }

  return (
    <>
      <Head>
        <title>{asset.asset_name} - Asset Management System</title>
      </Head>

      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <Link href="/assets" className="text-blue-600 hover:underline">
            ← Back to Assets
          </Link>
          <Link
            href={`/assets/${asset.id}/edit`}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Edit Asset
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-md shadow-sm">
              <h2 className="text-2xl font-bold mb-4">{asset.asset_name}</h2>
              <dl className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-sm font-medium text-gray-600">
                    Asset Code
                  </dt>
                  <dd className="text-lg font-semibold">{asset.asset_code}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-600">
                    Category
                  </dt>
                  <dd className="text-lg font-semibold">
                    {asset.category?.name || "-"}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-600">Status</dt>
                  <dd className="text-lg font-semibold">{asset.status}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-600">
                    Location
                  </dt>
                  <dd className="text-lg font-semibold">
                    {asset.location_id || "-"}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-600">
                    Created
                  </dt>
                  <dd className="text-lg font-semibold">
                    {new Date(asset.created_at).toLocaleDateString()}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-600">
                    Updated
                  </dt>
                  <dd className="text-lg font-semibold">
                    {new Date(asset.updated_at).toLocaleDateString()}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="bg-white p-6 rounded-md shadow-sm">
              <h3 className="text-xl font-bold mb-4">Media</h3>
              <UploadMedia assetId={asset.id} />
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white p-6 rounded-md shadow-sm">
              <h3 className="text-xl font-bold mb-4">QR Code</h3>
              <QRViewer assetId={asset.id} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
