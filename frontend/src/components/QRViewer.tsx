"use client";

import React from "react";
import { useGetQRCode, useGenerateQRCode } from "@hooks/index";
import toast from "react-hot-toast";
import { FiDownload } from "react-icons/fi";

interface QRViewerProps {
  assetId: string;
}

export const QRViewer: React.FC<QRViewerProps> = ({ assetId }) => {
  const { data: qrData, isLoading: isLoadingQR } = useGetQRCode(assetId);
  const generateQR = useGenerateQRCode();

  const handleGenerateQR = async () => {
    try {
      await generateQR.mutateAsync(assetId);
      toast.success("QR code generated successfully");
    } catch (error) {
      toast.error("Failed to generate QR code");
    }
  };

  const handleDownload = async () => {
    if (!qrData?.qr_code) return;

    const link = document.createElement("a");
    link.href = qrData.qr_code;
    link.download = `qr-code-${assetId}.png`;
    link.click();
  };

  if (isLoadingQR) {
    return <div className="text-center py-8">Loading QR code...</div>;
  }

  if (!qrData?.qr_code) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600 mb-4">No QR code found for this asset</p>
        <button
          onClick={handleGenerateQR}
          disabled={generateQR.isPending}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
        >
          {generateQR.isPending ? "Generating..." : "Generate QR Code"}
        </button>
      </div>
    );
  }

  return (
    <div className="text-center py-8">
      <img src={qrData.qr_code} alt="QR Code" className="w-48 h-48 mx-auto mb-4" />
      <button
        onClick={handleDownload}
        className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
      >
        <FiDownload /> Download QR Code
      </button>
    </div>
  );
};
