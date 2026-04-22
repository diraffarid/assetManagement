import React from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Link from "next/link";
import { AssetForm } from "@components/index";
import { useCreateAsset } from "@hooks/index";

export default function CreateAssetPage() {
  const router = useRouter();
  const createAsset = useCreateAsset();

  const handleSubmit = async (data: any) => {
    try {
      await createAsset.mutateAsync(data);
      router.push("/assets");
    } catch (error) {
      throw error;
    }
  };

  return (
    <>
      <Head>
        <title>Create Asset - Asset Management System</title>
      </Head>

      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/assets" className="text-blue-600 hover:underline">
            ← Back to Assets
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Create New Asset</h1>
        </div>

        <div className="bg-white p-6 rounded-md shadow-sm">
          <AssetForm
            onSubmit={handleSubmit}
            isLoading={createAsset.isPending}
          />
        </div>
      </div>
    </>
  );
}
