import DestinationForm from "../DestinationForm";

export const metadata = {
  title: "Add New Destination | Mount Bromo Trip Admin",
  description: "Create a new Mount Bromo and East Java destination entry.",
};

export default function CreateDestinationPage() {
  return (
    <div className="max-w-6xl mx-auto">
      <DestinationForm mode="create" />
    </div>
  );
}
