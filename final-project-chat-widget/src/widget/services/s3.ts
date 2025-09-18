import api from './api';

const S3_PRESIGNED_URL_ENDPOINT = '/s3/preview';

export async function getPresignedURL(key: string): Promise<string | null> {
  const response = await api.get(S3_PRESIGNED_URL_ENDPOINT, {
    params: { key },
  });
  if (response.data?.url) {
    return response.data?.url;
  }
  return null;
}
