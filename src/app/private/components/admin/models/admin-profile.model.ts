export interface AdminProfile {
  name: string;
  email: string;
  phone: string;
  role: string;
  about: string;
  linkedin: string;
  completion: number;
  skills: string[];
education: {
  degree: string;
  university: string;
  year: string;
}[];

  experience: {
    role: string;
    company: string;
    years: string;
  }[];
  resume?: {
    fileName: string;
    uploadedDate: string;
  } | null;
}