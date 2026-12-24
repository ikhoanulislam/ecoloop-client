import ManagementTable from "@/components/admin/management-table";
import { serviceAreas } from "@/data/admin-preview";

export default function AreasPage() {
  return (
    <ManagementTable
      title="Service Areas"
      description="Manage collection coverage and service availability."
      singular="Service Area"
      initialRows={serviceAreas.map(row => ({ ...row }))}
      fields={[
        {
          key: "name",
          label: "Area name",
          required: true
        },
        {
          key: "city",
          label: "City or district",
          required: true
        },
        {
          key: "description",
          label: "Coverage description",
          type: "textarea",
          required: true
        },
      ]}
      columns={[
        { key: "name", label: "Service Area" },
        { key: "city", label: "City" },
        { key: "description", label: "Coverage" },
      ]}
    />
  );
}
