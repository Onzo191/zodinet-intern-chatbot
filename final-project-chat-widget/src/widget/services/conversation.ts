import api from './api';

export type CreateConversationDTO = {
  visitorName: string;
  visitorEmail: string;
  siteId: string;
};

export type ImageUploadData = {
  filename: string;
  key: string;
  url: string;
};

export type UploadImageResponse = {
  success: boolean;
  data: {
    filename: string;
    key: string;
    url: string;
  }[];
};

const CONVERSATION_ENDPOINT = '/conversations';
const CONVERSATION_HANDOVER_STATUS_ENDPOINT = '/handover-status'; // /conversations/:id/handover-status
const CONVERSATION_STATUS_ENDPOINT = '/status';
const CONVERSATION_MESSAGES_ENDPOINT = '/messages/conversation';
const CONVERSATION_TRANSCRIPT_ENDPOINT = 'conversations/transcript/send';
const S3_UPLOAD_IMAGES_ENDPOINT = 's3/upload-images';

export async function createConversation(dto: CreateConversationDTO) {
  const res = await api.post(CONVERSATION_ENDPOINT, dto);

  if (res && res.data) {
    return res.data.conversationId;
  } else {
    throw new Error('Create conversation failed');
  }
}

export async function getConversation(conversationId: string) {
  const res = await api.get(
    `${CONVERSATION_MESSAGES_ENDPOINT}/${conversationId}`,
  );
  if (res && res.data) {
    return res.data;
  } else {
    throw new Error('Get conversation failed');
  }
}

export async function getConversationStatus(conversationId: string) {
  const res = await api.get(
    `${CONVERSATION_ENDPOINT}/${conversationId}${CONVERSATION_STATUS_ENDPOINT}`,
  );
  if (res && res.data) {
    return res.data;
  } else {
    throw new Error('Get conversation info failed');
  }
}

export async function getConversationHandoverStatus(conversationId: string) {
  const res = await api.get(
    `${CONVERSATION_ENDPOINT}/${conversationId}${CONVERSATION_HANDOVER_STATUS_ENDPOINT}`,
  );
  if (res && res.data) {
    return res.data;
  } else {
    throw new Error('Get conversation info failed');
  }
}

export async function sendTranscriptReceiveInformation(
  email: string,
  conversationId: string,
) {
  const res = await api.post(CONVERSATION_TRANSCRIPT_ENDPOINT, {
    email,
    conversationId,
  });
  if (res.status === 202) {
    return { success: true };
  }
  return { success: false };
}

export async function uploadImagesToS3(
  images: File[],
): Promise<UploadImageResponse> {
  if (images.length === 0) {
    throw new Error('No images provided for upload');
  }

  const formData = new FormData();

  // Append each image file to FormData with correct field name
  images.forEach((image) => {
    // Validate file type
    if (!image.type.startsWith('image/')) {
      throw new Error(`File "${image.name}" is not a valid image`);
    }
    formData.append('files', image); // Changed from 'images' to 'files'
  });

  try {
    const res = await api.post(S3_UPLOAD_IMAGES_ENDPOINT, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    if (res && res.data) {
      // Backend returns direct array, so wrap it in expected structure
      return {
        success: true,
        data: res.data.map((item: any) => ({
          filename: item.filename,
          key: item.key,
          url: item.url,
        })),
      } as UploadImageResponse;
    } else {
      throw new Error('Upload images to S3 failed');
    }
  } catch (error) {
    console.error('S3 upload error:', error);
    throw new Error(
      `Failed to upload images: ${error instanceof Error ? error.message : 'Unknown error'}`,
    );
  }
}

export async function updateConversationFeedback(
  conversationId: string,
  feedback: {
    rating: number;
    prefer: 'AGENT' | 'BOT' | 'OVERALL';
    feedback: string;
  },
  // feedback,
) {
  try {
    const res = await api.patch(
      `/conversations/${conversationId}/feedback`,
      feedback,
    );

    if (res && res.data) {
      return res.data;
    } else {
      throw new Error('Update feedback failed');
    }
  } catch (error) {
    console.error('Failed to update conversation feedback:', error);
    throw new Error(error instanceof Error ? error.message : 'Unknown error');
  }
}
