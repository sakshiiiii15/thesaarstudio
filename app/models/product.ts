export type Product = {
  id: string;
  name: string;
  description: string;
  mrp: number;
  price: number;
  inStock: boolean;
  isActive: boolean;
  rating: number;
  imageUrls: string[];
  parentCategories: {
    id: string;
    name: string;
  }[];
  mostPopular: boolean;
  heroProduct: boolean;
};
