import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./Style.css";
import { getAllProvinces, getCitiesByProvinceId } from "../services/UserService";
import {
  FieldRoot,
  Flex,
  Stack,
  Heading,
  Text,
  Textarea,
  Box,
  Input,
  Button,
  SimpleGrid,
  IconButton,
  NativeSelectRoot,
  NativeSelectField,
} from "@chakra-ui/react";
import { createProject, getProjectById, updateProjectById } from "../services/ProjectService";
import { useAuth } from "../context/authContext";
import FormLabel from "../components/FormLabel/FormLabel";
import { apiErrorMessage } from "../utils/apiErrorMessage";
import { toaster } from "../utils/toaster";
import "react-datepicker/dist/react-datepicker.css";
import { format, parseISO } from "date-fns";
import DatePicker, { registerLocale } from "react-datepicker";
import { es } from "date-fns/locale/es";
import { FaCalendar } from "react-icons/fa";

registerLocale("es", es);

// Day that was picked in the calendar. toISOString() would give the next one after 9 pm in Argentina
const toDay = (date: Date | null): string => (date ? format(date, "yyyy-MM-dd") : "");

const DateInput = ({ value, onClick }: { value?: string; onClick?: () => void }) => (
  <Box position="relative">
    <Input
      value={value}
      placeholder="Seleccionar fecha"
      onClick={onClick}
      readOnly
      bg="white"
      pr="3rem"
    />
    <Box position="absolute" right={2} top="50%" style={{ transform: "translateY(-50%)" }}>
      <IconButton
        aria-label="Seleccionar fecha"
        size="sm"
        onClick={onClick}
        variant="ghost"
        tabIndex={-1}
      >
        <FaCalendar />
      </IconButton>
    </Box>
  </Box>
);

