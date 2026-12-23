import Media from "./Media";
import { Navigate, Route, Routes } from "react-router-dom";
import { Loading } from "../components/States.jsx";
import { AuthProvider, useAuth } from "../context/AuthContext.jsx";
import AdminLayout from "./AdminLayout.jsx";
import CategoriesAdmin from "./CategoriesAdmin.jsx";
import Dashboard from "./Dashboard.jsx";
import EnquiriesAdmin from "./EnquiriesAdmin.jsx";
import Login from "./Login.jsx";
import ProductForm from "./ProductForm.jsx";
import ProductsAdmin from "./ProductsAdmin.jsx";
import SettingsAdmin from "./SettingsAdmin.jsx";

function AdminRoutes() {
  const { admin } = useAuth();
  if (admin === undefined) return <Loading />;
  if (!admin) return <Login />;
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="products" element={<ProductsAdmin />} />
        <Route path="products/new" element={<ProductForm />} />
        <Route path="products/:id" element={<ProductForm />} />
        <Route path="categories" element={<CategoriesAdmin />} />
        <Route path="enquiries" element={<EnquiriesAdmin />} />
        <Route path="media" element={<Media />} />
        <Route path="settings" element={<SettingsAdmin />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
  );
}

export default function AdminApp() {
  return (
    <AuthProvider>
      <title>Admin | Phoenix Mouldings</title>
      <AdminRoutes />
    </AuthProvider>
  );
}
