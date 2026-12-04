import { useIsMobile } from "../../hooks/use-mobile";
import React, { useEffect } from "react";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { Input } from "../ui/input";
import { Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { userSchema } from "../../lib/schemas/userSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { LoadingSpinner } from "../loading-spinner";
import { postUser, updateUser } from "../../app/actions/user-actions";
import { useToast } from "../../hooks/use-toast";
import { cn } from "../../lib/utils";
import { User } from "../../app/models/user";

interface UserFormDialogProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  refreshFn: () => void;
  selectedUser: User | null;
}

function UserFormDialog({
  open,
  setOpen,
  refreshFn,
  selectedUser,
}: UserFormDialogProps) {
  const isMobile = useIsMobile();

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
            <DrawerTitle>
              {selectedUser?.id ? "Update" : "Create"} User
            </DrawerTitle>
            <DrawerDescription>
              Enter Details{" "}
              {selectedUser?.id ? "for updated user." : "for the new user."}
            </DrawerDescription>
          </DrawerHeader>
          <UserForm
            className="px-4"
            setOpen={setOpen}
            refreshFn={refreshFn}
            selectedUser={selectedUser}
          />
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
        <Button className="h-8 px-2 lg:px-3">
          <Plus /> Add
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {selectedUser?.id ? "Update" : "Create"} User
          </DialogTitle>
          <DialogDescription>
            Enter Details{" "}
            {selectedUser?.id ? "for updated user." : "for the new user."}
          </DialogDescription>
        </DialogHeader>
        <UserForm
          setOpen={setOpen}
          refreshFn={refreshFn}
          selectedUser={selectedUser}
        />
      </DialogContent>
    </Dialog>
  );
}

function UserForm({
  className,
  setOpen,
  refreshFn,
  selectedUser,
}: {
  className?: string;
  setOpen: (open: boolean) => void;
  refreshFn: () => void;
  selectedUser: User | null;
}) {
  const { toast } = useToast();
  const [currentUserId, setCurrentUserId] = React.useState<string | null>(null);

  useEffect(() => {
    setCurrentUserId(selectedUser ? selectedUser.id : null);
  }, [selectedUser]);

  const form = useForm<z.infer<typeof userSchema>>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: selectedUser ? selectedUser.name : "",
      email: selectedUser ? selectedUser.email : "",
      password: "",
      isAdmin: selectedUser ? selectedUser.isAdmin : false,
    },
  });

  async function onSubmit(values: z.infer<typeof userSchema>) {
    let ret;
    if (selectedUser && selectedUser.id != "") {
      ret = await updateUser(
        {
          id: currentUserId || "",
          name: values.name,
          email: values.email,
          emailVerifiedAt: selectedUser.emailVerifiedAt,
          isAdmin: selectedUser.isAdmin,
          image: selectedUser.image,
        },
        values.password
      );
    } else {
      ret = await postUser(
        {
          id: "",
          name: values.name,
          email: values.email,
          emailVerifiedAt: null,
          isAdmin: true,
          image: null,
        },
        values.password
      );
    }

    if (ret.status != 200) {
      if (ret.errors) {
        if (
          ret.errors.field == "email" ||
          ret.errors.field == "name" ||
          ret.errors.field == "password" ||
          ret.errors.field == "root"
        ) {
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
              name="email"
              disabled={form.formState.isSubmitting || !!selectedUser?.id}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input placeholder="name@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="flex flex-col space-y-1.5">
            <FormField
              control={form.control}
              name="password"
              disabled={form.formState.isSubmitting}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input type="password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div>
            <Button
              className="w-full"
              type="submit"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting && <LoadingSpinner />}
              {selectedUser?.id ? "Update" : "Create"}
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}

export default UserFormDialog;
