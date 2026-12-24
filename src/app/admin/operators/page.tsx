import ManagementTable from "@/components/admin/management-table";
import { operators, serviceAreas } from "@/data/admin-preview";

export default function OperatorsPage() {
  return (
    <ManagementTable
      title="Operator Management"
      description="Manage collection operators and assigned service areas."
      singular="Operator"
      initialRows={operators.map(row => ({ ...row }))}
      fields={[
        {
          key: "name",
          label: "Full name",
          required: true
        },
        {
          key: "email",
          label: "Email address",
          type: "email",
          required: true
        },
        {
          key: "phone",
          label: "Phone number"
        },
        {
          key: "areaId",
          label: "Assigned service area",
          type: "select",
          required: true,
          options: serviceAreas
            .filter(area => area.active)
            .map(area => ({
              label: area.name,
              value: area.id,
            }))
        },
      ]}
      columns={[
        { key: "name", label: "Operator" },
        { key: "email", label: "Email" },
        { key: "phone", label: "Phone" },
        { key: "areaId", label: "Area ID" },
      ]}
    />
  );
}
