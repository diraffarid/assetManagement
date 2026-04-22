"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@services/index";
import { Asset, AssetCategory, PaginatedResponse, CreateAssetPayload, UpdateAssetPayload } from "@types/index";

// Query Keys
export const assetQueryKeys = {
  all: ["assets"] as const,
  lists: () => [...assetQueryKeys.all, "list"] as const,
  list: (filters: Record<string, any>) =>
    [...assetQueryKeys.lists(), { ...filters }] as const,
  details: () => [...assetQueryKeys.all, "detail"] as const,
  detail: (id: string) => [...assetQueryKeys.details(), id] as const,
  categories: () => [...assetQueryKeys.all, "categories"] as const,
};

// ============= ASSET QUERIES =============

export const useGetAssets = (params?: Record<string, any>) => {
  return useQuery<PaginatedResponse<Asset>>({
    queryKey: assetQueryKeys.list(params || {}),
    queryFn: () => apiClient.getAssets(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 3,
  });
};

export const useGetAsset = (id: string) => {
  return useQuery<Asset>({
    queryKey: assetQueryKeys.detail(id),
    queryFn: () => apiClient.getAsset(id),
    enabled: !!id,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

// ============= ASSET MUTATIONS =============

export const useCreateAsset = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateAssetPayload) => apiClient.createAsset(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: assetQueryKeys.lists(),
      });
    },
  });
};

export const useUpdateAsset = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateAssetPayload }) =>
      apiClient.updateAsset(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: assetQueryKeys.detail(data.id),
      });
      queryClient.invalidateQueries({
        queryKey: assetQueryKeys.lists(),
      });
    },
  });
};

export const useDeleteAsset = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiClient.deleteAsset(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: assetQueryKeys.lists(),
      });
    },
  });
};

// ============= QR CODE MUTATIONS =============

export const useGenerateQRCode = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (assetId: string) => apiClient.generateQRCode(assetId),
    onSuccess: (data, assetId) => {
      queryClient.invalidateQueries({
        queryKey: assetQueryKeys.detail(assetId),
      });
    },
  });
};

export const useGetQRCode = (assetId: string) => {
  return useQuery({
    queryKey: [...assetQueryKeys.detail(assetId), "qr"],
    queryFn: () => apiClient.getQRCode(assetId),
    enabled: !!assetId,
  });
};

// ============= MEDIA MUTATIONS =============

export const useUploadMedia = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      assetId,
      file,
      type,
    }: {
      assetId: string;
      file: File;
      type?: string;
    }) => apiClient.uploadMedia(assetId, file, type),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: assetQueryKeys.detail(variables.assetId),
      });
    },
  });
};

export const useGetAssetMedia = (assetId: string) => {
  return useQuery({
    queryKey: [...assetQueryKeys.detail(assetId), "media"],
    queryFn: () => apiClient.getAssetMedia(assetId),
    enabled: !!assetId,
  });
};

export const useDeleteMedia = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      assetId,
      mediaId,
    }: {
      assetId: string;
      mediaId: string;
    }) => apiClient.deleteMedia(assetId, mediaId),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: [...assetQueryKeys.detail(variables.assetId), "media"],
      });
    },
  });
};

// ============= CATEGORY QUERIES =============

export const useGetCategories = () => {
  return useQuery<AssetCategory[]>({
    queryKey: assetQueryKeys.categories(),
    queryFn: () => apiClient.getCategories(),
    staleTime: 30 * 60 * 1000, // 30 minutes
  });
};

export const useGetCategory = (id: string) => {
  return useQuery<AssetCategory>({
    queryKey: [...assetQueryKeys.categories(), id],
    queryFn: () => apiClient.getCategory(id),
    enabled: !!id,
  });
};

// ============= CATEGORY MUTATIONS =============

export const useCreateCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: any) => apiClient.createCategory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: assetQueryKeys.categories(),
      });
    },
  });
};

export const useUpdateCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      apiClient.updateCategory(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: assetQueryKeys.categories(),
      });
    },
  });
};

export const useDeleteCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiClient.deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: assetQueryKeys.categories(),
      });
    },
  });
};
