import { ChakraProvider, defaultSystem } from "@chakra-ui/react";
import { Toaster } from "./utils/toaster";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/Login";
import { Pages, SearchParam } from "./types/Pages";
import { QueryParamConfigMap, QueryParamProvider, StringParam } from "use-query-params";
import { ReactRouter6Adapter } from "use-query-params/adapters/react-router-6";
import { FilterName } from "./types/Filter";
import Home from "./pages/Home";
import ProjectForm from "./pages/ProjectForm";
import TreeList from "./pages/TreeList";
import EditCampaign from "./pages/EditCampaign";
import Register from "./pages/Register";
import Header from "./components/Header/Header";
import AdminOnly from "./components/AdminOnly/AdminOnly";
import { AuthProvider } from "./context/authContext";
import ManageUnitWorks from "./pages/ManageUnitWorks";
import CityLayout from "./pages/CityLayout";
import TreeLayout from "./pages/TreeLayout";
import NeighborhoodLayout from "./pages/NeighborhoodLayout";
import AssignUsers from "./pages/AssignUsers";
import ListUsers from "./pages/ListUsers";
import ManageNeighborhood from "./pages/ManageNeighborhood";
import UnitWorkDetails from "./pages/UnitWorkDetails";

const getAllQueryParamsOptions = (): QueryParamConfigMap => {
  const searchParams = Object.values(SearchParam);
  const filterNameParams = Object.keys(FilterName);
  const obj: QueryParamConfigMap = [...searchParams, ...filterNameParams].reduce(
    (acc: QueryParamConfigMap, key) => {
      acc[key] = StringParam;
      return acc;
    },
    {},
  );
  return obj;
};

export const App = () => {
  return (
    <ChakraProvider value={defaultSystem}>
      <Toaster position="top-right" richColors />
      <BrowserRouter>
        <QueryParamProvider
          adapter={ReactRouter6Adapter}
          options={{ params: getAllQueryParamsOptions() }}
        >
          <AuthProvider>
            <Header />
            <Routes>
              {/* Rutas publicas */}
              <Route path="/" element={<Navigate to={Pages.Login} replace />} />
              <Route path={Pages.Login} element={<Login />} />
              <Route
                path={Pages.Register}
                element={
                  <AdminOnly>
                    <Register />
                  </AdminOnly>
                }
              />

              <Route path={Pages.EditUser} element={<Register />} />
              <Route path={Pages.TreeLayout} element={<TreeLayout />} />
              <Route path={Pages.NeighborhoodLayout} element={<NeighborhoodLayout />} />
              <Route
                path={Pages.ManageNeighborhood}
                element={
                  <AdminOnly>
                    <ManageNeighborhood />
                  </AdminOnly>
                }
              />
              <Route path={Pages.AssignUsers} element={<AssignUsers />} />
              <Route
                path={Pages.ListUsers}
                element={
                  <AdminOnly>
                    <ListUsers />
                  </AdminOnly>
                }
              />
              <Route path={Pages.CityLayout} element={<CityLayout />} />
              <Route path={Pages.Home} element={<Home />} />
              <Route path={Pages.FormProject} element={<ProjectForm />} />
              <Route path={Pages.EditProject} element={<ProjectForm />} />
              <Route path={Pages.TreeList} element={<TreeList />} />
              <Route path={Pages.UnitWorkDetails} element={<UnitWorkDetails />} />
              <Route path={Pages.EditCampaign} element={<EditCampaign />} />
              <Route path={Pages.ManageUnitWorks} element={<ManageUnitWorks />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AuthProvider>
        </QueryParamProvider>
      </BrowserRouter>
    </ChakraProvider>
  );
};
