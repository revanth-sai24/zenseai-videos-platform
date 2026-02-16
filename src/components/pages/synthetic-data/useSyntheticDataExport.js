import { useState } from 'react';
import axios from 'axios';
import { API_URLs } from '@/lib/apis';
import protectedApiClient from '@/lib/protectedApiClient';

export function useSyntheticDataExport() {
    const [loading, setLoading] = useState(false);

    const uploadFiles = async (files) => {
        setLoading(true);
        try {
            const formData = new FormData();
            files.forEach(file => formData.append("files", file));

            const response = await axios.post(API_URLs.synthetic_data_upload, formData);
            return response.data;
        } catch (error) {
            throw new Error(error.response?.data?.message || "Error uploading files");
        } finally {
            setLoading(false);
        }
    };

    const generateSyntheticData = async (metadata, numSamples) => {
        setLoading(true);
        try {
            // const response = await axios.post(API_URLs.dataforge_generate_data, {
            //     metadata,
            //     no_of_samples: numSamples
            // }, {
            //     responseType: 'blob'
            // });
      const response =
        await protectedApiClient.syntheticDataGenerator.dataforgeGenerateData(
          API_URLs.dataforge_generate_data,
          {
            metadata,
            no_of_samples: numSamples
          },
          { responseType: "blob" }
        );


            return response.data;
        } catch (error) {
            throw new Error(error.response?.data?.message || "Error generating data");
        } finally {
            setLoading(false);
        }
    };

    const validateRelationships = async (metadata, relationships) => {
        setLoading(true);
        try {
            const response = await axios.post(API_URLs.synthetic_data_validate_relationships, {
                metadata,
                relationships
            });
            return response.data;
        } catch (error) {
            throw new Error(error.response?.data?.message || "Error validating relationships");
        } finally {
            setLoading(false);
        }
    };

    const downloadSyntheticData = async (metadata, numSamples) => {
        try {
            setLoading(true);
            const response = await axios.post(API_URLs.synthetic_data_download, {
                metadata,
                no_of_samples: numSamples
            }, {
                responseType: 'blob'
            });

            // Create download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'synthetic_data.zip');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);

            return true;
        } catch (error) {
            throw new Error(error.response?.data?.message || "Error downloading data");
        } finally {
            setLoading(false);
        }
    };

    return {
        loading,
        uploadFiles,
        generateSyntheticData,
        validateRelationships,
        downloadSyntheticData
    };
}