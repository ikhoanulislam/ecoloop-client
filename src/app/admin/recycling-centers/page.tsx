import ManagementTable from "@/components/admin/management-table";
import {
  recyclingCenters,
  serviceAreas
} from "@/data/admin-preview";

export default function RecyclingCentersPage() {
  return (
    <ManagementTable
      title="Recycling Centers"
      description="Manage material recovery and recycling destinations."
      singular="Center"
      initialRows={recyclingCenters.map(row => ({ ...row }))}
      fields={[
        {
          key: "name",
          label: "Center name",
          required: true
        },
        {
          key: "address",
          label: "Full address",
          type: "textarea",
          required: true
        },
        {
          key: "areaId",
          label: "Service area",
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
        { key: "name", label: "Center" },
        { key: "address", label: "Address" },
        { key: "areaId", label: "Area ID" },
      ]}
    />
  );
}
