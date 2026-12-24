import ManagementTable from "@/components/admin/management-table";
import { adminCategories } from "@/data/admin-preview";

export default function CategoriesPage() {
  return (
    <ManagementTable
      title="Waste Categories"
      description="Manage waste types, collection rates and availability."
      singular="Category"
      initialRows={adminCategories.map(row => ({ ...row }))}
      fields={[
        { key: "name", label: "Category name", required: true },
        {
          key: "pricePerKg",
          label: "Price per kg (BDT)",
          type: "number",
          required: true
        },
        {
          key: "description",
          label: "Description",
          type: "textarea",
          required: true
        },
        {
          key: "examples",
          label: "Examples (comma separated)",
          required: true
        },
        {
          key: "image",
          label: "Image URL or local path",
          required: true
        },
      ]}
      columns={[
        { key: "name", label: "Category" },
        { key: "pricePerKg", label: "BDT/kg" },
        { key: "examples", label: "Examples" },
      ]}
    />
  );
}
