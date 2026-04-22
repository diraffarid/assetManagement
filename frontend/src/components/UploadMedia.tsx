"use client";

import React, { useState } from "react";
import { useUploadMedia, useGetAssetMedia, useDeleteMedia } from "@hooks/index";
import toast from "react-hot-toast";
import { FiTrash2, FiDownload } from "react-icons/fi";

interface UploadMediaProps {
  assetId: string;
}

export const UploadMedia: React.FC<UploadMediaProps> = ({ assetId }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const uploadMedia = useUploadMedia();
  const { data: mediaItems } = useGetAssetMedia(assetId);
  const deleteMedia = useDeleteMedia();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error("Please select a file");
      return;
    }

    try {
      await uploadMedia.mutateAsync({
        assetId,
        file: selectedFile,
      });
      setSelectedFile(null);
      toast.success("Media uploaded successfully");
    } catch (error) {
      toast.error("Failed to upload media");
    }
  };

  const handleDelete = async (mediaId: string) => {
    if (confirm("Are you sure you want to delete this media?")) {
      try {
        await deleteMedia.mutateAsync({ assetId, mediaId });
        toast.success("Media deleted successfully");
      } catch (error) {
        toast.error("Failed to delete media");
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-gray-50 p-4 rounded-md">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Upload Media
        </label>
        <div className="flex gap-2">
          <input
            type="file"
            onChange={handleFileChange}
            disabled={uploadMedia.isPending}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md"
          />
          <button
            onClick={handleUpload}
            disabled={uploadMedia.isPending || !selectedFile}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
          >
            {uploadMedia.isPending ? "Uploading..." : "Upload"}
          </button>
        </div>
      </div>

      {mediaItems && mediaItems.length > 0 && (
        <div className="bg-white p-4 rounded-md border border-gray-200">
          <h3 className="font-semibold mb-3">Media Files</h3>
          <div className="space-y-2">
            {mediaItems.map((media) => (
              <div
                key={media.id}
                className="flex items-center justify-between p-2 border border-gray-200 rounded"
              >
                <div>
                  <p className="font-medium">{media.file_name}</p>
                  <p className="text-sm text-gray-500">
                    {media.type} • {(media.file_size / 1024).toFixed(2)} KB
                  </p>
                </div>
                <div className="flex gap-2">
                  {media.type === "IMAGE" && (
                    <a
                      href={media.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                    >
                      <FiDownload size={18} />
                    </a>
                  )}
                  <button
                    onClick={() => handleDelete(media.id)}
                    disabled={deleteMedia.isPending}
                    className="p-2 text-red-600 hover:bg-red-50 rounded"
                  >
                    <FiTrash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
