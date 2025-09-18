export const MQ_QUEUE_NAMES = {
  DOCUMENT: 'INTERNSHIP_DOCUMENT_QUEUE',
  CONVERSATION_TRANSCRIPT: 'INTERNSHIP_CONVERSATION_TRANSCRIPT_QUEUE',
} as const;

export const MQ_JOB_NAMES = {
  PROCESS: 'PROCESS',
  SEND_TRANSCRIPT: 'SEND_TRANSCRIPT',
} as const;

export const MQ_ACTIONS = {
  FILE_UPLOAD: 'FILE_UPLOAD',
} as const;

export const QUEUE = {
  CRAWLER: 'internship-crawler-queue',
} as const;

export const JOB = {
  CRAWLER: {
    AUTO_CRAWL: 'auto-crawl',
    SINGLE_CRAWL: 'single-crawl',
  },
  DOCUMENT: {
    PROCESS_CRAWLER: 'process-crawler-document',
  },
};
