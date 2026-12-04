export type User = {
  id: string;
  name: string;
  email: string;
  emailVerifiedAt: Date | null;
  isAdmin: boolean;
  image: string | null;
};
