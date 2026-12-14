import { FieldSet, FieldGroup, Field } from "@/components/ui/field";
import { FormFieldRenderer } from "./forms/form-field-renderer";
import { motorcycleFields } from "./forms/motorcycle-fields";
import { Button } from "@/components/ui/button";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { MotorcycleFormSchema } from "./schemas/motorcycleFormSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createMotorcycle,
  updateMotorcycle,
} from "@/app/(app)/collection/actions";
import { Motorcycle } from "@/generated/prisma/client";
import { toast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";
import { useSidePanel } from "../creation/use-side-panel";

export interface MotorcycleFormProps {
  motorcycle?: Motorcycle;
}
export default function MotorcycleForm({ motorcycle }: MotorcycleFormProps) {
  const form = useForm<z.infer<typeof MotorcycleFormSchema>>({
    resolver: zodResolver(MotorcycleFormSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      manufacturer: motorcycle?.manufacturer ?? "",
      model: motorcycle?.model ?? "",
      year: motorcycle?.year ?? undefined,
      color: motorcycle?.color ?? "#000000",
      powerHP: motorcycle?.powerHP ?? undefined,
      odoMeter: motorcycle?.odoMeter ?? undefined,
      licensePlate: motorcycle?.licensePlate ?? "",
      vin: motorcycle?.vin ?? "",
      purchasedDate: motorcycle?.purchasedDate
        ? motorcycle.purchasedDate.toISOString().slice(0, 10)
        : "",
      purchasedPrice:
        motorcycle?.purchasedPrice != null
          ? Number(motorcycle.purchasedPrice)
          : undefined,
      engineDisplacement: motorcycle?.engineDisplacement ?? undefined,
      powerKw: motorcycle?.powerKw ?? undefined,
      fuelType: motorcycle?.fuelType ?? undefined,
    },
  });



  const { closePanel } = useSidePanel();
  async function onSubmit(data: z.infer<typeof MotorcycleFormSchema>) {
  const isEdit = !!motorcycle;

  try {
    if (isEdit) {
      await updateMotorcycle(data, motorcycle.id);
    } else {
      await createMotorcycle(data);
    }

    toast.add({
      title: isEdit ? "Motorcycle updated" : "Motorcycle created",
      type: "success",
    });
    
    closePanel()
  } catch (e) {
    toast.add({
      title: isEdit ? "Could not update motorcycle" : "Could not create motorcycle",
      description: e instanceof Error ? e.message : undefined,
      type: "error",
    });
  }
}

  return (
    <div className="flex flex-col px-4">
      <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
        <FieldSet>
          <FieldGroup className="grid grid-cols-2 gap-6">
            {motorcycleFields.map((field) => (
              <Controller
                key={field.name}
                name={field.name}
                control={form.control}
                render={({ field: controllerField, fieldState }) => (
                  <FormFieldRenderer
                    field={field}
                    controllerField={controllerField}
                    error={fieldState.error?.message}
                  />
                )}
              />
            ))}
          </FieldGroup>

          <Field orientation={"horizontal"} className="top-0">
            {motorcycle ? (
              <Button type="submit">Save</Button>
            ) : (
              <Button type="submit">Create</Button>
            )}

            <Button variant="outline" type="button">
              Cancel
            </Button>
          </Field>
        </FieldSet>
      </form>
    </div>
  );
}
