import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getPrescriptionTemplate,
  updatePrescriptionTemplate,
  uploadPrescriptionImage,
  deletePrescriptionImage,
} from '../api/clinicSettingsApi';
import { DEFAULT_PRESCRIPTION_SETTINGS, ALLOWED_IMAGE_CONFIG } from '../constants/prescriptionConstants';

export const prescriptionTemplateKeys = {
  all: ['clinic-settings', 'prescription-template'],
  doctor: (branchId, doctorId) => [...prescriptionTemplateKeys.all, branchId || 'default', doctorId || 'default'],
};

export function usePrescriptionTemplate(branchId, doctorId = null) {
  const { t } = useTranslation(['settings', 'common']);
  const queryClient = useQueryClient();
  const [statusMessage, setStatusMessage] = useState(null);

  const queryKey = prescriptionTemplateKeys.doctor(branchId, doctorId);

  // 1. Fetch template settings
  const {
    data: settings = DEFAULT_PRESCRIPTION_SETTINGS,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey,
    queryFn: () => getPrescriptionTemplate(branchId, doctorId),
    staleTime: 1000 * 60 * 5,
  });

  const showStatus = useCallback((type, text) => {
    setStatusMessage({ type, text });
    setTimeout(() => {
      setStatusMessage((prev) => (prev?.text === text ? null : prev));
    }, 4000);
  }, []);

  // 2. Save settings mutation
  const saveMutation = useMutation({
    mutationFn: (updatedPayload) => updatePrescriptionTemplate(updatedPayload, branchId, doctorId),
    onSuccess: (savedData) => {
      queryClient.setQueryData(queryKey, savedData);
      showStatus('success', t('settings:prescription.save_success'));
    },
    onError: (err) => {
      const msg = err?.response?.data?.message || t('settings:prescription.save_error');
      showStatus('error', msg);
    },
  });

  // 3. Upload image mutation (handles either raw File or { file, imageType })
  const uploadMutation = useMutation({
    mutationFn: (args) => {
      const file = args?.file ? args.file : args;
      const imageType = args?.imageType ? args.imageType : 'image';
      return uploadPrescriptionImage(file, branchId, doctorId, imageType);
    },
    onSuccess: (updatedTemplate) => {
      queryClient.setQueryData(queryKey, updatedTemplate);
      showStatus('success', t('settings:prescription.upload_success'));
    },
    onError: (err) => {
      const msg = err?.response?.data?.message || t('settings:prescription.upload_error');
      showStatus('error', msg);
    },
  });

  // 4. Delete image mutation (handles either raw string imageType or void)
  const deleteMutation = useMutation({
    mutationFn: (arg) => {
      const imageType = typeof arg === 'string' ? arg : 'image';
      return deletePrescriptionImage(branchId, doctorId, imageType);
    },
    onSuccess: (updatedTemplate) => {
      queryClient.setQueryData(queryKey, updatedTemplate);
      showStatus('success', t('settings:prescription.delete_success'));
    },
    onError: (err) => {
      const msg = err?.response?.data?.message || t('settings:prescription.delete_error');
      showStatus('error', msg);
    },
  });

  // Client-side file pre-validation
  const validateImageFile = useCallback((file) => {
    if (!file) return t('settings:prescription.validation.no_file');
    if (!ALLOWED_IMAGE_CONFIG.mimeTypes.includes(file.type)) {
      return t('settings:prescription.validation.unsupported_type', {
        type: file.type || t('common:status.unknown'),
      });
    }
    if (file.size > ALLOWED_IMAGE_CONFIG.maxSizeBytes) {
      return t('settings:prescription.validation.max_size', {
        max: ALLOWED_IMAGE_CONFIG.maxSizeFormatted,
      });
    }
    return null;
  }, [t]);

  return {
    settings,
    isLoading,
    isError,
    error,
    refetch,
    isSaving: saveMutation.isPending,
    isUploading: uploadMutation.isPending,
    isDeleting: deleteMutation.isPending,
    statusMessage,
    saveSettings: saveMutation.mutateAsync,
    uploadImage: (file, imageType = 'image') => uploadMutation.mutateAsync({ file, imageType }),
    deleteImage: (imageType = 'image') => deleteMutation.mutateAsync(imageType),
    validateImageFile,
  };
}

export default usePrescriptionTemplate;
