export type CourseBlock = {
  id: string;
  type: 'theory' | 'assembly' | 'blocks';
  title: string;
  content?: string;
  mediaUrl?: string;
};

export type Course = {
  id: string;
  title: string;
  description: string;
  coverUrl?: string;
  blocks: CourseBlock[];
  progress: number;
};

export type User = {
  name: string;
  email: string;
};