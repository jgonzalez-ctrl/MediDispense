import { useParams } from "wouter";
import { ORDER_STATUS } from "@shared/schema";
import Dashboard from "./Dashboard";

// This component displays filtered orders based on medication and status
export default function MedicationView() {
  const params = useParams();
  const medication = params.medication as string;
  const status = params.status as string;

  // Map URL paths to medication names and statuses
  const medicationMap: Record<string, string> = {
    "apretude": "Apretude",
    "cabenuva": "Cabenuva",
    "yeztugo": "Yeztugo",
    "sunlenca": "Sunlenca",
  };

  const statusMap: Record<string, string | string[]> = {
    "process": [ORDER_STATUS.PENDING, ORDER_STATUS.IN_PROCESS], // Show both pending and in_process
    "prepared": ORDER_STATUS.PREPARED,
    "dispensed": ORDER_STATUS.DISPENSED,
  };

  const medicationName = medicationMap[medication] || medication;
  const orderStatus = statusMap[status] || status;

  // Pass filter props to Dashboard
  return <Dashboard medicationFilter={medicationName} statusFilter={orderStatus} />;
}