const ProjectForm: React.FC = () => {
  const navigate = useNavigate();
  const { idProject } = useParams<{ idProject?: string }>();

  const [formData, setFormData] = useState({
    projectName: "",
    userId: "",
    projectDescription: "",
    startDate: "",
    endDate: "",
    projectType: "muestreo",
  });

  const [provinces, setProvinces] = useState<{ label: string; value: string }[]>([]);
  const [province, setProvince] = useState<{
    label: string;
    value: string;
  } | null>(null);
  const [cities, setCities] = useState<{ label: string; value: string }[]>([]);
  const [city, setCity] = useState<{ label: string; value: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const { user } = useAuth();
  const isFormValid =
    formData.projectName.trim() !== "" &&
    formData.projectDescription.trim() !== "" &&
    formData.startDate !== "" &&
    province !== null &&
    city !== null;

  useEffect(() => {
    if (!user?.idUser) navigate("/login");
  }, [user, navigate]);

  useEffect(() => {
    const fetchProvinces = async () => {
      try {
        const response = await getAllProvinces();
        const formattedProvinces = response.map((prov: { provinceName: any }) => ({
          label: prov.provinceName,
          value: prov.provinceName, // Ahora usamos provinceName
        }));
        setProvinces(formattedProvinces);
      } catch (error) {
        console.error("Error al obtener provincias:", error);
      }
    };
    fetchProvinces();
  }, []);

  useEffect(() => {
    const fetchProjectData = async () => {
      if (!idProject) return;
      try {
        const projectData = await getProjectById(Number(idProject));
        setFormData({
          projectName: projectData.projectName || "",
          projectDescription: projectData.projectDescription || "",
          startDate: projectData.startDate?.split("T")[0] || "",
          endDate: projectData.endDate?.split("T")[0] || "",
          projectType: projectData.projectType,
          userId: projectData.userId || "",
        });

        if (projectData.provinceName) {
          const provinceOption = {
            label: projectData.provinceName,
            value: projectData.provinceName,
          };
          setProvince(provinceOption);

          const cityOption = {
            label: projectData.cityName,
            value: projectData.cityName,
          };
          setCity(cityOption);
        } else {
          setProvince(null);
          setCities([]);
          setCity(null);
        }
      } catch (error) {
        console.error("Error al obtener datos del proyecto:", error);
      }
    };
    fetchProjectData();
  }, [idProject]);

  useEffect(() => {
    if (province) {
      const fetchCities = async () => {
        try {
          const citiesForProvince = await getCitiesByProvinceId(province.value);
          setCities(
            citiesForProvince.map((city: { cityName: string }) => ({
              label: city.cityName,
              value: city.cityName,
            })),
          );
        } catch (error) {
          console.error("Error al obtener ciudades:", error);
          setCities([]); // Reseteamos las ciudades en caso de error
        }
      };

      fetchCities();
    }
  }, [province]); // Este useEffect se ejecuta cuando 'province' cambia

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    const projectData = {
      ...formData,
      userId: user?.idUser,
      projectType: formData.projectType,
      cityName: city ? city.label : "",
      provinceName: province ? province.label : "",
      endDate: formData.endDate || null,
    };

    setIsSaving(true);
    try {
      if (idProject) {
        await updateProjectById(Number(idProject), projectData);
        toaster.create({
          title: "Proyecto actualizado",
          description: `Proyecto ID ${idProject} actualizado exitosamente.`,
          type: "success",
          duration: 5000,
        });
      } else {
        await createProject(projectData);
        toaster.create({
          title: "Proyecto guardado",
          description: "El proyecto se ha guardado exitosamente.",
          type: "success",
          duration: 5000,
        });
      }
      navigate("/home");
    } catch (error) {
      console.error("Error al procesar el proyecto:", error);
      toaster.create({
        title: "No se guardó el proyecto",
        description: apiErrorMessage(error, "Hubo un error. Intente nuevamente."),
        type: "error",
        duration: 8000,
      });
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        minWidth: "100vw",
        minHeight: "100vh",
        background: "#EFF2F9",
        padding: "1rem 0",
      }}
    >
      <Box w="90vw" maxW="700px" mx="auto">
        <Heading as="h1" size="lg" textAlign="center" color="teal.600" fontFamily="Raleway" mb={4}>
          {idProject ? "Editar Proyecto" : "Crear nuevo proyecto"}
        </Heading>

        <Stack gap={3}>
          {/* Grupo 1: Info básica */}
          <Box
            bg="white"
            rounded="xl"
            boxShadow="sm"
            border="1px solid"
            borderColor="gray.200"
            overflow="hidden"
          >
            <Box bg="teal.500" px={4} py={2}>
              <Text fontWeight="semibold" fontSize="sm" color="white">
                Información básica
              </Text>
            </Box>
            <Box px={5} py={4}>
              <SimpleGrid columns={{ base: 1, md: 2 }} gap={3}>
                <FieldRoot required>
                  <FormLabel>Nombre del proyecto</FormLabel>
                  <Input
                    placeholder="Ej: Arbolado Urbano 2025"
                    value={formData.projectName}
                    onChange={(e) => setFormData({ ...formData, projectName: e.target.value })}
                  />
                </FieldRoot>

                <FieldRoot required>
                  <FormLabel>Tipo de proyecto</FormLabel>
                  <NativeSelectRoot disabled={!!idProject}>
                    <NativeSelectField
                      value={formData.projectType}
                      onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                    >
                      <option value="muestreo">Muestreo</option>
                      <option value="individual">Individual</option>
                    </NativeSelectField>
                  </NativeSelectRoot>
                </FieldRoot>
              </SimpleGrid>

              <FieldRoot mt={3} required>
                <FormLabel>Descripción</FormLabel>
                <Textarea
                  placeholder="Descripción del proyecto"
                  value={formData.projectDescription}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      projectDescription: e.target.value,
                    })
                  }
                  resize="vertical"
                  minH="120px"
                  bg="gray.50"
                  borderColor="gray.300"
                  _focus={{
                    borderColor: "teal.400",
                    boxShadow: "0 0 0 1px teal.400",
                  }}
                  _hover={{
                    borderColor: "teal.300",
                  }}
                  _placeholder={{ color: "gray.400" }}
                />
              </FieldRoot>
            </Box>
          </Box>
          {/* Grupo 2: Fechas */}
          <Box
            bg="white"
            rounded="xl"
            boxShadow="sm"
            border="1px solid"
            borderColor="gray.200"
            overflow="hidden"
          >
            <Box bg="teal.400" px={4} py={2}>
              <Text fontWeight="semibold" fontSize="sm" color="white">
                Fechas
              </Text>
            </Box>
            <Box px={5} py={4}>
              <SimpleGrid columns={{ base: 1, md: 2 }} gap={3}>
                <FieldRoot required>
                  <FormLabel>Fecha de inicio</FormLabel>
                  <DatePicker
                    selected={formData.startDate ? parseISO(formData.startDate) : null}
                    onChange={(date: Date | null) => {
                      const day = toDay(date);
                      setFormData((prev) => ({
                        ...prev,
                        startDate: day,
                        endDate: day > prev.endDate ? "" : prev.endDate,
                      }));
                    }}
                    dateFormat="dd/MM/yyyy"
                    locale="es"
                    customInput={<DateInput />}
                    popperProps={{ strategy: "fixed" }}
                  />
                </FieldRoot>

                <FieldRoot>
                  <FormLabel>Fecha de finalización</FormLabel>
                  <DatePicker
                    selected={formData.endDate ? parseISO(formData.endDate) : null}
                    onChange={(date: Date | null) =>
                      setFormData((prev) => ({ ...prev, endDate: toDay(date) }))
                    }
                    minDate={formData.startDate ? parseISO(formData.startDate) : undefined}
                    dateFormat="dd/MM/yyyy"
                    locale="es"
                    customInput={<DateInput />}
                    popperProps={{ strategy: "fixed" }}
                  />
                  {formData.endDate && (
                    <Button
                      size="xs"
                      variant="ghost"
                      color="gray.500"
                      onClick={() => setFormData((prev) => ({ ...prev, endDate: "" }))}
                    >
                      Quitar fecha
                    </Button>
                  )}
                </FieldRoot>
              </SimpleGrid>
            </Box>
          </Box>

          {/* Grupo 3: Tipo y ubicación */}
          <Box
            bg="white"
            rounded="xl"
            boxShadow="sm"
            border="1px solid"
            borderColor="gray.200"
            overflow="hidden"
          >
            <Box bg="teal.300" px={4} py={2}>
              <Text fontWeight="semibold" fontSize="sm" color="white">
                Tipo y ubicación
              </Text>
            </Box>
            <Box px={5} py={4}>
              <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
                <FieldRoot required>
                  <FormLabel>Provincia</FormLabel>
                  <NativeSelectRoot disabled={!!idProject}>
                    <NativeSelectField
                      value={province?.value || ""}
                      onChange={(e) => {
                        const selected = provinces.find((p) => p.value === e.target.value) || null;
                        setProvince(selected);
                        setCity(null);
                        setCities([]);
                      }}
                    >
                      <option value="">Seleccione una provincia</option>
                      {provinces.map((p) => (
                        <option key={p.value} value={p.value}>
                          {p.label}
                        </option>
                      ))}
                    </NativeSelectField>
                  </NativeSelectRoot>
                </FieldRoot>

                <FieldRoot required>
                  <FormLabel>Ciudad</FormLabel>
                  <NativeSelectRoot disabled={!!idProject || !province}>
                    <NativeSelectField
                      value={city?.value || ""}
                      onChange={(e) => {
                        const selected = cities.find((c) => c.value === e.target.value) || null;
                        setCity(selected);
                      }}
                    >
                      <option value="">Seleccione una ciudad</option>
                      {cities.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </NativeSelectField>
                  </NativeSelectRoot>
                </FieldRoot>
              </SimpleGrid>
            </Box>
          </Box>

          <Text fontSize="sm" color="gray.500" textAlign="center">
            Complete los campos marcados con *
          </Text>

          {/* Botones */}
          <Flex justify="center" wrap="wrap" gap={3} pb={2}>
            <Button
              bg="#1A865F"
              color="white"
              _hover={{ bg: "teal.500" }}
              type="submit"
              size="md"
              minW="140px"
              disabled={!isFormValid}
              loading={isSaving}
              loadingText="Guardando..."
            >
              {idProject ? "Actualizar" : "Crear"}
            </Button>
            <Button
              bg="white"
              color="gray.600"
              variant="outline"
              _hover={{
                bg: "teal.50",
                color: "teal.700",
                borderColor: "teal.300",
              }}
              size="md"
              minW="140px"
              onClick={() => navigate(-1)}
            >
              Cancelar
            </Button>
          </Flex>
        </Stack>
      </Box>
    </form>
  );
};

export default ProjectForm;
