import { useState } from "react";
import axios from "axios";
import { API_URLs } from "@/lib/apis";
import { useToast } from "@/components/ui/use-toast";

export function useSyntheticData() {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const uploadFiles = async (files) => {
    setLoading(true);
    try {
      const formData = new FormData();
      files.forEach((file) => formData.append("files", file));

      const response = await axios.post(
        API_URLs.synthetic_data_upload,
        formData
      );
      return response.data;
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Upload failed",
        description: error.response?.data?.message || "Error uploading files",
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const previewData = async (tableName) => {
    setLoading(true);
    try {
      const response = await axios.post(API_URLs.synthetic_data_preview, {
        table_name: tableName,
      });
      return response.data;
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Preview failed",
        description: error.response?.data?.message || "Error previewing data",
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const generateData = async (metadata, numSamples) => {
    setLoading(true);
    try {
      // const response = await axios.post(API_URLs.dataforge_generate_data, {
      //   metadata,
      //   no_of_samples: numSamples
      // }, {
      //   responseType: 'blob'
      // });
      const response =
        await protectedApiClient.syntheticDataGenerator.dataforgeGenerateData(
          API_URLs.dataforge_generate_data,
          {
            metadata,
            no_of_samples: numSamples,
          },
          { responseType: "blob" }
        );
      return response.data;
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Generation failed",
        description: error.response?.data?.message || "Error generating data",
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const validateRelationships = async (metadata, relationships) => {
    setLoading(true);
    try {
      const response = await axios.post(API_URLs.synthetic_data_validate, {
        metadata,
        relationships,
      });
      return response.data;
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Validation failed",
        description:
          error.response?.data?.message || "Error validating relationships",
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    uploadFiles,
    previewData,
    generateData,
    validateRelationships,
  };
}
