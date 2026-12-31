import api from "../api/axiosInstance";

export const deleteTreeById = async (idTree: number) => {
  try {
    const response = await api.delete(`/project/0/tree/${idTree}`);
    return response.data;
  } catch (error: any) {
    console.error("Error al eliminar el árbol:", error.response?.data || error.message);
    throw error;
  }
};

export const getTreeDetailsByIdProject = async (idProject: number, idTree: number) => {
  try {
    const response = await api.get(`/project/${idProject}/tree/${idTree}`);
    return response.data;
  } catch (error: any) {
    console.error("Error al obtener los arboles:", error.response?.data || error.message);
    throw error;
  }
};

export const getFilteredTrees = async (idProject: number, filters: Record<string, string[]>) => {
  try {
    const response = await api.post(`/project/${idProject}/tree/filtered-trees`, { filters });
    return response.data;
  } catch (error) {
    console.error("Error al obtener árboles filtrados:", error);
    throw error;
  }
};

export const getAllFiltersByUnitWork = async (idProject: number, idUnitWork: number) => {
  try {
    const filterNames = [
      "isDead",
      "isMissing",
      "diseases",
      "frequencyUse",
      "exposedRoots",
      "treeTypeName",
      "pests",
      "treeValue",
      "conflicts",
      "windExposure",
      "vigor",
      "canopyDensity",
      "growthSpace",
      "risk",
      "intervention",
      "streetMateriality",
    ].join(",");

    const url = `/project/${idProject}/tree/${idUnitWork}/get-all-filters`;

    const response = await api.get(url, {
      params: { filterNames },
    });

    return response.data;
  } catch (error) {
    console.error("Error obteniendo filtros:", error);
    throw error;
  }
};
