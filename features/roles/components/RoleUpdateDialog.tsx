"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import ErrorInput from "@/components/ErrorInput";

import useRole from "../hooks/use-role";
import {
  RoleUpdateSchema,
  type RoleItem,
  type RoleUpdateFormValues,
} from "../types/role.type";

interface RoleUpdateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role: RoleItem;
}

export default function RoleUpdateDialog({
  open,
  onOpenChange,
  role,
}: RoleUpdateDialogProps) {
  const { useRoleUpdate } = useRole();
  const { mutate: updateRole, isPending } = useRoleUpdate();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RoleUpdateFormValues>({
    resolver: zodResolver(RoleUpdateSchema),
    defaultValues: {
      description: role.description ?? "",
    },
  });

  // Sync form values when the selected role changes.
  useEffect(() => {
    reset({
      description: role.description ?? "",
    });
  }, [role, reset]);

  const onSubmit = (data: RoleUpdateFormValues) => {
    updateRole(
      {
        id: role.id,
        data,
      },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      }
    );
  };

  const handleOpenChange = (value: boolean) => {
    if (!value && isPending) return;

    onOpenChange(value);

    if (!value) {
      reset({
        description: role.description ?? "",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-[#003580] dark:text-white">
            Update role
          </DialogTitle>
          <DialogDescription>
            Update the description of this role.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-4"
        >
          {/* Role name - readonly */}
          <div className="space-y-1.5">
            <Label htmlFor="role-name">Role name</Label>
            <Input
              id="role-name"
              value={role.name}
              disabled
              className="bg-gray-100 dark:bg-white/5"
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Enter role description"
              rows={4}
              {...register("description")}
            />
            <ErrorInput inputError={errors.description} />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={isPending}
              className="bg-[#0071c2] text-white hover:bg-[#005999]"
            >
              {isPending ? "Saving..." : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
