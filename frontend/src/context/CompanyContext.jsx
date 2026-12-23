import { createContext, useContext } from "react";
import { useFetch } from "../lib/useFetch.js";

const CompanyContext = createContext(null);
const EMPTY = {
  companyName: "Phoenix Mouldings",
  tagline: "",
  about: "",
  phones: [],
  whatsapp: "",
  email: "",
  address: "",
};

export function CompanyProvider({ children }) {
  const { data, reload } = useFetch("/settings");
  return (
    <CompanyContext value={{ company: data || EMPTY, reloadCompany: reload }}>
      {children}
    </CompanyContext>
  );
}

export const useCompany = () => useContext(CompanyContext);
