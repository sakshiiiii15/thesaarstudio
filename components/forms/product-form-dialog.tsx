/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import { useIsMobile } from "../../hooks/use-mobile";
import React, { useEffect, useState } from "react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "../ui/drawer";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { Input } from "../ui/input";
import { Check, ChevronsUpDown, Plus, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { LoadingSpinner } from "../loading-spinner";
import { useToast } from "../../hooks/use-toast";
import { cn } from "../../lib/utils";
import { Product } from "../../app/models/product";
import { productSchema } from "../../lib/schemas/productSchema";
import {
  getProductImages,
  postProduct,
  updateProduct,
  postProductParentCategories,
} from "../../app/actions/product-actions";
import { Textarea } from "../ui/textarea";
import Image from "next/image";
import { ScrollArea } from "../ui/scroll-area";
import { Label } from "../ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "../ui/command";
import { Separator } from "../ui/separator";
import { Checkbox } from "../ui/checkbox";
import getCategories from "../../app/actions/category-actions";
import { Category } from "../../app/models/category";

interface ProductFormDialogProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  refreshFn: () => void;
  selectedProduct: Product | null;
  fromType?: "product" | "image" | "parent";
}

function ProductFormDialog({
  open,
  setOpen,
  refreshFn,
  selectedProduct,
  fromType = "product",
}: ProductFormDialogProps) {
  const isMobile = useIsMobile();
  const [title, setTitle] = React.useState<string>("");
  const [description, setDescription] = React.useState<string>("");

  useEffect(() => {
    if (fromType === "product") {
      if (selectedProduct?.id) {
        setTitle("Update Artwork");
        setDescription("Edit title, story/medium & dimensions, or INR pricing.");
      } else {
        setTitle("Add Artwork");
        setDescription("Create a new original painting, study, or fine art print.");
      }
    } else if (fromType === "image") {
      setTitle("Artwork Photos");
      setDescription(`Upload photos for ${selectedProduct?.name || "this artwork"}.`);
    } else if (fromType === "parent") {
      setTitle("Assign Collections");
      setDescription(`Choose collections for ${selectedProduct?.name || "this artwork"}.`);
    }
  }, [fromType, selectedProduct?.id, selectedProduct?.name]);

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild>
          <Button className="h-8 px-2 lg:px-3">
            <Plus /> Add
          </Button>
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader className="text-left">
            <DrawerTitle>{title}</DrawerTitle>
            <DrawerDescription>{description}</DrawerDescription>
          </DrawerHeader>
          {fromType === "product" ? (
            <ProductForm setOpen={setOpen} refreshFn={refreshFn} selectedProduct={selectedProduct} />
          ) : fromType === "image" ? (
            <ProductImageForm setOpen={setOpen} refreshFn={refreshFn} selectedProduct={selectedProduct} />
          ) : (
            <ProductParentForm setOpen={setOpen} refreshFn={refreshFn} selectedProduct={selectedProduct} />
          )}
          <DrawerFooter className="pt-2">
            <DrawerClose asChild>
              <Button variant="outline">Cancel</Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    );
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="h-9 px-4 rounded-full bg-[#9E6240] text-[#FAF8F5] hover:bg-[#7E4D32]">
          <Plus className="w-4 h-4 mr-1" /> Add Artwork
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {fromType === "product" ? (
          <ProductForm setOpen={setOpen} refreshFn={refreshFn} selectedProduct={selectedProduct} />
        ) : fromType === "image" ? (
          <ProductImageForm setOpen={setOpen} refreshFn={refreshFn} selectedProduct={selectedProduct} />
        ) : (
          <ProductParentForm setOpen={setOpen} refreshFn={refreshFn} selectedProduct={selectedProduct} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function ProductForm({
  className,
  setOpen,
  refreshFn,
  selectedProduct,
}: {
  className?: string;
  setOpen: (open: boolean) => void;
  refreshFn: () => void;
  selectedProduct: Product | null;
}) {
  const { toast } = useToast();
  const [currentProductId, setCurrentProductId] = React.useState<string | null>(null);

  useEffect(() => {
    setCurrentProductId(selectedProduct ? selectedProduct.id : null);
  }, [selectedProduct]);

  const form = useForm<z.infer<typeof productSchema>>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: selectedProduct ? selectedProduct.name : "",
      description: selectedProduct ? selectedProduct.description : "",
      parentProductIds: selectedProduct ? selectedProduct.parentCategories.map((p) => p.id) : [],
      imageUrls: selectedProduct ? selectedProduct.imageUrls : [],
      inStock: selectedProduct ? selectedProduct.inStock : true,
      isActive: selectedProduct ? selectedProduct.isActive : true,
      mrp: selectedProduct ? selectedProduct.mrp : 0,
      price: selectedProduct ? selectedProduct.price : 0,
      heroProduct: selectedProduct ? selectedProduct.heroProduct : false,
      mostPopular: selectedProduct ? selectedProduct.mostPopular : false,
      rating: selectedProduct ? selectedProduct.rating : 0,
    },
  });

  async function onSubmit(values: z.infer<typeof productSchema>) {
    let ret;

    if (selectedProduct && selectedProduct.id != "") {
      ret = await updateProduct({
        id: currentProductId || "",
        name: values.name,
        description: values.description || "",
        mrp: values.mrp,
        price: values.price,
        inStock: values.inStock,
        isActive: values.isActive,
        parentCategories: (values.parentProductIds || []).map((id) => ({ id, name: "" })) || [],
        imageUrls: values.imageUrls || [],
        heroProduct: values.heroProduct || false,
        mostPopular: values.mostPopular || false,
        rating: values.rating || 0,
      });
    } else {
      ret = await postProduct({
        id: "",
        name: values.name,
        description: values.description || "",
        mrp: values.mrp,
        price: values.price,
        inStock: values.inStock,
        isActive: values.isActive,
        parentCategories: (values.parentProductIds || []).map((id) => ({ id, name: "" })) || [],
        imageUrls: values.imageUrls || [],
        heroProduct: values.heroProduct || false,
        mostPopular: values.mostPopular || false,
        rating: values.rating || 0,
      });
    }

    if (ret.status != 200) {
      if (ret.errors) {
        if (ret.errors.field == "name" || ret.errors.field == "description") {
          form.setError(ret.errors.field, {
            message: ret.errors.message,
          });
        }
      }
      toast({
        variant: "destructive",
        title: "Error!",
        description: ret.message,
      });
    } else {
      toast({
        variant: "default",
        title: "Success!",
        description: ret.message,
      });
      form.reset();
      setOpen(false);
      refreshFn();
    }
  }

  return (
    <Form {...form}>
      <form className={cn(className)} onSubmit={form.handleSubmit(onSubmit)}>
        <div className="grid w-full items-center gap-4">
          <div className="flex flex-col space-y-1.5">
            <FormField
              control={form.control}
              name="name"
              disabled={form.formState.isSubmitting}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Artwork Title</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Ethereal Harmony" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="flex flex-col space-y-1.5">
            <FormField
              control={form.control}
              name="description"
              disabled={form.formState.isSubmitting}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description, Medium &amp; Dimensions</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g. Original impasto oil on Belgian linen. 24 × 30 inches."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="flex flex-row gap-2">
            <div className="flex flex-col space-y-1.5">
              <FormField
                control={form.control}
                name="mrp"
                disabled={form.formState.isSubmitting}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>MRP (₹)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="MRP"
                        value={form.getValues("mrp")}
                        onChange={(e) => {
                          form.setValue("mrp", Number(e.target.value));
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="flex flex-col space-y-1.5">
              <FormField
                control={form.control}
                name="price"
                disabled={form.formState.isSubmitting}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Price"
                        value={form.getValues("price")}
                        onChange={(e) => {
                          form.setValue("price", Number(e.target.value));
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
          <div className="flex flex-row gap-2">
            <div className="flex flex-1">
              <FormField
                control={form.control}
                name="inStock"
                disabled={form.formState.isSubmitting}
                render={({ field }) => (
                  <FormItem className="flex flex-row w-full gap-2 items-center">
                    <FormControl>
                      <Checkbox
                        checked={form.getValues("inStock")}
                        onCheckedChange={() => {
                          form.setValue("inStock", !form.getValues("inStock"));
                        }}
                      />
                    </FormControl>
                    <FormLabel className="pb-2">In Stock</FormLabel>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="flex flex-1">
              <FormField
                control={form.control}
                name="isActive"
                disabled={form.formState.isSubmitting}
                render={({ field }) => (
                  <FormItem className="flex flex-row w-full gap-2 items-center">
                    <FormControl>
                      <Checkbox
                        checked={form.getValues("isActive")}
                        onCheckedChange={() => {
                          form.setValue("isActive", !form.getValues("isActive"));
                        }}
                      />
                    </FormControl>
                    <FormLabel className="pb-2">Is Active</FormLabel>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
          <div>
            <Button className="w-full" type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && <LoadingSpinner />}
              {selectedProduct?.id ? "Update" : "Create"}
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}

function ProductImageForm({
  className,
  setOpen,
  refreshFn,
  selectedProduct,
}: {
  className?: string;
  setOpen: (open: boolean) => void;
  refreshFn: () => void;
  selectedProduct: Product | null;
}) {
  const [images, setImages] = React.useState<FileList | null>(null);
  const { toast } = useToast();
  const [currentProductId, setCurrentProductId] = React.useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingImages, setLoadingImages] = useState(true);

  useEffect(() => {
    if (selectedProduct) {
      setCurrentProductId(selectedProduct.id);
      refreshImages();
    }
  }, [selectedProduct]);

  async function refreshImages() {
    if (selectedProduct) {
      const data = await getProductImages(selectedProduct.id);

      if (data.status === 200) {
        if (data.data) {
          setImages(convertToFileList(data.data));
        }
      }
    }
    setLoadingImages(false);
  }

  const convertToFileList = (files: File[]): FileList => {
    const dataTransfer = new DataTransfer();
    files.forEach((file, index) => {
      if (file instanceof File) {
        dataTransfer.items.add(file);
      } else {
        const newFile = new File([file], `${"name"}${index}`);
        return dataTransfer.items.add(newFile);
      }
    });
    return dataTransfer.files;
  };

  async function onSubmit() {
    if (!images || images.length == 0) {
      toast({
        variant: "destructive",
        title: "No photo selected",
        description: "Please select at least one artwork image to upload.",
      });
      return;
    }

    if (!currentProductId) {
      toast({
        variant: "destructive",
        title: "Error!",
        description: "Invalid Artwork",
      });
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      Array.from(images).forEach((file) => {
        formData.append("images", file);
      });

      const response = await fetch(`/api/images/product/${currentProductId}`, {
        method: "POST",
        body: formData,
      });
      const ret = await response.json();

      if (!response.ok) {
        toast({
          variant: "destructive",
          title: "Upload failed",
          description: ret.error || "Could not upload artwork images",
        });
      } else {
        toast({
          variant: "default",
          title: "Success!",
          description: ret.message || "Artwork images uploaded",
        });
        setOpen(false);
        refreshFn();
      }
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Upload failed",
        description: (err as Error).message || "Network error",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="flex flex-col space-y-1.5">
        <Label htmlFor="images">Select Artwork Photos</Label>
        <Input
          id="images"
          name="images"
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => {
            setImages(e.target.files);
          }}
        />
      </div>
      <div>
        {loadingImages && (
          <div className="flex justify-center items-center h-48 w-full">
            <LoadingSpinner />
          </div>
        )}
        {!loadingImages && images && images.length > 0 && (
          <ScrollArea className="h-48 w-full rounded-md border">
            <div className="p-4">
              <h4 className="mb-4 text-sm font-medium leading-none">Selected Photos</h4>
              <div className="grid grid-cols-2 gap-2 items-center justify-center">
                {Array.from(images).map((image, index) => (
                  <div key={index} className="flex justify-center items-center">
                    <Image
                      src={URL.createObjectURL(image)}
                      alt="Image"
                      width={108}
                      height={108}
                      className="object-cover rounded-md w-full h-28"
                    />
                  </div>
                ))}
              </div>
            </div>
          </ScrollArea>
        )}
        {!loadingImages && (!images || images.length === 0) && selectedProduct?.imageUrls && selectedProduct.imageUrls.length > 0 && (
          <div className="rounded-md border p-3 bg-[#FAF8F5]">
            <p className="text-xs text-[#6B6256] mb-2">Current Saved Artwork Photo:</p>
            <div className="grid grid-cols-2 gap-2">
              {selectedProduct.imageUrls.map((url, i) => (
                <div key={i} className="relative aspect-[4/3] rounded overflow-hidden border bg-white">
                  <Image src={url} alt={selectedProduct.name} fill className="object-cover" />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <div>
        <Button className="w-full" type="submit" disabled={loading} onClick={onSubmit}>
          {loading && <LoadingSpinner />}
          {"Save"}
        </Button>
      </div>
    </div>
  );
}

function ProductParentForm({
  className,
  setOpen,
  refreshFn,
  selectedProduct,
}: {
  className?: string;
  setOpen: (open: boolean) => void;
  refreshFn: () => void;
  selectedProduct: Product | null;
}) {
  const { toast } = useToast();

  const [currentProductId, setCurrentProductId] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedParentIds, setSelectedParentIds] = useState<string[]>([]);
  const [comboboxOpen, setComboboxOpen] = useState(false);
  const [loadingParents, setLoadingParents] = useState(true);

  useEffect(() => {
    if (selectedProduct) {
      setCurrentProductId(selectedProduct.id);
      setSelectedParentIds(selectedProduct.parentCategories.map((p) => p.id));
    }
    refreshData();
  }, [selectedProduct]);

  const refreshData = () => {
    getCategories().then((data) => {
      setCategories(data);
      setLoadingParents(false);
    });
  };

  async function onSubmit() {
    setLoading(true);

    if (currentProductId) {
      const ret = await postProductParentCategories(currentProductId, selectedParentIds);

      if (ret.status != 200) {
        toast({
          variant: "destructive",
          title: "Error!",
          description: ret.message,
        });
      } else {
        toast({
          variant: "default",
          title: "Success!",
          description: ret.message,
        });
        setOpen(false);
        refreshFn();
      }
    } else {
      toast({
        variant: "destructive",
        title: "Error!",
        description: "Invalid Product",
      });
    }
    setLoading(false);
  }

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="flex flex-col space-y-1.5">
        <Label htmlFor="parent">Parent</Label>
        <Popover open={comboboxOpen} onOpenChange={setComboboxOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" role="combobox" aria-expanded={comboboxOpen} className="w-full justify-between">
              {"Add a Parent Category..."}
              <ChevronsUpDown className="opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-full p-0" style={{ pointerEvents: comboboxOpen ? "auto" : "none" }}>
            <Command>
              <CommandInput placeholder="Search Parent Category..." />
              <CommandList>
                <CommandEmpty>No category found.</CommandEmpty>
                <CommandGroup>
                  {categories.map((category) => (
                    <CommandItem
                      key={category.id}
                      value={category.id}
                      onSelect={(currentValue) => {
                        if (!selectedParentIds.includes(currentValue)) {
                          setSelectedParentIds([...selectedParentIds, currentValue]);
                          setComboboxOpen(false);
                        } else {
                          setSelectedParentIds(selectedParentIds.filter((id) => id !== currentValue));
                          setComboboxOpen(false);
                        }
                      }}
                    >
                      {category.name}
                      <Check
                        className={cn("ml-auto", selectedParentIds.includes(category.id) ? "opacity-100" : "opacity-0")}
                      />
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>
      <div>
        {loadingParents && (
          <div className="flex justify-center items-center h-48 w-full">
            <LoadingSpinner />
          </div>
        )}
        {!loadingParents && selectedParentIds.length == 0 && (
          <div className="flex justify-center items-center h-48 w-full">
            <p className="text-muted-foreground">No parent selected.</p>
          </div>
        )}
        {!loadingParents && selectedParentIds && selectedParentIds.length > 0 && (
          <ScrollArea className="h-48 w-full rounded-md border">
            <div className="p-4">
              <h4 className="mb-4 text-sm font-medium leading-none">Selected Parents</h4>
              <div className="">
                {selectedParentIds.map((id, index) => (
                  <div key={`${index}-${id}`}>
                    <div className="text-sm flex items-center justify-between">
                      {categories.find((category) => category.id === id)?.name}
                      <span>
                        <Trash2
                          className="size-4 cursor-pointer text-destructive"
                          onClick={() => {
                            setSelectedParentIds(selectedParentIds.filter((parentId) => parentId !== id));
                          }}
                        />
                      </span>
                    </div>
                    <Separator className="my-2" />
                  </div>
                ))}
              </div>
            </div>
          </ScrollArea>
        )}
      </div>
      <div>
        <Button className="w-full" type="submit" disabled={loading} onClick={onSubmit}>
          {loading && <LoadingSpinner />}
          {"Save"}
        </Button>
      </div>
    </div>
  );
}

export default ProductFormDialog;
