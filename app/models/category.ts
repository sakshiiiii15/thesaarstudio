export type Category = {
  id: string;
  name: string;
  description: string;
  imageUrls: string[];
  parents: {
    id: string;
    name: string;
  }[];
};
