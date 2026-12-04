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
import { Category } from "../../app/models/category";
import { categorySchema } from "../../lib/schemas/categorySchema";
import getCategories, {
  getCategoryImages,
  postCategory,
  postParentCategories,
  updateCategory,
} from "../../app/actions/category-actions";
import { Textarea } from "../ui/textarea";
import Image from "next/image";
import { ScrollArea } from "../ui/scroll-area";
import { Label } from "../ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "../ui/command";
import { Separator } from "../ui/separator";

interface CategoryFormDialogProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  refreshFn: () => void;
  selectedCategory: Category | null;
  fromType?: "category" | "image" | "parent";
}

function CategoryFormDialog({
  open,
  setOpen,
  refreshFn,
  selectedCategory,
  fromType = "category",
}: CategoryFormDialogProps) {
  const isMobile = useIsMobile();
  const [title, setTitle] = React.useState<string>("");
  const [description, setDescription] = React.useState<string>("");

  useEffect(() => {
    if (fromType === "category") {
      if (selectedCategory?.id) {
        setTitle("Update Collection");
        setDescription("Edit collection title or curatorial description.");
      } else {
        setTitle("New Collection");
        setDescription("Create a new collection for your artworks.");
      }
    } else if (fromType === "image") {
      setTitle("Collection Cover Photo");
      setDescription(`Upload cover image for ${selectedCategory?.name || "this collection"}.`);
    } else if (fromType === "parent") {
      setTitle("Parent Collection");
      setDescription(`Link parent collection for ${selectedCategory?.name || "this collection"}.`);
    }
  }, [fromType, selectedCategory?.id, selectedCategory?.name]);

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
          {fromType === "category" ? (
            <CategoryForm setOpen={setOpen} refreshFn={refreshFn} selectedCategory={selectedCategory} />
          ) : fromType === "image" ? (
            <CategoryImageForm setOpen={setOpen} refreshFn={refreshFn} selectedCategory={selectedCategory} />
          ) : (
            <CategoryParentForm setOpen={setOpen} refreshFn={refreshFn} selectedCategory={selectedCategory} />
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
          <Plus className="w-4 h-4 mr-1" /> Add Collection
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {fromType === "category" ? (
          <CategoryForm setOpen={setOpen} refreshFn={refreshFn} selectedCategory={selectedCategory} />
        ) : fromType === "image" ? (
          <CategoryImageForm setOpen={setOpen} refreshFn={refreshFn} selectedCategory={selectedCategory} />
        ) : (
          <CategoryParentForm setOpen={setOpen} refreshFn={refreshFn} selectedCategory={selectedCategory} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function CategoryForm({
  className,
  setOpen,
  refreshFn,
  selectedCategory,
}: {
  className?: string;
  setOpen: (open: boolean) => void;
  refreshFn: () => void;
  selectedCategory: Category | null;
}) {
  const { toast } = useToast();
  const [currentCategoryId, setCurrentCategoryId] = React.useState<string | null>(null);

  useEffect(() => {
    setCurrentCategoryId(selectedCategory ? selectedCategory.id : null);
  }, [selectedCategory]);

  const form = useForm<z.infer<typeof categorySchema>>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: selectedCategory ? selectedCategory.name : "",
      description: selectedCategory ? selectedCategory.description : "",
      parentCategoryIds: selectedCategory ? selectedCategory.parents.map((p) => p.id) : [],
      imageUrls: selectedCategory ? selectedCategory.imageUrls : [],
    },
  });

  async function onSubmit(values: z.infer<typeof categorySchema>) {
    let ret;
    if (selectedCategory && selectedCategory.id != "") {
      ret = await updateCategory({
        id: currentCategoryId || "",
        name: values.name,
        description: values.description || "",
        parents: (values.parentCategoryIds || []).map((id) => ({ id, name: "" })) || [],
        imageUrls: values.imageUrls || [],
      });
    } else {
      ret = await postCategory({
        id: "",
        name: values.name,
        description: values.description || "",
        parents: (values.parentCategoryIds || []).map((id) => ({ id, name: "" })) || [],
        imageUrls: values.imageUrls || [],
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
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Name" {...field} />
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
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Description..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div>
            <Button className="w-full" type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && <LoadingSpinner />}
              {selectedCategory?.id ? "Update" : "Create"}
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}

function CategoryImageForm({
  className,
  setOpen,
  refreshFn,
  selectedCategory,
}: {
  className?: string;
  setOpen: (open: boolean) => void;
  refreshFn: () => void;
  selectedCategory: Category | null;
}) {
  const [images, setImages] = React.useState<FileList | null>(null);
  const { toast } = useToast();
  const [currentCategoryId, setCurrentCategoryId] = React.useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingImages, setLoadingImages] = useState(true);

  useEffect(() => {
    if (selectedCategory) {
      setCurrentCategoryId(selectedCategory.id);
      refreshImages();
    }
  }, [selectedCategory]);

  async function refreshImages() {
    if (selectedCategory) {
      const data = await getCategoryImages(selectedCategory.id);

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
        description: "Please select an image to upload.",
      });
      return;
    }

    if (!currentCategoryId) {
      toast({
        variant: "destructive",
        title: "Error!",
        description: "Invalid Collection",
      });
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      Array.from(images).forEach((file) => {
        formData.append("images", file);
      });

      const response = await fetch(`/api/images/category/${currentCategoryId}`, {
        method: "POST",
        body: formData,
      });
      const ret = await response.json();

      if (!response.ok) {
        toast({
          variant: "destructive",
          title: "Upload failed",
          description: ret.error || "Could not upload collection image",
        });
      } else {
        toast({
          variant: "default",
          title: "Success!",
          description: ret.message || "Collection image updated",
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
        <Label htmlFor="images">Select Cover Photo</Label>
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
              <h4 className="mb-4 text-sm font-medium leading-none">Selected Photo</h4>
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
        {!loadingImages && (!images || images.length === 0) && selectedCategory?.imageUrls && selectedCategory.imageUrls.length > 0 && (
          <div className="rounded-md border p-3 bg-[#FAF8F5]">
            <p className="text-xs text-[#6B6256] mb-2">Current Collection Cover:</p>
            <div className="grid grid-cols-2 gap-2">
              {selectedCategory.imageUrls.map((url, i) => (
                <div key={i} className="relative aspect-square rounded overflow-hidden border bg-white">
                  <Image src={url} alt={selectedCategory.name} fill className="object-cover" />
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

function CategoryParentForm({
  className,
  setOpen,
  refreshFn,
  selectedCategory,
}: {
  className?: string;
  setOpen: (open: boolean) => void;
  refreshFn: () => void;
  selectedCategory: Category | null;
}) {
  const { toast } = useToast();

  const [currentCategoryId, setCurrentCategoryId] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedParentIds, setSelectedParentIds] = useState<string[]>([]);
  const [comboboxOpen, setComboboxOpen] = useState(false);
  const [loadingParents, setLoadingParents] = useState(true);

  useEffect(() => {
    if (selectedCategory) {
      setCurrentCategoryId(selectedCategory.id);
      setSelectedParentIds(selectedCategory.parents.map((p) => p.id));
    }
    refreshData();
  }, [selectedCategory]);

  const refreshData = () => {
    getCategories().then((data) => {
      setCategories(data.filter((category) => category.id !== selectedCategory?.id));
      setLoadingParents(false);
    });
  };

  async function onSubmit() {
    setLoading(true);

    if (currentCategoryId) {
      const ret = await postParentCategories(currentCategoryId, selectedParentIds);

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
        description: "Invalid Category",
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
              {"Add a Category..."}
              <ChevronsUpDown className="opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-full p-0" style={{ pointerEvents: comboboxOpen ? "auto" : "none" }}>
            <Command>
              <CommandInput placeholder="Search Category..." />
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

export default CategoryFormDialog;
